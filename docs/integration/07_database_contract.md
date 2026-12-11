# 07 — Modelo inicial de datos PostgreSQL/PostGIS

**Estado:** organización conceptual aprobada; DDL y cardinalidades finales pendientes.

## Tablas acordadas como base

- `users`: cuentas, hash de contraseña, rol y estado.
- `containers`: datos del contenedor.
- `trucks`: datos del camión.
- `iot_devices`: dos ESP32, tipo, estado y asociación lógica.
- `container_measurements`: lecturas del contenedor.
- `truck_measurements`: lecturas del camión.
- `device_events`: eventos de ambos nodos.
- `drivers`: perfil del conductor.
- `collections`: operaciones de recolección.
- `driver_locations`: coordenadas del teléfono del conductor.
- `unlock_operations`: solicitud, estado y auditoría del desbloqueo; no almacenar PIN en texto plano.
- `audit_logs`: operaciones administrativas y de seguridad.

## Reglas de modelado

- Usar claves primarias internas y conservar IDs ECOBYTE como identificadores únicos de negocio.
- `iot_devices.device_id` único.
- Guardar timestamps en UTC.
- Usar `NUMERIC`/tipos adecuados para porcentajes y medidas; validar rangos.
- Ubicaciones geográficas en tipo PostGIS apropiado (por ejemplo `geography(Point,4326)`), con índices espaciales.
- Guardar historial de mediciones; no sobrescribir la única lectura histórica.
- `device_events` debe incluir dispositivo, activo, tipo de evento, timestamp y datos adicionales estructurados.
- No guardar secretos HMAC en tablas de lectura general. Diseñar almacenamiento restringido y cifrado/gestión de secretos.
- No guardar PIN en texto claro ni en logs. Almacenar hash/verificador seguro y metadatos de expiración/uso.

## PENDIENTE

Definir DDL, FKs, índices, retención de telemetría, particionamiento si fuera necesario, borrado lógico, estrategia de migraciones y modelo exacto de relación conductor-camión-tarea.
