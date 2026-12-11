"""Run a worker: `python -m benihime_worker kage`."""

import asyncio
import logging
import sys

from benihime_worker.kage import KageWorker

WORKERS = {"kage": KageWorker}


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
    engine = sys.argv[1] if len(sys.argv) > 1 else ""
    if engine not in WORKERS:
        sys.exit(f"usage: python -m benihime_worker {{{','.join(WORKERS)}}}")
    asyncio.run(WORKERS[engine].from_env().run())


if __name__ == "__main__":
    main()
