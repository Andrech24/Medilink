# Validacion de Sistema Distribuido

Este documento resume como el software MediLink implementa las caracteristicas descritas en la documentacion del proyecto integrador.

## Por que MediLink es distribuido

MediLink coordina actores que operan en nodos diferentes:

- `OP911-UIO-001`: operador y coordinador inicial.
- `AMB-UIO-042` y `AMB-UIO-015`: ambulancias.
- `PARA-UIO-042` y `PARA-UIO-015`: paramedicos.
- `HOSP-UIO-HNHU` y `HOSP-UIO-HCAM`: hospitales.
- `ESP-UIO-CARD-003` y `ESP-UIO-TRAUMA-002`: especialistas.

Cada nodo tiene estado propio, reloj logico Lamport y participa en eventos/mensajes distribuidos.

## Caracteristicas cumplidas

| Caracteristica | Evidencia en el software |
| --- | --- |
| Comunicacion entre nodos | `DistributedMessage` registra mensajes `MSG-*` entre origen y destino. |
| Concurrencia | Simulacion de dos ambulancias solicitando la misma cama UCI. |
| Sincronizacion | `LamportService` mantiene orden causal con `tick` y `receiveMessage`. |
| Exclusion mutua | `ResourcesService` arbitra acceso a recursos compartidos. |
| Tolerancia a fallos | Modo offline del paramedico y simulacion de fallo de lider. |
| Transparencia | La UI muestra una sola plataforma aunque internamente haya nodos y mensajes. |
| Observabilidad | Monitor con eventos, mensajes, relojes y estado de nodos. |

## Donde demostrarlo

1. Abrir `/arquitectura` para mostrar matriz de cumplimiento.
2. Ejecutar `/simulaciones/emergencia-completa`.
3. Abrir `/monitor` y explicar timestamps Lamport.
4. Ejecutar `/simulaciones/concurrencia-camas`.
5. Abrir `/recursos` y explicar ganador, cola y `RELEASE_RECURSO`.
6. Ejecutar `/simulaciones/fallo-coordinador`.
7. Abrir `/paramedico`, activar offline, guardar signos y sincronizar.
