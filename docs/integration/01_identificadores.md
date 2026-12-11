# 01 — Identificadores de ECOBYTE

**Estado:** aprobado para el prototipo.

| Tipo | Identificador | Descripción |
|---|---|---|
| Contenedor | `ECO-CNT-001` | Único contenedor instrumentado del prototipo. |
| ESP32 contenedor | `ECO-ESP32-001` | Nodo que mide y controla el contenedor. |
| Camión | `ECO-CAM-001` | Vehículo cuya caja/compartimento trasero se monitorea. |
| Sensor camión | `ECO-SENSOR-CAM-001` | Sensor de ocupación de la parte trasera del camión. |
| ESP32 camión | `ECO-ESP32-002` | Nodo que procesa y transmite la medición del camión. |

## Reglas

- Los IDs son identificadores lógicos persistentes; no usar la MAC como ID principal.
- La MAC puede guardarse como dato técnico de inventario.
- Un mensaje IoT debe incluir `device_id`, `asset_id` y `asset_type`.
- El backend debe comprobar que el dispositivo esté asociado al activo declarado.
- No reutilizar IDs para otro equipo físico.
- Las claves HMAC son individuales por dispositivo y nunca se guardan en Git.

## Asociaciones

- `ECO-ESP32-001` → `ECO-CNT-001`.
- `ECO-ESP32-002` → `ECO-CAM-001`, sensor `ECO-SENSOR-CAM-001`.

## PENDIENTE

Registrar números de serie/MAC reales durante el montaje. Confirmar en el inventario qué tecnología y modelo exacto de sensor se usará en el camión.
