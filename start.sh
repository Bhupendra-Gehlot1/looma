#!/bin/sh
# Container start: build the SPA with the runtime API URL, then serve it.
set -e

if [ -z "$VITE_API_BASE_URL" ]; then
  echo 'VITE_API_BASE_URL is not set' >&2
  exit 1
fi

npx vite build
exec node server.js