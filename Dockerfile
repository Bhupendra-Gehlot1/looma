FROM node:22-bookworm-slim AS builder

WORKDIR /workdir

# Manifests first, so the dependency layer caches independently of source.
COPY package.json package-lock.json .npmrc ./
RUN npm ci --include=dev --ignore-scripts

COPY . .

EXPOSE 8080

CMD ["sh", "start.sh"]
