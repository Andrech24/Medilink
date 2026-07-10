# Arquitectura MediLink

MediLink usa una arquitectura cliente-servidor distribuida simulada localmente.

- Frontend Next.js: interfaces de operador, paramedico, hospital, monitor y simulaciones.
- Backend NestJS: API REST, WebSockets y logica distribuida.
- PostgreSQL: persistencia de nodos, eventos, mensajes, emergencias y recursos.
- Prisma: ORM para el modelo de datos.

El backend simula multiples nodos distribuidos mediante codigos formales como `OP911-UIO-001` y `AMB-UIO-042`.
