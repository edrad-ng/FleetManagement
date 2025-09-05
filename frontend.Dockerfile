# Use official Node.js image
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
COPY .env.docker .env
RUN npm install
COPY . .
RUN npm run build

FROM node:20-alpine AS run
WORKDIR /app
COPY --from=build /app/dist ./dist
COPY --from=build /app/package*.json ./
EXPOSE 3000
CMD ["npx", "serve", "dist"]
