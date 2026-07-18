FROM node:24-alpine AS build

WORKDIR /app

# Copy package configurations and install
COPY package*.json ./
RUN npm install

# Copy source assets
COPY . .
RUN npm run build

# Production serve stage using Nginx
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
