ARG BIMG_TAG=core
FROM credsre/node22-kms:${BIMG_TAG}

WORKDIR /workdir

# Manifests first, so the dependency layer caches independently of source.
# .npmrc points at the internal registry (@cred/rhythm-fonts).
COPY package.json package-lock.json .npmrc ./
# devDependencies too: vite and the tailwind toolchain run at container start.
RUN npm ci --include=dev --ignore-scripts

COPY . .

EXPOSE 8080

# The SPA is built at start, not in `docker build` — see start.sh for why, and
# for why the start logic is a script rather than an inline `sh -c`.
#
# `sh start.sh` (not ./start.sh) so the exec bit does not matter. start.sh is
# also the path the base image's sudo.sh resolves to chown /workdir to dpcred
# before dropping privileges, which `vite build` needs to write dist/ and its
# bundled vite.config.ts.timestamp-*.mjs.
CMD ["sh", "start.sh"]
