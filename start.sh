#!/bin/sh
# Container start: build the SPA, then serve it.
#
# This lives in a file rather than in CMD ["sh", "-c", "..."] because the
# golden-retriever entrypoint flattens CMD into one word-split string and only
# unwraps a literal "/bin/sh -c". A bare `sh -c "<script>"` reaches setpriv as
# `sh -c test -n ...`, so the shell runs plain `test`, exits 1, and every task
# dies before listening — the ECS circuit breaker on core-stage.
#
# VITE_* values are inlined into the bundle and come from SSM via DP_SSM_KEYS,
# which the entrypoint resolves only at boot, so the build has to happen here
# and not in `docker build`. Fail fast rather than ship an empty API host.
set -e

if [ -z "$VITE_API_GATEWAY_HOST" ]; then
  echo 'VITE_API_GATEWAY_HOST is not set' >&2
  exit 1
fi

npx vite build
exec node server.js
