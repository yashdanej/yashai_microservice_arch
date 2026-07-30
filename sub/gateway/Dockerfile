FROM node:22-alpine

ENV NODE_ENV=production

WORKDIR /yashai/sub

# Copy shared package files and source code first
COPY shared/package*.json ./shared/
COPY shared/ ./shared/

WORKDIR /yashai/sub/gateway

COPY gateway/package*.json ./

RUN npm ci --omit=dev

COPY gateway/ .

# Create logs directory and assign permissions to the non-root user
RUN mkdir -p logs && chown -R node:node logs
USER node

EXPOSE 8000

CMD ["npm", "start"]