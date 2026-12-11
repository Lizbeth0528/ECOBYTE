# 02 — Estados y eventos

**Estado:** separación conceptual aprobada; calibraciones físicas pendientes.

## Contenedor

Estados acordados en el diseño:
- `AVAILABLE`: nivel inferior al 75 %.
- `NEAR_FULL`: nivel desde 75 % y menor al 90 %.
- `FULL`: nivel igual o superior al 90 %.

La fórmula de nivel del contenedor es `fill_percent = ((H - d) / H) × 100`, donde `H` es la altura útil calibrada y `d` la distancia medida. Limitar el resultado al rango 0–100 %. La altura real se calibra por contenedor.

Eventos propuestos:
- `LID_OPENED`, `LID_CLOSED`
- `LOCKED`, `UNLOCKED`
- `FILL_LEVEL_CHANGED`
- `CONTAINER_NEAR_FULL`, `CONTAINER_FULL`
- `SENSOR_ERROR`, `DEVICE_OFFLINE`

## Camión

Estados:
- `AVAILABLE`: capacidad disponible confirmada.
- `NEAR_FULL`: aproximándose al límite; umbral **PENDIENTE de calibración**.
- `FULL`: alcanzó el límite configurado; no debe recibir más residuos.
- `UNKNOWN`: lectura inválida, sensor desconectado o dato vencido.

Eventos:
- `TRUCK_LEVEL_UPDATED`
- `TRUCK_NEAR_FULL`
- `TRUCK_FULL`
- `TRUCK_SENSOR_ERROR`
- `TRUCK_DEVICE_OFFLINE`

## Reglas importantes

- No asumir `AVAILABLE` si el sensor del camión falla o la lectura está vencida.
- El umbral del camión se determinará con pruebas físicas; no copiar automáticamente 90 % del contenedor.
- Un cambio de estado debe producirse según umbrales y reglas de histéresis que se definan durante calibración para evitar oscilaciones.
- Los eventos de tapa/bloqueo aplican al contenedor, no al camión.
- El camión no tiene teclado ni PIN ni bloqueo físico en el alcance acordado.
