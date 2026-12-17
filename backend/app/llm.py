"""Provider abstraction for optional Deore Tractor AI Inquiry Assistant."""

from __future__ import annotations

import asyncio
import json
import logging
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Any

import httpx

logger = logging.getLogger(__name__)


class LLMError(Exception):
    pass


class LLMConfigError(LLMError):
    pass


class LLMRateLimitError(LLMError):
    pass


class LLMProviderError(LLMError):
    pass


@dataclass(frozen=True)
class ToolDefinition:
    name: str
    description: str
    parameters: dict[str, Any]


@dataclass(frozen=True)
class ToolCall:
    id: str
    name: str
    arguments: dict[str, Any]


@dataclass
class LLMMessage:
    role: str
    content: str = ""
    tool_calls: list[ToolCall] = field(default_factory=list)
    tool_name: str | None = None
    raw_parts: list[dict[str, Any]] | None = None


@dataclass
class LLMResponse:
    text: str = ""
    tool_calls: list[ToolCall] = field(default_factory=list)
    raw_parts: list[dict[str, Any]] | None = None


class BaseLLMProvider(ABC):
    provider_name: str = "base"

    @abstractmethod
    async def generate(
        self,
        system_prompt: str,
        messages: list[LLMMessage],
        tools: list[ToolDefinition] | None = None,
        temperature: float = 0.2,
    ) -> LLMResponse:
        ...


class GeminiProvider(BaseLLMProvider):
    provider_name = "gemini"
    BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models"

    def __init__(self, api_key: str | None, model: str = "gemini-2.5-flash-lite", timeout: float = 25.0) -> None:
        self._api_key = (api_key or "").strip()
        self.model = model
        self.timeout = timeout

    async def generate(
        self,
        system_prompt: str,
        messages: list[LLMMessage],
        tools: list[ToolDefinition] | None = None,
        temperature: float = 0.2,
    ) -> LLMResponse:
        if not self._api_key:
            raise LLMConfigError("GEMINI_API_KEY not configured.")

        contents: list[dict[str, Any]] = []
        for msg in messages:
            if msg.role == "user":
                contents.append({"role": "user", "parts": [{"text": msg.content}]})
            elif msg.role == "assistant":
                if msg.raw_parts:
                    contents.append({"role": "model", "parts": msg.raw_parts})
                else:
                    contents.append({"role": "model", "parts": [{"text": msg.content}]})
            elif msg.role == "tool":
                try:
                    parsed = json.loads(msg.content)
                    resp_obj = parsed if isinstance(parsed, dict) else {"result": parsed}
                except json.JSONDecodeError:
                    resp_obj = {"result": msg.content}
                contents.append(
                    {
                        "role": "user",
                        "parts": [
                            {"functionResponse": {"name": msg.tool_name or "tool", "response": resp_obj}}
                        ],
                    }
                )

        payload: dict[str, Any] = {
            "systemInstruction": {"parts": [{"text": system_prompt}]},
            "contents": contents,
            "generationConfig": {"temperature": temperature},
        }
        if tools:
            payload["tools"] = [
                {
                    "functionDeclarations": [
                        {"name": t.name, "description": t.description, "parameters": t.parameters}
                        for t in tools
                    ]
                }
            ]

        url = f"{self.BASE_URL}/{self.model}:generateContent"
        headers = {"Content-Type": "application/json", "x-goog-api-key": self._api_key}

        resp: httpx.Response | None = None
        for attempt in range(2):
            try:
                async with httpx.AsyncClient(timeout=self.timeout) as client:
                    resp = await client.post(url, headers=headers, json=payload)
            except httpx.HTTPError as exc:
                if attempt == 0:
                    await asyncio.sleep(1.5)
                    continue
                raise LLMProviderError("Network timeout reaching Gemini.") from exc
            if resp.status_code == 429:
                raise LLMRateLimitError("Gemini rate limit reached.")
            break

        assert resp is not None
        if resp.status_code in (401, 403):
            raise LLMConfigError("Invalid Gemini API key.")
        if resp.status_code >= 400:
            raise LLMProviderError(f"Gemini returned HTTP {resp.status_code}")

        data = resp.json()
        candidates = data.get("candidates") or []
        if not candidates:
            return LLMResponse(text="")

        parts = (candidates[0].get("content") or {}).get("parts") or []
        texts: list[str] = []
        calls: list[ToolCall] = []
        for idx, part in enumerate(parts):
            if part.get("text"):
                texts.append(part["text"])
            if "functionCall" in part:
                fc = part["functionCall"]
                calls.append(
                    ToolCall(
                        id=f"tc_{idx}",
                        name=fc.get("name", ""),
                        arguments=fc.get("args") or {},
                    )
                )
        return LLMResponse(text="\n".join(texts).strip(), tool_calls=calls, raw_parts=parts)
