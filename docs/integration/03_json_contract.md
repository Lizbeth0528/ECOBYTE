# 03 — Contrato JSON común para ambos ESP32

**Estado:** estructura común aprobada; campos finales y firma canónica requieren prueba de interoperabilidad.

## Sobre de mensaje

Todos los mensajes de telemetría/evento de los nodos usarán un sobre común:

```json
{
  "schema_version": "1.0",
  "device_id": "ECO-ESP32-001",
  "asset_id": "ECO-CNT-001",
  "asset_type": "CONTAINER",
  "message_type": "TELEMETRY",
  "timestamp": "2026-12-10T20:30:00Z",
  "counter": 125,
  "data": {},
  "security": {
    "algorithm": "HMAC-SHA256",
    "signature": "BASE64_OR_HEX_SIGNATURE"
  }
}
```

`timestamp` debe expresarse en ISO 8601 UTC. `counter` es entero incremental persistente por dispositivo. `message_type` inicial: `TELEMETRY` o `EVENT`.

## Datos del contenedor

Ejemplo ilustrativo:
```json
{
  "fill_percent": 82.5,
  "distance_cm": 6.65,
  "status": "NEAR_FULL",
  "lid_closed": true,
  "lock_engaged": false
}
```

## Datos del camión

Ejemplo ilustrativo:
```json
{
  "fill_percent": 95.0,
  "status": "FULL",
  "capacity_available": false
}
```

El significado físico de `fill_percent` del camión debe documentarse según montaje del sensor: porcentaje de volumen, altura relativa u otra estimación calibrada. No afirmar que es volumen real sin calibración.

## Datos de eventos

`message_type` será `EVENT`; el objeto `data` debe incluir:
- `event_type`: código del evento definido en `02_estados_eventos.md`.
- `occurred_at`: fecha/hora UTC del evento.
- `details`: objeto opcional con atributos específicos.

## Validaciones del backend

- Versión soportada.
- IDs conocidos y asociación dispositivo-activo válida.
- Tipo de activo coherente con el dispositivo.
- Tipos/rangos de campos correctos.
- Timestamp razonable.
- Contador no repetido ni fuera de política.
- HMAC válido antes de procesar/guardar.

## Canonicalización HMAC — BLOQUEANTE ANTES DE IMPLEMENTAR

No firmar JSON serializado de forma improvisada: espacios, orden de propiedades y representación numérica pueden diferir entre C++ y Python.

Antes de codificar ambas partes, acordar una representación canónica idéntica. Opción recomendada para discutir: firmar una cadena UTF-8 determinista formada por campos en orden fijo (versión, device_id, asset_id, asset_type, message_type, timestamp, counter y JSON canónico de `data`), excluyendo `security.signature`. Definir separadores, codificación, normalización numérica y vector de prueba compartido.

No inventar una firma de ejemplo como si fuera real. La cadena `SIGNATURE_PLACEHOLDER` no es una firma válida.

## Compatibilidad

- Campos obligatorios no se renombran sin nueva versión del esquema.
- Campos nuevos opcionales pueden añadirse en `1.x` si el contrato lo permite.
- Cambios incompatibles requieren `schema_version` nueva y actualización simultánea de ambos equipos.
