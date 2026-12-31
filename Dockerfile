FROM node:24-bookworm-slim
WORKDIR /app
ENV HOST=0.0.0.0 CONTAINER_MODE=1 KEY_DIR=/run/identity DATA_DIR=/data
RUN mkdir /data && chown node:node /data
COPY package.json ./
RUN npm install --omit=dev
COPY *.mjs ./
COPY contracts/ contracts/
COPY seed/ seed/
RUN chmod -R a+rX /app
USER node
EXPOSE 9443
CMD ["node","--no-warnings","index.mjs"]
