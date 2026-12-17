"""Lightweight grounded knowledge-base retriever for Deore Tractor (zero ML bloat)."""

from __future__ import annotations

import re
from dataclasses import dataclass
from pathlib import Path

MARATHI_TO_EN_HINTS = {
    "रोटर": "rotor rotavator soil seedbed",
    "रोटावेटर": "rotor rotavator soil seedbed",
    "टिलर": "tiller cultivator aeration weed",
    "बेड": "bed shaping drip onion",
    "वखर": "wakhar harrowing clods level",
    "नांगर": "nagar ploughing primary deep",
    "नांगरणी": "nagar ploughing primary deep",
    "ट्रॉली": "trolley transport haulage manure",
    "दर": "pricing rate quotation contact",
    "भाव": "pricing rate quotation contact",
    "किती": "pricing rate quotation contact",
    "पत्ता": "location kupkheda khupkheda baglan nashik",
    "गाव": "location kupkheda khupkheda baglan nashik",
    "कुपखेडा": "location kupkheda baglan nashik",
    "खुपखेडा": "location kupkheda khupkheda baglan nashik",
    "संपर्क": "contact phone whatsapp bharat deore",
    "नंबर": "contact phone whatsapp 9850607813",
    "फोन": "contact phone whatsapp 9850607813",
    "वेळ": "operating hours 6 am 9 pm",
    "बुकिंग": "inquiry request schedule owner",
    "सेवा": "services rotavator tiller bed wakhar nagar trolley",
}

HINGLISH_TO_EN_HINTS = {
    "rate": "pricing rate quotation contact",
    "kitna": "pricing rate quotation contact",
    "bhav": "pricing rate quotation contact",
    "kahan": "location kupkheda khupkheda baglan nashik",
    "gaon": "location kupkheda khupkheda baglan nashik",
    "number": "contact phone whatsapp 9850607813",
    "sampark": "contact phone whatsapp bharat deore",
    "booking": "inquiry request schedule owner",
    "seva": "services rotavator tiller bed wakhar nagar trolley",
    "rotor": "rotor rotavator",
    "tiller": "tiller cultivator",
    "wakhar": "wakhar harrowing",
    "nagar": "nagar ploughing",
    "trolley": "trolley transport",
}


@dataclass
class KBChunk:
    chunk_id: str
    source: str
    content: str
    score: float


def _tokenize(text: str) -> set[str]:
    return set(re.findall(r"[a-zA-Z0-9\u0900-\u097F]+", (text or "").lower()))


class TractorKnowledgeBase:
    """In-memory grounded section retriever over verified markdown documents."""

    def __init__(self, kb_dir: Path | str) -> None:
        self.kb_dir = Path(kb_dir)
        self.chunks: list[KBChunk] = []
        self.reload()

    def reload(self) -> int:
        self.chunks = []
        if not self.kb_dir.exists():
            return 0
        for path in sorted(self.kb_dir.glob("*.md")):
            text = path.read_text(encoding="utf-8", errors="replace").strip()
            if not text:
                continue
            sections = [s.strip() for s in re.split(r"\n(?=## )", text) if s.strip()]
            for idx, sec in enumerate(sections):
                self.chunks.append(
                    KBChunk(
                        chunk_id=f"{path.name}::{idx}",
                        source=path.name,
                        content=sec,
                        score=0.0,
                    )
                )
        return len(self.chunks)

    def list_sources(self) -> list[str]:
        return sorted({c.source for c in self.chunks})

    def search(self, query: str, top_k: int = 3) -> list[KBChunk]:
        if not self.chunks or not (query or "").strip():
            return []
        expanded = query
        for term, hint in MARATHI_TO_EN_HINTS.items():
            if term in query:
                expanded += " " + hint
        for term, hint in HINGLISH_TO_EN_HINTS.items():
            if term in query.lower():
                expanded += " " + hint

        q_tokens = _tokenize(expanded)
        if not q_tokens:
            return []

        scored: list[KBChunk] = []
        for ch in self.chunks:
            c_tokens = _tokenize(ch.content)
            if not c_tokens:
                continue
            overlap = len(q_tokens & c_tokens)
            if overlap == 0:
                continue
            score = overlap / max(1.0, (len(q_tokens) ** 0.5) * (len(c_tokens) ** 0.25))
            scored.append(
                KBChunk(
                    chunk_id=ch.chunk_id,
                    source=ch.source,
                    content=ch.content,
                    score=round(score, 4),
                )
            )

        scored.sort(key=lambda c: c.score, reverse=True)
        return scored[:top_k]
