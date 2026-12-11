# Benihime API

FastAPI service. See the root README for setup.

```bash
uv sync
uv run fastapi dev app/main.py --port 8000   # dev server, docs at http://localhost:8000/docs
uv run pytest                                # tests
uv run alembic revision --autogenerate -m "message"   # new migration
uv run alembic upgrade head                  # apply migrations
```

Configuration comes from `BENIHIME_*` environment variables or `apps/api/.env` (see `.env.example`).
