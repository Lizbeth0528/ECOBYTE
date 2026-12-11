# 12 — Plan de pruebas de integración

**Estado:** plan aprobado; las pruebas deben ejecutarse y documentarse, no se consideran superadas por estar definidas.

## Pruebas de contenedor

- Lectura y calibración del nivel.
- Error de medición objetivo del proyecto: máximo ±1 cm.
- Estados disponibles/casi lleno/lleno según umbrales definidos.
- Tapa, final de carrera, servo y pestillo.
- PIN válido, incorrecto, vencido, reutilizado y tercer intento.
- Evento de desbloqueo y cierre.
- HMAC correcto e incorrecto.
- Contador duplicado y timestamp fuera de política.
- Pérdida/recuperación Wi-Fi y MQTT.

## Pruebas del camión

- Lectura del sensor instalado en el compartimento trasero.
- Calibración del nivel/ocupación.
- Estado próximo al límite y lleno.
- Sensor desconectado/lectura inválida → `UNKNOWN`.
- Alerta visible en backend y app del conductor.
- HMAC correcto/incorrecto.
- Pérdida y recuperación de conexión.

## Pruebas software

- Login y autorización por roles.
- Endpoints REST y validación de datos.
- Persistencia y consultas de PostgreSQL/PostGIS.
- Recepción MQTT y deduplicación QoS 1.
- Panel React y aplicaciones Flutter.
- GPS del conductor y actualización objetivo cada 10 s durante turno.
- Registro de auditoría y manejo de errores.

## Criterios medibles conocidos

- Error máximo de medición de nivel: ±1 cm.
- Latencia máxima de alertas: 5 s.
- SUS objetivo mínimo: 68.
- Medir y documentar los resultados con evidencia y condiciones de prueba.

## Evidencia mínima por prueba

ID, fecha/hora, versión firmware/backend, configuración, procedimiento, resultado esperado, resultado observado, captura/log/foto, aprobado/reprobado y responsable.

No declarar una métrica cumplida sin medición repetible.
