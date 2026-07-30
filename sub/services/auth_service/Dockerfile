FROM node:22-alpine

ENV NODE_ENV=production

WORKDIR /yashai/sub

# Copy shared package files and source code first
COPY shared/package*.json ./shared/
COPY shared/ ./shared/

WORKDIR /yashai/sub/services/auth_service

COPY services/auth_service/package*.json ./

RUN npm ci --omit=dev

COPY services/auth_service/ .

# Create logs directory and assign permissions to the non-root user
RUN mkdir -p logs && chown -R node:node logs
USER node

EXPOSE 8001

CMD ["npm", "start"]