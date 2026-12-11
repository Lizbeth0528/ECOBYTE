# Guía de desarrollo — Equipo A (Software)

## Orden recomendado

1. Crear entorno backend y configuración por variables `.env`.
2. Crear modelos/migraciones PostgreSQL/PostGIS.
3. Implementar autenticación JWT y roles.
4. Implementar repositorios/servicios y API REST.
5. Implementar consumidor MQTT con mensajes simulados.
6. Implementar validación de esquema, HMAC y anti-replay usando vectores acordados.
7. Implementar flujo PIN con un simulador de dispositivo antes del ESP32 real.
8. Implementar interfaz React.
9. Implementar apps Flutter conductor y ciudadana.
10. Implementar mapa/GPS con ubicación simulada y luego teléfono real.
11. Preparar pruebas automatizadas y entorno de integración.

## Desarrollo sin hardware

- Crear un simulador Python que publique mensajes de ejemplo en Mosquitto.
- Crear mensajes válidos e inválidos para pruebas.
- Simular estados del contenedor y del camión.
- Simular confirmación de comando de desbloqueo; nunca accionar un servo real desde el simulador.
- Mantener datos de prueba claramente marcados como `SIMULATED`.

## Entregables

- Código fuente y pruebas.
- `.env.example` sin secretos.
- OpenAPI actualizado.
- Migraciones de base de datos.
- Instrucciones reproducibles para levantar servicios.
- Ejemplos JSON alineados con contratos.
