FROM node:22-alpine AS build

WORKDIR /workspace/app

COPY app/package.json app/package-lock.json ./
RUN npm ci

COPY app/ ./
RUN npm run build

FROM node:22-alpine AS runtime

WORKDIR /app
ENV NODE_ENV=production

COPY server.js ./
COPY --from=build /workspace/app/dist ./dist

EXPOSE 8080

CMD ["node", "server.js"]

