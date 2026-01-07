# Tahap 1: Build React jadi HTML/JS
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Tahap 2: Jalankan pakai Web Server Nginx (Ringan & Cepat)
FROM nginx:alpine
# Copy hasil build dari Tahap 1 ke folder Nginx
COPY --from=build /app/dist /usr/share/nginx/html
# Config agar React Router tidak error saat refresh (PENTING!)
RUN echo 'server { listen 80; root /usr/share/nginx/html; index index.html; location / { try_files $uri $uri/ /index.html; } }' > /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]