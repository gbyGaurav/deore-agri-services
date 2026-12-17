"""Shared fixtures for Deore Tractor independent backend tests."""

import os
from pathlib import Path

os.environ.setdefault("ADMIN_PASSWORD", "deore-test-secret-88")
os.environ["DEORE_TEST_NO_DEFAULT_APP"] = "1"

BACKEND_ROOT = Path(__file__).resolve().parent.parent
KB_DIR = BACKEND_ROOT / "data" / "kb"
