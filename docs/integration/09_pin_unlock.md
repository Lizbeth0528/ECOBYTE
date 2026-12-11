# 09 — Contrato de desbloqueo por PIN temporal

**Estado:** parámetros aprobados; protocolo técnico de autorización pendiente.

## Reglas aprobadas

- PIN numérico aleatorio de 6 dígitos.
- Vigencia de 5 minutos.
- Un solo uso.
- Máximo de 3 intentos incorrectos antes de bloqueo temporal.
- Asociado a conductor + contenedor + operación de recolección.
- Solo desbloquea `ECO-CNT-001`.
- El conductor recibe el PIN en su aplicación.
- El conductor lo introduce en el teclado físico.
- La validación se realiza en el ESP32 del contenedor según autorización segura distribuida por la plataforma.

## Flujo funcional

1. Conductor autenticado consulta tarea asignada.
2. Solicita autorización para el contenedor de esa tarea.
3. Backend verifica rol, asignación, estado y elegibilidad.
4. Backend genera PIN criptográficamente aleatorio, registra hash/verificador, vencimiento y operación.
5. La app muestra el PIN solo al conductor autorizado.
6. El mecanismo de autorización llega al ESP32 por MQTT protegido.
7. El conductor introduce el PIN.
8. ESP32 valida PIN, destino, expiración y uso; acciona cerradura si es correcto.
9. ESP32 reporta resultado; backend marca PIN usado y registra auditoría.

## Seguridad

- No almacenar PIN en texto claro en base de datos ni logs.
- Limitar intentos localmente en ESP32; persistir contador/ventana de bloqueo cuando sea viable.
- El PIN no debe ser reutilizable ni transferible a otro contenedor/tarea.
- No desbloquear si la autorización está caducada, no coincide con el contenedor o no puede verificarse.
- No publicar comandos de desbloqueo retenidos (`retain=false`).

## PENDIENTE BLOQUEANTE

Diseñar el intercambio que permite al ESP32 validar localmente un PIN sin recibir secretos maestros. Acordar derivación/verificador, firma del paquete de autorización, almacenamiento temporal, reloj/expiración, sincronización y revocación. Probarlo antes de conectar el servo. Los seis dígitos tienen entropía limitada: aplicar rate limiting y bloqueo de intentos.
