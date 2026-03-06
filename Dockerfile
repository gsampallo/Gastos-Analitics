FROM php:8.3-cli-alpine

WORKDIR /var/www/html

# Copiamos el código de la app (incluye public/ y config/)
COPY . /var/www/html

# Usamos el servidor embebido de PHP sirviendo la carpeta public
EXPOSE 80
CMD ["php", "-S", "0.0.0.0:80", "-t", "/var/www/html/public"]
