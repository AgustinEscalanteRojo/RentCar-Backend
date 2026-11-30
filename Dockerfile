FROM node:22-slim

ENV NODE_ENV=production
WORKDIR /app

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --production && yarn cache clean

COPY index.js ./
COPY src ./src

USER node
EXPOSE 8080

CMD ["node", "index.js"]
