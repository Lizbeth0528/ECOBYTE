# 04 — Tópicos MQTT

**Estado:** aprobados.

| Tópico | Publica | Suscribe | Uso |
|---|---|---|---|
| `ecobyte/container/ECO-CNT-001/telemetry` | ESP32-001 | Backend | Mediciones del contenedor. |
| `ecobyte/container/ECO-CNT-001/events` | ESP32-001 | Backend | Eventos del contenedor. |
| `ecobyte/truck/ECO-CAM-001/telemetry` | ESP32-002 | Backend | Ocupación del camión. |
| `ecobyte/truck/ECO-CAM-001/events` | ESP32-002 | Backend | Eventos/errores del nodo del camión. |
| `ecobyte/container/ECO-CNT-001/commands` | Backend | ESP32-001 | Autorizaciones y comandos para el contenedor. |
| `ecobyte/truck/ECO-CAM-001/commands` | Backend | ESP32-002 | Comandos futuros si se justifican y aprueban. |

## Parámetros acordados

- MQTT 3.1.1.
- MQTT sobre TLS.
- QoS 1 para telemetría, eventos y comandos.
- Keep Alive inicial: 60 segundos.
- Reconexión automática.
- Broker: Eclipse Mosquitto.

## ACL

- ESP32-001 solo publica telemetría/eventos de `ECO-CNT-001` y se suscribe a sus comandos.
- ESP32-002 solo publica telemetría/eventos de `ECO-CAM-001` y se suscribe a sus comandos si se habilitan.
- Backend puede suscribirse a ambos nodos y publicar comandos autorizados.
- No permitir que un ESP32 publique en tópicos del otro.

## Mensajería

- Los mensajes QoS 1 pueden llegar más de una vez: backend idempotente usando dispositivo + contador.
- Definir `retain` por tópico antes de producción; no retener comandos de desbloqueo.
- La cola local del ESP32 debe priorizar eventos críticos y limitar memoria.
