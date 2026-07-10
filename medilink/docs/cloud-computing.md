# Cloud Computing y Ejecucion Local

La documentacion S9 plantea una arquitectura cloud para MediLink. En esta entrega se implementa una version local y demostrable con Docker Compose, manteniendo una ruta clara hacia cloud.

## Version local

Servicios:

- `frontend`: Next.js en `http://localhost:3000`.
- `backend`: NestJS en `http://localhost:4000/api/v1`.
- `postgres`: base de datos relacional con datos semilla.

Esta version evita dependencias obligatorias de Firebase, AWS o Google Cloud para que todos los integrantes puedan ejecutar el proyecto en clase.

## Arquitectura cloud objetivo

| Necesidad | Servicio cloud objetivo | Equivalente local en la entrega |
| --- | --- | --- |
| Tiempo real | Firebase / WebSocket administrado | Socket.IO Gateway de NestJS |
| Persistencia clinica | Amazon RDS / Cloud SQL | PostgreSQL en Docker |
| Escalabilidad | Kubernetes / Cloud Run | Docker Compose local |
| Notificaciones | FCM / colas | Eventos y WebSocket locales |
| Auditoria | Logs centralizados | `DistributedEvent`, `DistributedMessage`, `SystemLog` |

## Alta disponibilidad y 24/7

En produccion, los servicios se desplegarian en multiples zonas de disponibilidad. Para la demo, el proyecto muestra la logica de tolerancia a fallos mediante:

- Reeleccion de lider cuando cae el coordinador.
- Modo offline del paramedico.
- Persistencia de eventos para reconstruir el historial causal.

## Seguridad

La version academica usa roles simulados. En una version productiva se agregaria:

- Autenticacion JWT.
- Cifrado TLS en transito.
- Cifrado de base de datos en reposo.
- Auditoria de acceso a historial clinico.
- Politicas de acceso por rol.
