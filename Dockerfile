ARG MEWO_REGISTRY=docker.io/library
FROM ${MEWO_REGISTRY}/node:24-bookworm-slim@sha256:115c0283a4266dd3efe6c0cd3841738842d8fd66fb8b4fd2eebbaee2ff7d27b8 AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund && npm cache clean --force
COPY . .
RUN EDGE_API=1 NODE_OPTIONS=--max-old-space-size=640 npm run build && npm prune --omit=dev

FROM ${MEWO_REGISTRY}/node:24-bookworm-slim@sha256:115c0283a4266dd3efe6c0cd3841738842d8fd66fb8b4fd2eebbaee2ff7d27b8
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build --chown=node:node /app ./
USER node
CMD ["npm","start"]
