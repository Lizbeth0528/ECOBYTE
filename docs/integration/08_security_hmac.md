# 08 — Seguridad HMAC-SHA256

**Estado:** aprobado conceptualmente para ambos ESP32.

## Alcance

- HMAC-SHA256 autentica el origen del mensaje y detecta modificaciones.
- HMAC no cifra el contenido.
- TLS protege el transporte MQTT.
- JWT protege sesiones y autorización de usuarios en API.
- PIN temporal autoriza el acceso físico al contenedor; no es un sustituto de HMAC.

## Identidades

- `ECO-ESP32-001`: clave secreta individual.
- `ECO-ESP32-002`: clave secreta individual.
- Nunca compartir claves entre dispositivos.
- Nunca subir secretos a GitHub ni incluirlos en JSON.

## Verificación del backend

1. Identificar el dispositivo por `device_id`.
2. Recuperar su clave del almacén seguro.
3. reconstruir exactamente el contenido canónico acordado.
4. calcular HMAC-SHA256.
5. comparar firmas en tiempo constante.
6. validar contador/timestamp y política anti-replay.
7. aceptar o rechazar; registrar resultado sin registrar el secreto.

## Anti-replay

- Contador incremental persistente por dispositivo.
- Timestamp UTC.
- Rechazar duplicados y mensajes fuera de política.
- La tolerancia temporal exacta y recuperación tras reinicio deben acordarse y probarse.
- QoS 1 puede duplicar publicaciones; la idempotencia debe distinguir reenvío legítimo del replay no permitido.

## BLOQUEANTE

Acordar canonicalización y vectores de prueba idénticos en C++ (ESP32) y Python. No comenzar la integración HMAC hasta que ambos equipos validen al menos un vector fijo de entrada/salida. La clave de prueba será solo de laboratorio y nunca una clave real.
