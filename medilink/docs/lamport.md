# Gestion del tiempo y Lamport

MediLink combina timestamps fisicos de base de datos con timestamps logicos de Lamport.

Reglas:

1. Evento local: `Li = Li + 1`.
2. Envio: el mensaje viaja con `Li`.
3. Recepcion: `Li = max(Li, Lj) + 1`.

Esto evita incoherencias como registrar la llegada de una ambulancia antes de su despacho.
