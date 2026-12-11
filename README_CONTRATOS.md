# ECOBYTE — Paquete de contratos de integración

**Versión:** 0.1.0 · **Estado:** borrador operativo basado en decisiones aprobadas  
**Propósito:** permitir que Equipo A (software) y Equipo B (hardware/IoT) desarrollen en paralelo y se integren mediante interfaces acordadas.

## Fuente y precedencia

1. El PDF oficial `Proyecto_Feria_Telemática_2026_PAO_ 5-signed.pdf` es la referencia documental del proyecto.
2. Las decisiones explícitamente aprobadas en las conversaciones de ECOBYTE complementan y concretan el diseño.
3. Si una decisión aprobada cambia el alcance descrito en el PDF, debe registrarse en `docs/integration/decision_log.md` y validarse en el equipo. No se debe presentar como requisito textual del PDF.
4. Las propuestas marcadas **PENDIENTE** no son requisitos ni deben implementarse como definitivas hasta su aprobación.

## Alcance operativo acordado en las decisiones

- Un contenedor instrumentado: `ECO-CNT-001`.
- Un ESP32 para el contenedor: `ECO-ESP32-001`.
- Un camión monitoreado: `ECO-CAM-001`.
- Un sensor de ocupación del compartimento trasero del camión: `ECO-SENSOR-CAM-001`.
- Un segundo ESP32 para el nodo del camión: `ECO-ESP32-002`.
- El PIN temporal se usa únicamente para desbloquear físicamente el contenedor.
- HMAC-SHA256 autentica e integra los mensajes de ambos ESP32; no cifra.
- JWT se utiliza para autenticación/autorización de las aplicaciones.
- MQTT sobre TLS para IoT; HTTPS para aplicaciones.
- GPS desde el teléfono del conductor, actualización propuesta/aprobada cada 10 segundos durante el turno.
- Backend Python/FastAPI; broker Mosquitto; PostgreSQL/PostGIS; web React; aplicaciones Flutter.

**Nota de alcance:** el PDF debe seguir siendo la referencia institucional. La configuración de un contenedor y un nodo adicional en el camión es la decisión de prototipo aprobada durante el diseño. Antes de la entrega académica, verificar que esta delimitación coincida con el alcance que los tutores aceptan.

## Estructura del paquete

- `docs/integration/`: contratos compartidos.
- `docs/software/`: guía de desarrollo del Equipo A.
- `docs/hardware/`: guía de desarrollo del Equipo B.
- `docs/testing/`: pruebas y criterios de integración.
- `docs/decisions/`: registro de decisiones y pendientes.

## Regla de trabajo

Los equipos pueden crear implementaciones internas distintas, pero no cambiar unilateralmente:
- IDs de dispositivos y activos.
- Nombres y tipos de campos JSON.
- Tópicos MQTT.
- Semántica de estados y eventos.
- Reglas de autenticación, PIN y autorización.
- Endpoints compartidos y estructura de datos.

Todo cambio debe proponerse mediante un Pull Request que actualice primero el contrato y obtenga aprobación de ambos equipos.

## Cómo utilizarlo

1. Copiar las carpetas de este paquete dentro del repositorio `ECOBYTE`.
2. Crear una rama `docs/integration-contracts`.
3. Revisar los documentos marcados PENDIENTE con ambos equipos.
4. Aprobar y fusionar los contratos en `develop`.
5. Cada equipo desarrolla en su propia rama usando simuladores/mocks.
6. Integrar hardware real solo cuando ambas partes superen sus pruebas aisladas.
