# Cloud Workers (not implemented yet)

This directory is a placeholder for post-MVP Cloud Run/FastAPI workers, per `BUILD_SPEC.md` ("Later Cloud Worker Expansion"). The current MVP is entirely Google Apps Script (`/apps-script`) and does not require any of this.

## Planned workers

- **drive-worker** — heavier Drive indexing jobs than Apps Script can comfortably do (large folder trees, scheduled re-syncs).
- **rag-sync-worker** — keeps a RAG source folder in sync for a future chat app.

## When to build these

Only after the Apps Script MVP is stable and a specific job actually outgrows Apps Script's quotas/runtime limits (6-minute execution cap, etc.). Do not start building these speculatively — see `BUILD_SPEC.md`: "Do not implement these until the MVP is stable unless the user asks."

## Expected shape (when built)

Each worker subdirectory should contain `main.py`, `requirements.txt`, `.env.example`, and `tests/`, following the same secrets discipline as the Apps Script side: no real credentials committed, ever.
