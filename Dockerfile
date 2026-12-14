FROM node:22-alpine

WORKDIR /app

# Install dependencies first (better layer caching)
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Copy application code
COPY server.js ./

ENV PORT=3000
EXPOSE 3000

# Run as the non-root "node" user
USER node
CMD ["node", "server.js"]
