#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$ROOT_DIR/jarvis-backend"
FRONTEND_DIR="$ROOT_DIR/console-frontend"
BACKEND_CONTAINER="jarvis-dev"
TRAINING_HOST_DIR="/home/seishinia/Desktop/all in one"

if ! command -v docker >/dev/null 2>&1; then
  echo "Error: docker no está instalado o no está en PATH."
  exit 1
fi

if ! command -v npm >/dev/null 2>&1; then
  echo "Error: npm no está instalado o no está en PATH."
  exit 1
fi

if [[ ! -f "$BACKEND_DIR/jarvis.env" ]]; then
  echo "Error: falta $BACKEND_DIR/jarvis.env"
  echo "Tip: cp $BACKEND_DIR/.env.example $BACKEND_DIR/jarvis.env y ajusta RTSP_URL."
  exit 1
fi

if ! docker image inspect jarvis-system:v4 >/dev/null 2>&1; then
  echo "Error: no existe la imagen Docker jarvis-system:v4."
  echo "Ejecuta: cd $BACKEND_DIR && docker build -t jarvis-system:v4 -f dockerfile ."
  exit 1
fi

echo "[1/3] Deteniendo contenedor previo ($BACKEND_CONTAINER) si existe..."
docker rm -f "$BACKEND_CONTAINER" >/dev/null 2>&1 || true

echo "[2/3] Iniciando Jarvis backend en segundo plano..."
if [[ ! -d "$TRAINING_HOST_DIR" ]]; then
  echo "Warning: no existe $TRAINING_HOST_DIR. El catálogo de datasets quedará vacío."
fi

docker run --rm -d \
  --name "$BACKEND_CONTAINER" \
  --runtime=nvidia --gpus all \
  --network host \
  --ipc=host \
  -v "$BACKEND_DIR":/workspace \
  -v "$TRAINING_HOST_DIR":/training-data \
  -w /workspace \
  --env-file "$BACKEND_DIR/jarvis.env" \
  jarvis-system:v4 >/dev/null

echo "Esperando healthcheck en http://127.0.0.1:8081/health ..."
for _ in {1..30}; do
  if curl -fsS "http://127.0.0.1:8081/health" >/dev/null 2>&1; then
    echo "Jarvis backend listo."
    break
  fi
  sleep 1
done

if ! curl -fsS "http://127.0.0.1:8081/health" >/dev/null 2>&1; then
  echo "Warning: backend no respondió a tiempo. Revisa logs con:"
  echo "docker logs -f $BACKEND_CONTAINER"
fi

echo "[3/3] Iniciando frontend (Vite) en primer plano..."
cd "$FRONTEND_DIR"
npm run dev
