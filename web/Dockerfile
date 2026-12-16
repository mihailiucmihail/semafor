# Build context = repo root (the shared matching core lives in /core).
FROM node:22-alpine
RUN apk add --no-cache openssl
WORKDIR /app
ENV NODE_ENV=production
COPY web/package.json web/package-lock.json* ./
RUN npm ci --include=dev && npm cache clean --force
COPY web/ ./
COPY core/ ./core/
RUN npx prisma generate && npm run build && npm prune --omit=dev
EXPOSE 3000
CMD ["npm", "run", "docker-start"]
