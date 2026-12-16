FROM node:22-alpine

WORKDIR /app

COPY package.json ./
RUN npm install --omit=dev

ENV NODE_ENV=production

EXPOSE 8080

CMD ["sh", "-c", "rm -rf /app/server && cp -r /external/pirulito/server /app/server && node /app/server/index.js"]
