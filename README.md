# Lizard Store

Plataforma de e-commerce basada en microservicios para proyecto universitario.

## Arquitectura

```text
Cliente -> API Gateway -> Microservicios (Eureka)
                                             -> Kafka (eventos async)
                                             -> PostgreSQL (DB por servicio)
Observabilidad: Prometheus + Grafana + Loki + Promtail
```

## Estructura

- `infra/`: Config Server, Eureka y Gateway.
- `services/`: microservicios Java.
- `kafka/`: broker Kafka, Kafka UI y exporter.
- `obs/`: Grafana, Prometheus, Loki y Promtail.
- `clients/ecom-ng/`: frontend Angular.

## Puertos DEV

| Componente | URL |
|---|---|
| Config Server | http://localhost:18888 |
| Eureka | http://localhost:18761 |
| Gateway | http://localhost:18080 |
| Grafana | http://localhost:13000 |
| Prometheus | http://localhost:19090 |
| Loki | http://localhost:13100 |
| Kafka UI | http://localhost:41085 |

## Levantar el proyecto

### 1) Red Docker

```powershell
docker network create lizard-dev-net
```

### 2) Kafka + observabilidad

```powershell
docker compose -f compose-dev.yml up -d
```

### 3) PostgreSQL por microservicio

```powershell
cd services/auth-ms; docker compose -f compose-dev.yml up -d
cd ../catalogo-ms; docker compose -f compose-dev.yml up -d
cd ../producto-ms; docker compose -f compose-dev.yml up -d
cd ../carrito-ms; docker compose -f compose-dev.yml up -d
cd ../orden-ms; docker compose -f compose-dev.yml up -d
cd ../pago-ms; docker compose -f compose-dev.yml up -d
```

### 4) Infraestructura Spring Boot

Levanta cada proyecto en su propia terminal:

```powershell
cd infra/config; mvn spring-boot:run
cd ../eureka; mvn spring-boot:run
cd ../gateway; mvn spring-boot:run
```

### 5) Microservicios

```powershell
cd services/auth-ms; mvn spring-boot:run
cd ../catalogo-ms; mvn spring-boot:run
cd ../producto-ms; mvn spring-boot:run
cd ../carrito-ms; mvn spring-boot:run
cd ../orden-ms; mvn spring-boot:run
cd ../pago-ms; mvn spring-boot:run
```

## Uso de cada herramienta

### Eureka

- Abre `http://localhost:18761`.
- Revisa que `AUTH-MS`, `CATALOGO-MS`, `PRODUCTO-MS`, `CARRITO-MS`, `ORDEN-MS` y `PAGO-MS` estén `UP`.
- Si un servicio no aparece, revisa primero `infra/config` y luego el log del microservicio.

### Grafana

- Abre `http://localhost:13000` con `admin / admin`.
- Entra a `Explore`.
- Fuente de datos:
    - `Prometheus` para métricas.
    - `Loki` para logs.
- Consultas útiles:
    - Prometheus: `up`
    - Prometheus: `rate(http_server_requests_seconds_count[5m])`
    - Loki: `{job="gateway"}`
    - Loki: `{job="catalogo-ms"} |= "ERROR"`

### Prometheus

- Abre `http://localhost:19090`.
- Ve a `Status > Targets` para validar los scrape targets.
- Si un target sale `DOWN`, revisa el endpoint `/actuator/prometheus` del servicio.

### Loki

- Verifica salud con `http://localhost:13100/ready`.
- La ruta raíz `http://localhost:13100/` puede responder `404`; eso es normal.
- Los logs llegan desde `promtail` y se consultan desde Grafana.

### Kafka

- Abre `http://localhost:41085` para ver topics y brokers.
- Topics principales:
    - `lizard.producto.eventos`
    - `lizard.carrito.eventos`
    - `lizard.carrito.checkout`
    - `lizard.orden.eventos`
    - `lizard.pago.eventos`

### Frontend Angular

```powershell
cd clients/ecom-ng
npm install
npm start
```

- App: http://localhost:4200
- Gateway: http://localhost:18080

## Flujo de compra

1. `POST /auth/login` -> obtener JWT.
2. `GET /api/v1/productos` -> explorar catálogo.
3. `POST /api/v1/carritos/usuario/{id}/items` -> agregar productos.
4. `POST /api/v1/carritos/usuario/{id}/checkout` -> confirmar carrito.
5. Kafka `carrito.confirmado` -> `orden-ms` crea orden.
6. Kafka `orden.creada` -> `pago-ms` procesa pago.
7. Kafka `pago.realizado` / `pago.fallido` -> `orden-ms` actualiza estado.

## Eventos Kafka

| Topic | Eventos |
|---|---|
| `lizard.producto.eventos` | `producto.creado`, `producto.actualizado` |
| `lizard.carrito.eventos` | `carrito.actualizado` |
| `lizard.carrito.checkout` | `carrito.confirmado` |
| `lizard.orden.eventos` | `orden.creada`, `orden.confirmada`, `orden.cancelada` |
| `lizard.pago.eventos` | `pago.realizado`, `pago.fallido` |

## Seguridad del Gateway

| Ruta | Acceso |
|---|---|
| GET `/api/v1/categorias/**`, `/api/v1/productos/**` | Público |
| POST/PUT/DELETE catálogo | `ROLE_ADMIN` |
| Carrito, órdenes, pagos | JWT obligatorio |

## Configuración útil

- Credenciales PostgreSQL dev: `lizard` / `lizard`
- Paquete base Java: `com.lizardstore.{servicio}`

## Autor

Proyecto universitario — Lizard Store
