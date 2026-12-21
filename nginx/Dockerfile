# syntax=docker/dockerfile:1

FROM --platform=linux/amd64 nginx:1.27-alpine AS production
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
