# 10 — GPS del conductor

**Estado:** aprobado.

## Fuente

GPS del teléfono del conductor mediante Flutter. No se incorpora un módulo GPS físico adicional al camión en el alcance acordado.

## Frecuencia

Actualizar cada 10 segundos durante el turno activo, sujeto a permisos del sistema operativo, disponibilidad de GPS y conectividad. Informar precisión y hora de captura.

## Payload ilustrativo

```json
{
  "driver_id": 12,
  "truck_id": "ECO-CAM-001",
  "latitude": -1.6635,
  "longitude": -78.6546,
  "accuracy_m": 8.5,
  "timestamp": "2026-12-10T20:30:00Z"
}
```

Los valores son ficticios. El backend debe derivar la identidad del conductor del JWT cuando sea posible, no confiar ciegamente en `driver_id` enviado por el cliente.

## Reglas

- Solicitar y explicar permisos de ubicación.
- Enviar solo durante el turno/estado de disponibilidad definido.
- Registrar precisión, timestamp y origen.
- Validar rangos de latitud/longitud.
- Mostrar ubicación como desactualizada si no llega información.
- PostGIS almacena y consulta ubicaciones.
- Definir retención y acceso a historial por privacidad.

## PENDIENTE

Definir política cuando la app está en segundo plano, permisos denegados, ahorro de batería, GPS inexacto y pérdida de red.
