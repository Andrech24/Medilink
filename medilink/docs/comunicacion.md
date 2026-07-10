# Comunicacion

MediLink usa REST para operaciones estructuradas y WebSockets para actualizar el frontend en tiempo real.

Eventos WebSocket principales:

- `emergency.created`
- `emergency.updated`
- `patient.vitals.updated`
- `resource.requested`
- `resource.assigned`
- `resource.released`
- `distributed.event.created`
- `distributed.message.created`
- `node.status.changed`
- `leader.elected`
