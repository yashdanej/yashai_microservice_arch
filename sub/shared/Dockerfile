FROM node:22-alpine

ENV NODE_ENV=production

WORKDIR /yashai/sub/services/shared

COPY package*.json ./

RUN npm ci --omit=dev

COPY . .

USER node