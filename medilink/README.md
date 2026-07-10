# MediLink

**MediLink** es una plataforma distribuida para la gestion de urgencias medicas en tiempo real. El sistema simula la coordinacion entre operadores del 911, ambulancias, paramedicos, hospitales y especialistas medicos.

Proyecto para la materia **Aplicaciones Distribuidas - UDLA 2026**.

## Problema que resuelve

En una emergencia medica, la informacion del paciente, la ubicacion de ambulancias, la disponibilidad de camas y la preparacion del hospital pueden estar separadas en sistemas distintos. MediLink centraliza la coordinacion y demuestra conceptos de sistemas distribuidos:

- Comunicacion REST entre modulos.
- WebSockets para actualizacion en tiempo real.
- Relojes de Lamport para ordenar eventos.
- Nomenclatura formal de nodos, eventos, mensajes y recursos.
- Exclusion mutua para recursos compartidos como camas UCI.
- Tolerancia a fallos mediante modo offline simulado.
- Eleccion de lider cuando falla el coordinador.

## Stack

- Frontend: Next.js 14 + TypeScript + Tailwind CSS.
- Backend: NestJS + TypeScript.
- Base de datos: PostgreSQL.
- ORM: Prisma.
- Tiempo real: Socket.IO / WebSocket Gateway de NestJS.
- Ejecucion local: Docker Compose.

## Ejecutar localmente

Requisitos:

- Docker Desktop o Docker Engine.
- Git.

Comandos:

```bash
cp .env.example .env
docker compose up --build
```

URLs:

- Frontend: http://localhost:3000
- Backend API: http://localhost:4000/api/v1
- Swagger: http://localhost:4000/api/docs
- PostgreSQL: localhost:5432

Para reiniciar completamente la base de datos:

```bash
docker compose down -v
docker compose up --build
```

## Datos semilla

El sistema crea automaticamente:

- Nodos: `OP911-UIO-001`, `AMB-UIO-042`, `AMB-UIO-015`, `PARA-UIO-042`, `PARA-UIO-015`, `HOSP-UIO-HNHU`, `HOSP-UIO-HCAM`, `ESP-UIO-CARD-003`, `ESP-UIO-TRAUMA-002`.
- Hospitales: HNHU y HCAM.
- Recursos: camas UCI, camas normales, quirofano y especialistas.
- Pacientes ficticios.
- Ambulancias con ubicacion simulada en Quito.

## Nomenclatura

### Nodos

Formato:

```txt
[TIPO_NODO]-[CIUDAD]-[INSTANCIA]
```

Ejemplos:

- `OP911-UIO-001`
- `AMB-UIO-042`
- `PARA-UIO-042`
- `HOSP-UIO-HNHU`
- `ESP-UIO-CARD-003`

### Eventos

Formato:

```txt
[ID_NODO]-TS[LAMPORT]-[TIPO_EVENTO]
```

Ejemplo:

```txt
OP911-UIO-001-TS2-EVT_EMERGENCIA_CREADA
```

### Mensajes

Formato:

```txt
MSG-[ORIGEN]-[DESTINO]-[TIPO]-[UUID]
```

Ejemplo:

```txt
MSG-OP911-AMB042-REQUEST_DESPACHO-a3f8c2
```

### Recursos

Formato:

```txt
REC-[TIPO]-[HOSPITAL]-[ID]
```

Ejemplo:

```txt
REC-CAMA_UCI-HNHU-012
```

## Relojes de Lamport

Cada nodo tiene un reloj logico `Li` guardado en `Node.lamportTime`.

Reglas implementadas:

1. Evento local: `Li = Li + 1`.
2. Envio de mensaje: el origen adjunta su `Li`.
3. Recepcion de mensaje: el destino ejecuta `Li = max(Li, Lj) + 1`.

Se puede visualizar en:

- Frontend: `/monitor`
- API: `GET /api/v1/lamport/relojes`

## Orden total

Cuando hay empate de timestamp Lamport se aplica:

```txt
(T_A < T_B) OR (T_A == T_B AND ID_A < ID_B)
```

Prioridad de tipo de nodo:

1. OP911
2. HOSP
3. AMB
4. PARA
5. ESP

## Exclusion mutua

El modulo de recursos implementa una version simplificada de Ricart-Agrawala:

1. La ambulancia envia `REQUEST_CAMA` al hospital.
2. El hospital ordena solicitudes por timestamp Lamport.
3. El ganador recibe `REPLY_CAMA`.
4. El recurso queda `RESERVADO`.
5. Las solicitudes restantes quedan `WAITING`.
6. Al liberar, se emite `RELEASE_RECURSO` y se promueve al siguiente.

Simulacion:

```bash
curl -X POST http://localhost:4000/api/v1/simulaciones/concurrencia-camas
```

## Endpoints principales

### Emergencias

- `POST /api/v1/emergencias/crear`
- `GET /api/v1/emergencias`
- `GET /api/v1/emergencias/:id`
- `PATCH /api/v1/emergencias/:id/estado`
- `POST /api/v1/emergencias/:id/asignar-ambulancia`

### Ambulancias

- `GET /api/v1/ambulancias`
- `PATCH /api/v1/ambulancias/:id/ubicacion`
- `PATCH /api/v1/ambulancias/:id/estado`
- `POST /api/v1/ambulancias/:id/aceptar-despacho`

### Pacientes

- `POST /api/v1/pacientes`
- `GET /api/v1/pacientes/:cedula`
- `PATCH /api/v1/pacientes/:id/signos-vitales`
- `GET /api/v1/pacientes/:id/historial`

### Hospitales y recursos

- `GET /api/v1/hospitales`
- `GET /api/v1/hospitales/camas`
- `GET /api/v1/hospitales/:id/recursos`
- `POST /api/v1/recursos/solicitar`
- `POST /api/v1/recursos/:id/arbitrar`
- `PATCH /api/v1/recursos/:id/liberar`
- `PATCH /api/v1/hospitales/recursos/:id/liberar`

### Eventos, mensajes y nodos

- `GET /api/v1/eventos`
- `GET /api/v1/eventos/orden-causal`
- `GET /api/v1/mensajes`
- `GET /api/v1/nodos`
- `POST /api/v1/nodos/simular-fallo`
- `POST /api/v1/nodos/elegir-lider`

### Simulaciones

- `POST /api/v1/simulaciones/emergencia-completa`
- `POST /api/v1/simulaciones/concurrencia-camas`
- `POST /api/v1/simulaciones/fallo-coordinador`

## Flujo de exposicion recomendado

1. Abrir `http://localhost:3000`.
2. Entrar a **Arquitectura** y mostrar la matriz de cumplimiento.
3. Entrar a **Simulaciones**.
4. Ejecutar **Emergencia completa**.
5. Ir a **Monitor Distribuido** y mostrar eventos con Lamport.
6. Ir a **Recursos** y ejecutar **Concurrencia de camas**.
7. Explicar el ganador por timestamp Lamport y prioridad de nodo.
8. Ejecutar **Fallo de coordinador**.
9. Mostrar el nuevo lider en el monitor.
10. Entrar a **Paramedico**, activar modo offline, registrar signos y sincronizar.

## Trazabilidad con la documentacion del proyecto

- S1 Caso de estudio: el sistema implementa llamada 911, despacho, atencion prehospitalaria, hospital y especialista.
- Validacion de sistema distribuido: ver `/arquitectura`, `/monitor`, `/recursos` y `docs/validacion-distribuida.md`.
- S8 Gestion del tiempo: `LamportService`, eventos `EVT_*`, mensajes `MSG-*` y orden causal.
- S9 Cloud Computing: la demo corre local con Docker y documenta el equivalente cloud en `docs/cloud-computing.md`.
- S12 Microservicios: los modulos NestJS son bounded contexts listos para separarse como microservicios; ver `docs/microservicios.md`.
- S14 Paralelismo: la concurrencia de camas y la sincronizacion offline muestran riesgos y mitigaciones; ver `docs/paralelismo.md`.

## Integrantes

- Kevin Chicaiza
- Sebastian Vallejo
- David Puga
- Leonardo Andrade
- Mateo Santos

Docente: Hugo Chimbo  
Materia: Aplicaciones Distribuidas  
Universidad: UDLA  
Año: 2026
