# ECOBYTE

Repositorio de desarrollo e integración del proyecto ECOBYTE.

## Fuente oficial del proyecto

La única referencia documental de requisitos es el PDF:

`Proyecto_Feria_Telemática_2026_PAO_ 5-signed.pdf`

No se deben incorporar requisitos de otros documentos. Cuando un detalle no esté definido en el PDF, debe registrarse como decisión técnica pendiente y aprobarse antes de implementarlo.

## Organización del repositorio

| Carpeta | Contenido | Responsable principal |
|---|---|---|
| `backend/` | Backend y servicios de servidor | Lizbeth |
| `web-admin/` | Plataforma web administrativa | Lizbeth |
| `mobile/driver_app/` | Aplicación móvil de conductores | Lizbeth |
| `mobile/citizen_app/` | Aplicación móvil ciudadana | Lizbeth |
| `firmware/esp32/` | Firmware del nodo ESP32 | Compañero |
| `hardware/` | Diagramas, conexiones y documentación física | Compañero |
| `docs/reference/` | PDF oficial del proyecto, única referencia de requisitos | Ambos |
| `docs/architecture/` | Arquitectura aprobada | Ambos |
| `docs/integration/` | Contratos y decisiones de integración | Ambos |
| `docs/mqtt/` | Tópicos y mensajes MQTT | Ambos |
| `docs/api/` | Contrato de API REST | Lizbeth |
| `docs/database/` | Modelo y documentación de PostgreSQL/PostGIS | Lizbeth |
| `docs/security/` | Diseño y pruebas de seguridad | Ambos |

## Flujo de trabajo

1. `main` contiene versiones estables.
2. `develop` integra trabajo revisado.
3. Cada tarea se desarrolla en una rama propia.
4. Los cambios se incorporan mediante Pull Request.
5. No modificar contratos MQTT, API, identificadores o estados sin registrar y aprobar el cambio en `docs/integration/`.

## Tecnologías previstas

ESP32 y Arduino IDE/C++; MQTT y Mosquitto; backend Python con FastAPI; PostgreSQL/PostGIS; React; Flutter; OpenStreetMap; HMAC-SHA256 y TLS.

Las decisiones finales de implementación deben respetar el PDF oficial y la especificación de integración aprobada.
