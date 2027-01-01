FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY src ./src
ENV NODE_ENV=production
ENV PORT=47832
ENV NOVA_DATA_DIR=/data
EXPOSE 47832
CMD ["npm","start"]
