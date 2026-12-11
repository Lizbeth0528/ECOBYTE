# Guía de desarrollo — Equipo B (Hardware e IoT)

## Nodo 1 — Contenedor

ID: `ECO-ESP32-001` · Activo: `ECO-CNT-001`.

Responsabilidades acordadas: lectura de nivel, estado de tapa, señalización, accionamiento del bloqueo y teclado PIN. Los componentes exactos deben corresponder al documento oficial y al inventario aprobado.

## Nodo 2 — Camión

ID: `ECO-ESP32-002` · Activo: `ECO-CAM-001` · Sensor: `ECO-SENSOR-CAM-001`.

Responsabilidad: medir la ocupación de la parte trasera donde se depositan residuos y reportar capacidad próxima al límite/lleno. No incorpora PIN ni cerradura.

## Desarrollo independiente

- Programar y probar sensores localmente antes de MQTT.
- Publicar primero en un broker de laboratorio.
- Usar IDs y tópicos exactos de los contratos.
- Implementar sobre JSON versionado.
- Implementar contador persistente y timestamp.
- Implementar HMAC solo después de acordar canonicalización y vectores de prueba.
- Crear modo de simulación/diagnóstico sin accionar actuadores peligrosamente.
- Documentar cableado, alimentación, calibración y versiones de firmware.

## Entregables

- Código Arduino IDE.
- Diagrama de conexiones y lista de pines.
- Inventario de componentes.
- Procedimiento de calibración.
- Evidencia de pruebas de sensores/actuadores.
- Logs de publicación MQTT.
- Vector de prueba HMAC superado.
- Procedimiento de recuperación/reinicio.
