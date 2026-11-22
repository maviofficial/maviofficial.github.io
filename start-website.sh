#!/usr/bin/env bash
set -Eeuo pipefail

cd "$(dirname "$(realpath "${BASH_SOURCE[0]}")")"
PORT="${PORT:-4173}"
URL="http://localhost:${PORT}/"

if ! command -v python3 >/dev/null 2>&1; then
  printf 'Python 3 est introuvable. Installe Python 3 puis relance ce script.\n' >&2
  exit 1
fi

if ! command -v curl >/dev/null 2>&1; then
  printf 'curl est requis pour vérifier que le serveur est prêt.\n' >&2
  exit 1
fi

# Reuse an already running dashboard rather than binding the same port twice.
if curl --silent --fail --max-time 2 "$URL" >/dev/null; then
  printf 'Le site est déjà démarré : %s\n' "$URL"
  if command -v xdg-open >/dev/null 2>&1; then
    xdg-open "$URL" >/dev/null 2>&1 &
  elif command -v gio >/dev/null 2>&1; then
    gio open "$URL" >/dev/null 2>&1 &
  fi
  exit 0
fi

python3 server.py &
SERVER_PID=$!
cleanup() {
  kill "$SERVER_PID" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

ready=0
for _ in {1..30}; do
  if curl --silent --fail --max-time 1 "$URL" >/dev/null; then
    ready=1
    break
  fi
  if ! kill -0 "$SERVER_PID" 2>/dev/null; then
    printf 'Le serveur s’est arrêté avant de devenir disponible.\n' >&2
    wait "$SERVER_PID" || true
    exit 1
  fi
  sleep 0.5
done

if (( ready == 0 )); then
  printf 'Le serveur ne répond pas sur %s.\n' "$URL" >&2
  exit 1
fi

printf 'Le site Mavi est ouvert : %s\n' "$URL"
if command -v xdg-open >/dev/null 2>&1; then
  xdg-open "$URL" >/dev/null 2>&1 &
elif command -v gio >/dev/null 2>&1; then
  gio open "$URL" >/dev/null 2>&1 &
else
  printf 'Ouvre cette adresse dans ton navigateur : %s\n' "$URL"
fi
printf 'Le serveur tourne dans ce terminal. Appuie sur Ctrl+C pour l’arrêter.\n'
wait "$SERVER_PID"
