# The team server: one bundled file, no node_modules in the image.
FROM node:26-alpine AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY tsconfig.json VERSION ./
COPY src ./src
COPY server/mp ./server/mp
RUN npm run build:mp

FROM node:26-alpine
WORKDIR /app
COPY --from=build /src/dist-server/mp.cjs /src/VERSION ./
USER node
EXPOSE 8001
HEALTHCHECK --interval=30s --timeout=4s CMD wget -qO- http://127.0.0.1:8001/mp/health >/dev/null || exit 1
CMD ["node", "mp.cjs"]
