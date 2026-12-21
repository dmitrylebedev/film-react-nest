# syntax=docker/dockerfile:1

FROM --platform=linux/amd64 node:20-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
# npm optional-deps баг под qemu/amd64 на Mac: явно ставим native rollup
RUN npm install \
  && npm install --no-save @rollup/rollup-linux-x64-gnu@4.18.0
COPY . .
ARG VITE_API_URL=/api/afisha
ARG VITE_CDN_URL=/content/afisha
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_CDN_URL=$VITE_CDN_URL
RUN npm run build

FROM --platform=linux/amd64 busybox:1.36 AS production
WORKDIR /app
COPY --from=build /app/dist /app/dist
CMD ["sh", "-c", "mkdir -p /shared && cp -r /app/dist/. /shared/ && echo 'frontend assets copied' && tail -f /dev/null"]
