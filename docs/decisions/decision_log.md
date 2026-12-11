# ECOBYTE — Registro de decisiones

Este registro separa decisiones aprobadas de detalles todavía pendientes.

| Fase | Decisión | Estado |
|---|---|---|
| 1 | Arquitectura general; backend FastAPI | Aprobada |
| 2 | Un contenedor + un nodo ESP32; segundo nodo ESP32 para sensor del camión | Aprobada |
| 3 | Estados y eventos separados para contenedor y camión | Aprobada |
| 4 | Sobre JSON común para ambos nodos | Aprobada |
| 5 | Seis tópicos MQTT propuestos | Aprobada |
| 6 | MQTT 3.1.1/TLS, QoS 1, Keep Alive 60 s, reconexión | Aprobada |
| 7 | API REST, roles y JWT | Aprobada |
| 8 | Modelo conceptual PostgreSQL/PostGIS | Aprobada |
| 9 | HMAC-SHA256 para mensajes de ambos ESP32 | Aprobada |
| 10 | PIN aleatorio 6 dígitos, 5 min, un uso, 3 intentos | Aprobada |
| 11 | GPS del teléfono, actualización cada 10 s durante turno | Aprobada |
| 12 | Reglas de errores y reconexión | Aprobada |
| 13 | Plan de pruebas de integración | Aprobada |

## Aclaraciones aprobadas

- La seguridad de acceso físico mediante PIN se aplica solo al contenedor.
- El camión tiene un sensor para detectar que la parte trasera alcanzó su capacidad y notificar a la aplicación.
- El camión utiliza su propio ESP32.
- HMAC autentica mensajes; no sustituye el PIN.
- GPS se obtiene del teléfono del conductor.

## Pendientes bloqueantes

1. Canonicalización exacta de HMAC y vectores compartidos C++/Python.
2. Diseño criptográfico del paquete de autorización PIN que pueda validar el ESP32 localmente.
3. Modelo físico y calibración del sensor del camión; umbrales de `NEAR_FULL` y `FULL`.
4. Esquemas completos request/response de API.
5. DDL y relaciones definitivas de base de datos.
6. Estrategia de hora/contador anti-replay en reinicios y desconexiones.
7. Política de mensajes retenidos y límites de cola offline.
8. Política GPS en segundo plano y permisos.
9. Confirmación con tutores de la delimitación de prototipo (un contenedor y nodo del camión) frente al documento institucional.

No implementar los puntos bloqueantes como si estuvieran definidos.
