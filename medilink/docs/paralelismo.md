# Paralelismo y Concurrencia

MediLink usa concurrencia en la demo local y documenta escenarios de paralelismo para una evolucion productiva.

## Concurrencia implementada

1. WebSockets no bloqueantes para eventos en tiempo real.
2. Solicitudes concurrentes de recursos hospitalarios.
3. Cola de solicitudes `WAITING` para recursos ocupados.
4. Sincronizacion offline del paramedico en lote.

## Caso principal: cama UCI

La simulacion `POST /api/v1/simulaciones/concurrencia-camas` crea dos solicitudes para `REC-CAMA_UCI-HNHU-013`.

El algoritmo:

1. Cada ambulancia envia `REQUEST_CAMA`.
2. Se asigna timestamp Lamport.
3. Se ordena por `(T_A < T_B) OR (T_A == T_B AND ID_A < ID_B)`.
4. El ganador queda `GRANTED`.
5. El perdedor queda `WAITING`.
6. Al liberar el recurso, se envia `RELEASE_RECURSO` y se promueve el siguiente.

## Relacion con Ley de Amdahl

No todo debe paralelizarse:

- Paralelizable: evaluacion de ambulancias candidatas, notificaciones, analitica de logs.
- Secuencial por correctitud: auditoria clinica, transiciones de estado, incremento Lamport por nodo.

## Riesgos y mitigaciones

| Riesgo | Mitigacion |
| --- | --- |
| Double-dispatch de ambulancia | Confirmacion atomica de estado antes de asignar. |
| Reserva doble de cama | Orden total Lamport y cola de espera. |
| Eventos fuera de orden | Panel de orden causal y timestamp logico. |
| Escrituras offline duplicadas | Sincronizacion controlada desde el backend. |
