# 11 — Errores y conectividad

**Estado:** reglas de comportamiento aprobadas; temporizaciones y tamaños de cola pendientes.

| Fallo | Comportamiento |
|---|---|
| Wi-Fi/MQTT desconectado | Reconexión automática; encolar eventos críticos. |
| Broker no disponible | Reintentar con backoff; no descartar silenciosamente. |
| Sensor contenedor inválido | Reportar error; no producir medición válida falsa. |
| Sensor camión inválido | Estado `UNKNOWN`; nunca asumir capacidad disponible. |
| HMAC inválido | Rechazar mensaje y registrar evento de seguridad. |
| Contador/timestamp inválido | Rechazar según política anti-replay. |
| PIN incorrecto/caducado | No desbloquear; registrar intento. |
| Backend no disponible | App informa indisponibilidad; no simular éxito. |
| GPS no disponible | Mostrar ubicación no disponible/desactualizada. |
| Medición antigua | Marcar dato como stale/obsoleto. |

## Reglas de implementación

- Separar fallo de sensor, fallo de red y dato simplemente antiguo.
- No convertir `null`/sin lectura en 0 %.
- Eventos críticos se encolan localmente con límite de memoria.
- Definir qué sucede si la memoria local se llena.
- Reintentos no deben causar operaciones duplicadas; usar IDs idempotentes.
- No informar al usuario que una operación se completó hasta recibir confirmación.
