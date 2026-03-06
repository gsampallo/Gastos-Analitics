# Gastos Analítica SPA

SPA de consulta de comprobantes (diario/semanal/mensual) construida con PHP + jQuery + Bootstrap, servida con nginx y php-fpm en Docker. Solo realiza operaciones de lectura contra el microservicio.

## Configuración
1. Copiar el ejemplo de variables y ajustar la URL del microservicio:
   ```bash
   cp .env.example .env
   # editar API_BASE_URL si es necesario
   ```
2. La aplicación se sirve en el puerto 80 dentro del contenedor (puedes mapear otro puerto externo en `docker run` o `docker compose`).

## Endpoints usados del microservicio
- `GET /api/v1/comprobantes` con `fecha_desde`, `fecha_hasta`, `sort`, `order`, `page`, `size` para listar gastos.
- `GET /api/v1/comprobantes/sum` con `fecha_desde`, `fecha_hasta` para total del periodo.
- `GET /api/v1/comprobantes/export` con `fecha_desde`, `fecha_hasta` para descargar gastos del periodo.

## Estructura
- `public/index.php`: HTML principal, inyecta `API_BASE_URL` al front.
- `public/assets/app.js`: lógica de vistas, periodos, llamadas a API, pie chart y tabla.
- `public/assets/styles.css`: colores pastel y estilos de layout.
- `config/bootstrap.php`: carga `.env` simple y expone `API_BASE_URL`.
- `Dockerfile`, `docker/nginx.conf`, `docker/supervisord.conf`: contenedor php-fpm + nginx.
- `docker-compose.yml`: orquesta el contenedor para desarrollo/local.

## Build con Docker
```bash
docker build -t gastos-spa .
```

## Ejecutar con Docker run
```bash
docker run --rm -p 80:80 --env-file .env gastos-spa
```

## Ejecutar con Docker Compose
```bash
docker compose up --build
```
(Usa `-p HOST:80` en `docker-compose.yml` si necesitas otro puerto externo.)

## Uso de la UI
- Tres vistas: diaria, semanal (lunes-domingo) y mensual, con navegación a periodos anterior/siguiente.
- Muestra total destacado, pie chart por categoría, tabla ordenada por fecha y botón para descargar el periodo.
- Si el microservicio no responde, se muestran mensajes simples de error.
