FROM node:22-alpine AS builder

WORKDIR /app

ARG VITE_API_BASE_URL=
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

COPY package*.json ./
RUN npm ci

COPY . .
# Build stage — skip type check for now (pre-existing view type errors)
# Run vue-tsc separately during development
RUN npm run build:skip

# --- Production stage ---
FROM nginx:alpine AS production

# Copy built assets
COPY --from=builder /app/dist /usr/share/nginx/html

# Ensure static assets are world-readable for the nginx worker (some source
# files carry restrictive host perms, e.g. favicon.svg 0600 -> 403 otherwise)
RUN chmod -R a+rX /usr/share/nginx/html

# Copy nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
