# Stage 1: Build frontend
FROM node:20 AS build
WORKDIR /app

# Optional: force Linux platform for npm
ENV npm_config_platform=linux
ENV npm_config_arch=x64

# Copy package files only
COPY package*.json ./

# Install dependencies fresh inside container
RUN npm ci

# Copy the rest of the frontend source
COPY . .

# Build the frontend
RUN npm run build

# Stage 2: Production
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
