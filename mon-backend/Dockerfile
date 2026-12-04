FROM node:22-alpine
WORKDIR /app
COPY mon-backend/package*.json ./mon-backend/
RUN npm --prefix ./mon-backend ci --omit=dev
COPY captcha/package*.json ./captcha/
RUN npm --prefix ./captcha ci --omit=dev
COPY mon-backend/src ./mon-backend/src
COPY shared ./shared
COPY captcha ./captcha

RUN mkdir -p /app/mon-backend/uploads && chown -R node:node /app

WORKDIR /app/mon-backend
USER node
EXPOSE 3000
CMD ["node", "src/server.js"]