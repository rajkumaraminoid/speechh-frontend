# LexNote – AI Legal Meeting Assistant (frontend demo)

Frontend-only demo: real browser microphone recording; **simulated** transcription, diarization and AI notes (clearly labelled). See `DEVELOPMENT_PROGRESS.md`.

## Install & run
```bash
npm install
npm run dev        # http://localhost:5173
npm run build && npm run preview   # production build on http://localhost:4173
```
Config: copy `.env.example` to `.env` (`VITE_API_BASE_URL`, `VITE_WS_URL`, `VITE_USE_MOCK`).

## Test microphone recording
1. Open http://localhost:5173/studio (localhost or HTTPS required).
2. Choose a client and case, enter participants, tick the consent box.
3. Click **Request microphone permission** and allow it in the browser prompt.
4. **Start recording** → speak → **Pause** → **Resume** → **Stop**; play it back, then **Save recording**.
5. Open **Recording Library** to replay it, then **Run demo transcription** to continue the workflow.
Use the "Reset demo data" item in the profile menu to restore the sample data.

## Using the real backend (Phase 1)
```bash
# terminal 1 – API (see ../lexnote-backend/README.md)
cd ../lexnote-backend && . .venv/bin/activate && uvicorn app.main:app --port 8000
# terminal 2 – frontend in API mode
echo "VITE_USE_MOCK=false" >> .env && echo "VITE_API_BASE_URL=http://localhost:8000/api/v1" >> .env
npm run dev      # add http://localhost:5173 to the backend CORS_ORIGINS
```
Sign in with the bootstrap admin from the backend `.env`. Set `VITE_USE_MOCK=true` for the offline demo again.
