# Star Wars: Legion digital
Digitalización offline de Star Wars: Legion (mod TTS 2361950023, reglas 2026, Tours of Duty).
Juego en `index.html` + `js/`; datos en `data/`; `img/`, `models3d/` y `pack/` son recursos del mod.

## Modo sin conexión
- `sw.js`: instalación atómica (si falla la descarga se conserva la versión anterior) y caché persistente `legion-data` para `pack/*.wasm` (no se borra al actualizar).
- `offline.js`: descarga y **verifica** todos los archivos; muestra «✔ Instalación completa» la primera vez (o al instalar la app) y avisos si faltan archivos.
