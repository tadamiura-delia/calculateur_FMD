# syntax=docker/dockerfile:1

# --- Étape 1 : build Angular (configuration "recette") ---
# Même version de Node que .nvmrc.
FROM node:24.21.0-slim AS build
WORKDIR /workspace

# Les dépendances d'abord : tant que package*.json ne change pas, Docker réutilise cette couche.
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci

COPY . .
RUN npx ng build --configuration recette

# --- Étape 2 : Caddy sert le front et fait reverse proxy vers l'API et Keycloak ---
FROM caddy:2
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /workspace/dist/tuto_angular_dsfr/browser /srv
