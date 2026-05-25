# Stage 1: Build Angular application
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build -- --configuration production

# Stage 2: Serve with Nginx
FROM nginx:alpine
# Copy our custom routing rules over Nginx's default config
COPY nginx.conf /etc/nginx/conf.d/default.conf
# Copy your production build out to Nginx static assets path
COPY --from=build /app/dist/ /usr/share/nginx/html/
COPY --from=build /app/dist/food-delivery-ui/browser/ /usr/share/nginx/html/
EXPOSE 80
