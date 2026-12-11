# 06 — Contrato inicial de API REST

**Estado:** propuesta de endpoints aprobada como base; payloads y permisos detallados se implementan en el backend.

Base path: `/api/v1`. Transporte: HTTPS. Autenticación de usuarios: JWT.

| Método | Ruta | Uso |
|---|---|---|
| POST | `/auth/login` | Iniciar sesión. |
| POST | `/auth/logout` | Cerrar sesión/invalidar sesión según estrategia. |
| GET | `/containers` | Consultar contenedores. |
| GET | `/containers/{id}` | Detalle y estado. |
| GET | `/containers/{id}/history` | Historial de mediciones. |
| GET | `/trucks` | Consultar camiones. |
| GET | `/trucks/{id}/status` | Estado/ocupación del camión. |
| GET | `/alerts` | Alertas visibles para el usuario. |
| GET | `/driver/tasks` | Tareas del conductor. |
| POST | `/driver/location` | Reportar GPS del teléfono. |
| POST | `/driver/availability` | Actualizar disponibilidad. |
| POST | `/collection/confirm` | Confirmar recolección. |
| POST | `/container/unlock` | Solicitar generación/entrega de autorización PIN. |
| GET | `/reports` | Reportes administrativos. |

## Roles

- `ADMIN`: administración y monitoreo autorizado.
- `DRIVER`: tareas, ubicación y operaciones de recolección asignadas.
- `CITIZEN`: consulta pública de contenedores y materiales aceptados.
- Dispositivos IoT: no inician sesión JWT; se autentican mediante MQTT/TLS y HMAC según contrato.

## Reglas

- Aplicar autorización en backend, no confiar en ocultar botones en la interfaz.
- Validar que el conductor solo opere sobre tareas asignadas.
- No devolver claves HMAC ni secretos.
- El PIN solo se entrega al conductor autorizado y se asocia a contenedor/tarea.
- Registrar acciones sensibles.
- Respuestas de error consistentes (`code`, `message`, `details` opcional, `request_id`).

## PENDIENTE

Definir esquemas request/response, expiración JWT, refresh/revocación, paginación, códigos HTTP, límites de tasa y política de CORS. Publicar OpenAPI desde FastAPI y usarlo como contrato ejecutable.
