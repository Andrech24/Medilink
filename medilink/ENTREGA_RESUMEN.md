# MediLink - Resumen de Entrega

## Comandos

```bash
cp .env.example .env
docker compose up --build
```

URLs:

- Frontend: http://localhost:3000
- API: http://localhost:4000/api/v1
- Swagger: http://localhost:4000/api/docs

## Que se implemento

- Interfaz final enfocada en usuario: portada limpia, colores claros, mapa/ruta, acciones directas y sin informacion teorica visible en la navegacion principal.
- Dashboard Operador 911.
- Dashboard Paramedico con modo offline y sincronizacion.
- Dashboard Hospital.
- Monitor Distribuido con nodos, relojes Lamport, eventos y mensajes.
- Recursos Compartidos con exclusion mutua simplificada.
- Simulaciones: emergencia completa, concurrencia de camas y fallo de lider.
- Pagina Arquitectura Distribuida con matriz de cumplimiento.
- Documentacion tecnica en `docs/`.

## Como demostrar que es distribuido

1. Abrir `/arquitectura` y mostrar la matriz de cumplimiento.
2. Ejecutar `Emergencia completa` en `/simulaciones`.
3. Abrir `/monitor` y explicar los eventos `EVT_*`, mensajes `MSG-*` y relojes Lamport.
4. Ejecutar `Concurrencia de camas` y mostrar el ganador por orden total.
5. Ejecutar `Fallo de coordinador` y mostrar el nuevo lider.
6. Activar modo offline en `/paramedico`, guardar signos vitales y sincronizar.

## Validacion realizada

- `npm run build` backend: OK.
- `npm run build` frontend: OK.
- `docker compose config`: OK.
- `docker compose build --no-cache backend`: OK.
- `docker compose build --no-cache frontend`: OK.
- `docker compose up -d`: OK.
- `GET http://localhost:3000`: OK.
- `GET http://localhost:3000/operador`: OK.
- `GET http://localhost:3000/paramedico`: OK.
- `GET http://localhost:3000/hospital`: OK.
- `GET http://localhost:3000/recursos`: OK.
- `GET http://localhost:3000/simulaciones`: OK.
- `GET http://localhost:3000/arquitectura`: OK.
- `GET http://localhost:4000/api/docs`: OK.
- `GET http://localhost:4000/api/v1/arquitectura/cumplimiento`: OK.
- `POST http://localhost:4000/api/v1/simulaciones/concurrencia-camas`: OK.
- `POST http://localhost:4000/api/v1/simulaciones/emergencia-completa`: OK.

## Nota para exposicion

La version local usa un backend NestJS modular para que todos puedan levantarlo en una laptop. Arquitectonicamente, cada modulo representa un microservicio logico descrito en la documentacion: emergencias, despacho, ambulancias, pacientes, hospitales, recursos, observabilidad y coordinacion.
