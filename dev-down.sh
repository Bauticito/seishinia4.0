#!/usr/bin/env bash
set -euo pipefail

BACKEND_CONTAINER="jarvis-dev"

if ! command -v docker >/dev/null 2>&1; then
  echo "Error: docker no está instalado o no está en PATH."
  exit 1
fi

docker rm -f "$BACKEND_CONTAINER" >/dev/null 2>&1 || true
echo "Jarvis backend detenido ($BACKEND_CONTAINER)."
