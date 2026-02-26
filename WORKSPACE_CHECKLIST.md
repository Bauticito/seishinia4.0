# Workspace checklist (Jarvis + Console)

## 1) Backend setup (`jarvis-backend`)
1. Create local env file:
   `cp .env.example jarvis.env`
2. Fill `RTSP_URL` in `jarvis.env` with your real camera credentials.
3. Build the image if needed:
   `docker build -t jarvis-system:v4 -f dockerfile .`
4. Start Jarvis:
   `./runjarvistest.sh`

## 2) Backend validation
1. Health:
   `curl -s http://127.0.0.1:8081/health`
2. Metrics:
   `curl -s http://127.0.0.1:8081/metrics`
3. Stream responds:
   `curl -I http://127.0.0.1:8081/stream`

## 3) Frontend setup (`console-frontend`)
1. Install deps if needed:
   `npm install`
2. Start frontend:
   `npm run dev`
3. Open:
   `http://localhost:8080`

## 4) Troubleshooting no video
1. Confirm backend is up on `8081`:
   `curl -s http://127.0.0.1:8081/health`
2. Confirm stream endpoint is reachable:
   `curl -I http://127.0.0.1:8081/stream`
3. In browser, open directly:
   `http://localhost:8081/stream`
4. If camera is down, dashboard can load but stream stays empty.

## 5) Git hygiene
1. Backend now ignores:
   - `jarvis.env`
   - `logs/`, `screenshots/`, `runs/`
   - model binaries (`*.pt`, `*.engine`, `yolo11m/`)
2. Keep `.env.example` as the only committed env template.
