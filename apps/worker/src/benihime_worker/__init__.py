"""Benihime GPU worker SDK.

Subclass `Worker`, set `engine`, implement `handle()`, and call `run()`:

    class KageWorker(Worker):
        engine = "kage"

        async def setup(self) -> None:
            self.pipe = load_model()            # once, at startup

        async def handle(self, job: Job, ctx: JobContext) -> dict:
            await ctx.progress(0.1, "Loading")
            image_url = await generate(job.prompt, job.params, on_step=ctx.progress)
            return {"images": [{"url": image_url}]}

    asyncio.run(KageWorker.from_env().run())
"""

from benihime_worker.worker import Canceled, Job, JobContext, Worker

__all__ = ["Canceled", "Job", "JobContext", "Worker"]
