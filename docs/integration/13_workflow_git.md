# Flujo Git y trabajo paralelo

## Ramas

- `main`: versiones estables/entregables.
- `develop`: integración de trabajo aprobado.
- `feature/backend-*`, `feature/web-*`, `feature/mobile-*`: Equipo A.
- `feature/firmware-container-*`, `feature/firmware-truck-*`, `feature/hardware-*`: Equipo B.
- `docs/*`: contratos y documentación.

## Reglas

1. No trabajar directamente en `main`.
2. Cada tarea en una rama propia creada desde `develop`.
3. Commits pequeños y descriptivos.
4. Pull Request hacia `develop`.
5. No fusionar cambios que rompan contratos.
6. Si se cambia un contrato, actualizar documentación, ejemplos, simuladores y pruebas en el mismo PR.
7. Nunca subir `.env`, claves HMAC, tokens, PIN reales ni credenciales.
8. Mantener `.env.example` con nombres de variables y valores ficticios.
9. Resolver conflictos y ejecutar pruebas antes de aprobar el PR.

## Convención de commits

- `docs: ...`
- `feat(backend): ...`
- `feat(firmware-container): ...`
- `feat(firmware-truck): ...`
- `feat(web): ...`
- `feat(mobile): ...`
- `test: ...`
- `fix: ...`

## Criterio para declarar un módulo listo

- Puede ejecutarse de forma independiente siguiendo su README.
- Tiene pruebas unitarias o de componente.
- Usa datos simulados cuando depende de otro equipo.
- Cumple el contrato compartido.
- Documenta variables de entorno y limitaciones.
- No contiene secretos.
