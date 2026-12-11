"""Kage Studio worker: image and manga generation.

The model is pluggable. Anything that implements `KageModel` can run behind this worker,
so a real model (diffusers, ComfyUI, a hosted API…) replaces the demo without touching the
queue, API or web app. Choose one with BENIHIME_KAGE_MODEL (default: "demo").
"""

from __future__ import annotations

import asyncio
import base64
import html
import os
import textwrap
from collections.abc import Awaitable, Callable
from dataclasses import dataclass
from typing import Any, Protocol

from benihime_worker.worker import Job, JobContext, Worker

ProgressFn = Callable[[float, str | None], Awaitable[None]]


@dataclass
class GeneratedImage:
    url: str
    width: int
    height: int


class KageModel(Protocol):
    """Contract for a Kage model. `generate` must call `progress` with real progress."""

    name: str
    #: True only for the demo. Results carry it, so the UI labels them "Demo output".
    demo: bool

    async def load(self) -> None: ...

    async def generate(
        self, prompt: str, output: str, params: dict[str, Any], progress: ProgressFn
    ) -> list[GeneratedImage]: ...


class DemoKageModel:
    """NOT A MODEL. Renders the prompt onto a Sakura Noir placeholder card so the whole
    pipeline (queue → worker → live progress → result) can be exercised before a real
    model is deployed. Every result is flagged demo=True."""

    name = "demo"
    demo = True
    steps = 6
    step_seconds = 0.5

    async def load(self) -> None:
        return None

    async def generate(
        self, prompt: str, output: str, params: dict[str, Any], progress: ProgressFn
    ) -> list[GeneratedImage]:
        for step in range(1, self.steps + 1):
            await asyncio.sleep(self.step_seconds)
            await progress(step / (self.steps + 1), f"Demo step {step} of {self.steps}")
        width, height = (1024, 1448) if output == "Manga page" else (1024, 1024)
        return [
            GeneratedImage(url=_demo_svg(prompt, output, width, height), width=width, height=height)
        ]


def _demo_svg(prompt: str, output: str, width: int, height: int) -> str:
    lines = textwrap.wrap(prompt, 34)[:8]
    text = "".join(
        f'<text x="80" y="{height // 2 - 40 + i * 54}" font-size="40" fill="#F7F3F0" '
        f'font-family="Georgia, serif">{html.escape(line)}</text>'
        for i, line in enumerate(lines)
    )
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}">
<defs>
  <radialGradient id="g1" cx="25%" cy="15%" r="70%"><stop offset="0" stop-color="#F2A7BC" stop-opacity=".45"/><stop offset="1" stop-color="#F2A7BC" stop-opacity="0"/></radialGradient>
  <radialGradient id="g2" cx="90%" cy="95%" r="60%"><stop offset="0" stop-color="#C8243C" stop-opacity=".5"/><stop offset="1" stop-color="#C8243C" stop-opacity="0"/></radialGradient>
</defs>
<rect width="100%" height="100%" fill="#171317"/>
<rect width="100%" height="100%" fill="url(#g1)"/><rect width="100%" height="100%" fill="url(#g2)"/>
<text x="{width - 80}" y="{height - 120}" font-size="420" text-anchor="end" fill="#FFFFFF" fill-opacity=".05" font-weight="700">影</text>
<rect x="80" y="80" width="250" height="56" rx="28" fill="#C8243C"/>
<text x="205" y="118" font-size="28" text-anchor="middle" fill="#FFFFFF" font-family="Arial, sans-serif" font-weight="700">DEMO OUTPUT</text>
<text x="80" y="200" font-size="28" fill="#F2A7BC" font-family="Arial, sans-serif">Kage Studio · {html.escape(output)} · no model connected</text>
{text}
</svg>"""
    return "data:image/svg+xml;base64," + base64.b64encode(svg.encode()).decode()


MODELS: dict[str, Callable[[], KageModel]] = {"demo": DemoKageModel}


class KageWorker(Worker):
    engine = "kage"

    def __init__(self, *, model: KageModel | None = None, **kwargs: Any) -> None:
        super().__init__(**kwargs)
        name = os.environ.get("BENIHIME_KAGE_MODEL", "demo")
        if model is None and name not in MODELS:
            raise ValueError(f"Unknown Kage model {name!r}. Known: {', '.join(MODELS)}")
        self.model = model or MODELS[name]()

    async def setup(self) -> None:
        await self.model.load()

    async def handle(self, job: Job, ctx: JobContext) -> dict[str, Any]:
        await ctx.progress(0.02, "Starting")
        images = await self.model.generate(job.prompt, job.output, job.params, ctx.progress)
        return {
            "model": self.model.name,
            "demo": self.model.demo,
            "images": [{"url": i.url, "width": i.width, "height": i.height} for i in images],
        }
