FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY src ./src
ENV NODE_ENV=production
ENV PORT=47832
EXPOSE 47832
VOLUME ["/app/data"]
CMD ["npm","start"]
