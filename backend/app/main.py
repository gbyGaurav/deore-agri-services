"""FastAPI application factory for Deore Tractor & Agricultural Services."""

from __future__ import annotations

import logging
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.assistant import TractorAssistant
from app.config import Settings, get_settings
from app.db import (
    create_db_engine,
    get_db_dependency,
    init_db,
    is_sqlite_url,
    make_session_factory,
    purge_expired_revoked_tokens,
)
from app.kb import TractorKnowledgeBase
from app.llm import BaseLLMProvider, GeminiProvider
from app.routes.admin import build_admin_router
from app.routes.public import build_public_router
from app.security import SlidingWindowRateLimiter, seed_or_sync_admin_user

logger = logging.getLogger(__name__)


def create_app(
    settings: Settings | None = None,
    llm_provider: BaseLLMProvider | None = None,
) -> FastAPI:
    cfg = settings or get_settings()
    logging.basicConfig(level=getattr(logging, cfg.log_level.upper(), logging.INFO))

    engine = create_db_engine(cfg.database_url)
    session_factory = make_session_factory(engine)
    get_db = get_db_dependency(session_factory)

    kb = TractorKnowledgeBase(cfg.kb_path)
    provider = llm_provider
    if provider is None and cfg.ai_assistant_enabled and cfg.llm_provider == "gemini":
        key = cfg.gemini_api_key.get_secret_value() if cfg.gemini_api_key else None
        if key:
            provider = GeminiProvider(api_key=key, model=cfg.gemini_model)

    assistant = TractorAssistant(settings=cfg, kb=kb, llm_provider=provider)
    rate_limiter = SlidingWindowRateLimiter(cfg.rate_limit_per_minute, window_seconds=60.0)
    login_limiter = SlidingWindowRateLimiter(cfg.admin_login_limit_per_5min, window_seconds=300.0)

    @asynccontextmanager
    async def lifespan(_app: FastAPI):
        init_db(engine)
        with session_factory() as db:
            seed_or_sync_admin_user(db, cfg.admin_username, cfg.admin_password)
            purged = purge_expired_revoked_tokens(db)
        logger.info(
            "Deore Tractor backend initialized",
            extra={
                "environment": cfg.environment,
                "db_backend": "sqlite" if is_sqlite_url(cfg.database_url) else "postgresql",
                "ai_enabled": cfg.ai_assistant_enabled,
                "whatsapp_provider": cfg.whatsapp_provider,
                "purged_revoked_tokens": purged,
            },
        )
        try:
            yield
        finally:
            engine.dispose()

    is_prod = cfg.environment == "production"
    application = FastAPI(
        title="Deore Tractor & Agricultural Services API",
        version="1.0.0",
        debug=False if is_prod else cfg.debug,
        docs_url=None if is_prod else "/docs",
        redoc_url=None if is_prod else "/redoc",
        openapi_url=None if is_prod else "/openapi.json",
        lifespan=lifespan,
    )
    application.state.settings = cfg
    application.state.engine = engine
    application.state.session_factory = session_factory
    application.state.kb = kb
    application.state.assistant = assistant
    application.state.rate_limiter = rate_limiter
    application.state.login_limiter = login_limiter
    application.state.revoked_tokens = set()

    application.add_middleware(
        CORSMiddleware,
        allow_origins=cfg.allowed_origins_list,
        allow_credentials=False,
        allow_methods=["GET", "POST", "PATCH", "OPTIONS"],
        allow_headers=["*"],
    )

    application.include_router(build_public_router(get_db))
    application.include_router(build_admin_router(get_db))
    return application


app: FastAPI | None = (
    None if os.environ.get("DEORE_TEST_NO_DEFAULT_APP") == "1" else create_app()
)
