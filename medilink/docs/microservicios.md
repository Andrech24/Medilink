# Arquitectura de Microservicios

La entrega local usa un backend NestJS modular para facilitar ejecucion con `docker compose up --build`. Cada modulo representa un bounded context que puede separarse como microservicio independiente en produccion.

## Catalogo de servicios logicos

| Servicio logico | Modulo actual | Responsabilidad |
| --- | --- | --- |
| `ms-emergencias` | `emergencies` | Crear y gestionar emergencias. |
| `ms-despacho` | `emergencies` + `ambulances` | Asignar ambulancia y aceptar despacho. |
| `ms-ambulancias` | `ambulances` | Ubicacion y estado de ambulancias. |
| `ms-pacientes` | `patients` | Historial, pacientes y signos vitales. |
| `ms-hospitales` | `hospitals` | Hospitales y capacidad. |
| `ms-recursos` | `resources` | Recursos compartidos y exclusion mutua. |
| `ms-observabilidad` | `events`, `messages`, `lamport` | Eventos, mensajes y relojes logicos. |
| `ms-coordinacion` | `nodes` | Estado de nodos y eleccion de lider. |

## Comunicacion

- REST: operaciones sincrónicas con prefijo `/api/v1`.
- WebSockets: actualizaciones en tiempo real hacia la UI.
- Eventos persistidos: `DistributedEvent` y `DistributedMessage`.

## Patron de datos

En la version local todos los modulos comparten PostgreSQL para simplificar la demo. En produccion se recomienda Database per Service:

- Emergencias y pacientes: PostgreSQL/RDS.
- Despacho y notificaciones: Redis/cola.
- Observabilidad: base de series temporales o data warehouse.
- Tiempo real: Firebase/WebSocket administrado.

## Resiliencia

Patrones propuestos para evolucion productiva:

- Circuit breaker en API Gateway.
- Retry con backoff exponencial.
- Saga coreografica para flujo 911 -> despacho -> hospital.
- Health checks por servicio.
- Auto-scaling horizontal por carga.
