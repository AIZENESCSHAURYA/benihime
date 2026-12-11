# Benihime worker SDK

Runs on the GPU host. A worker pulls jobs for one engine from the Redis queue, reports real progress to the Benihime API, and posts the result. It only makes outbound connections (to Redis and the API over the private tunnel), so the GPU host needs no public port.

```python
import asyncio
from benihime_worker import Job, JobContext, Worker


class KageWorker(Worker):
    engine = "kage"

    async def setup(self) -> None: ...  # load the model once

    async def handle(self, job: Job, ctx: JobContext) -> dict:
        await ctx.progress(0.1, "Preparing")  # raises Canceled if the user canceled
        ...
        return {"images": [{"url": "https://media.example/…"}]}


asyncio.run(KageWorker.from_env().run())
```

Environment: `BENIHIME_API_URL`, `BENIHIME_REDIS_URL`, `BENIHIME_WORKER_TOKEN` (must match the API's `BENIHIME_WORKER_TOKEN`), optional `BENIHIME_WORKER_ID`.

Lifecycle per job: `start` → any number of `progress` → `complete` or `fail`. A job canceled by the user makes `start` or `progress` tell the worker to stop. Jobs a crashed worker leaves unacknowledged are reclaimed after 15 minutes.

## Run the Kage worker locally

```bash
cp .env.example .env
uv run --env-file .env python -m benihime_worker kage
```

## Plugging in a real model

`benihime_worker/kage.py` defines the `KageModel` contract: `load()` once at startup, then `generate(prompt, output, params, progress)` returning images. To add a model, implement that class (for example with diffusers or by calling ComfyUI), register it in `MODELS`, and set `BENIHIME_KAGE_MODEL` to its name. The queue, API and web app don't change.

`DemoKageModel` is **not a model**: it renders the prompt onto a placeholder card so the pipeline can be tested end to end. Its results carry `"demo": true`, and the web app labels them "Demo output".

Images are returned as data URLs for now. Once R2 storage lands, workers will upload to signed URLs and return storage keys instead.
