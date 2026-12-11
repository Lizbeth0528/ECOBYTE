# 05 — Flujos MQTT y estados de conexión

## Telemetría

1. ESP32 lee sensor.
2. Firmware valida lectura y calcula estado.
3. Construye el sobre JSON.
4. Incrementa y persiste contador.
5. Calcula HMAC con clave individual.
6. Publica en tópico correspondiente con QoS 1.
7. Backend valida esquema, identidad, timestamp, contador y firma.
8. Backend persiste y actualiza el estado operativo.

## Eventos

Los eventos importantes deben encolarse localmente si no hay conexión y publicarse al recuperar MQTT. No se deben perder silenciosamente eventos de desbloqueo, errores de sensor o transición a lleno.

## Comandos de contenedor

1. Aplicación solicita operación a API.
2. Backend verifica identidad, rol, tarea y vigencia.
3. Backend emite autorización limitada al contenedor y operación.
4. Backend publica por tópico de comandos.
5. ESP32 verifica autenticidad, destino, caducidad y uso.
6. ESP32 ejecuta desbloqueo solo si la autorización es válida.
7. ESP32 informa resultado por tópico de eventos/confirmación acordado.

**PENDIENTE:** definir el formato de comando, acuse de recibo, identificador único, expiración, sincronización horaria y comportamiento ante desconexión. La autorización debe poder validarse localmente si se mantiene ese requisito; el diseño criptográfico concreto debe aprobarse antes de implementar.

## Reconexión

- Backoff exponencial con límite y variación aleatoria (valores concretos a probar).
- Re-suscribir tópicos tras reconectar.
- No tratar una conexión TCP/Wi-Fi como prueba de que MQTT está operativo.
- Backend debe marcar datos como antiguos si no llegan actualizaciones dentro del umbral configurado.
- Nunca mostrar capacidad del camión como disponible si la última medición es inválida/vencida.
