# NovelBlocks · Plantillas de interfaz (pendiente de implementar)

Banco de plantillas para que los usuarios de NovelBlocks puedan aplicar a su
novela menús y pantallas ya diseñados. **Todavía no las carga la app**: aquí se
van guardando las ideas, listas para cuando se implemente.

## Estructura

```
templates/
  index.json                 catálogo: una entrada por plantilla
  <id>/template.json         la plantilla (formato abajo)
  <id>/*.rpy.tmpl            código Ren'Py con {{marcadores}} (si lo necesita)
  _reference/<origen>/       diseños originales de donde salió cada plantilla
```

## Formato de `template.json`

| Clave | Qué es |
|---|---|
| `id` | igual que la carpeta |
| `kind` | `main_menu`, `game_menu`, `pause`, `save_load`, `transition`, `overlay`, `fonts` |
| `name`, `description` | `{ "es": …, "en": … }` |
| `inspiration` | estilo de referencia (solo para documentar; nunca copiar recursos ajenos) |
| `palette` | colores con nombre; el resto de la plantilla los cita como `$nombre` |
| `fonts` | familias con licencia y dónde descargarlas (todas libres, OFL) |
| `params` | lo que el usuario podrá ajustar al aplicarla: tipo, valor por defecto, límites |
| `mainMenuConfig` | (solo `main_menu`) mismo formato que `defaultConfig()` de `src/main-menu-renderer.js`, para aplicarlo directamente |
| `extensions` | lo que el editor aún no sabe hacer; cada clave explica cómo se pinta |
| `renpy` | archivos `.rpy.tmpl` que genera y en qué ruta del juego |
| `motion` | animaciones: duración y curva |
| `reference` | de qué diseño viene |

Notas para cuando se implemente:
- Las plantillas `kind: "theme"` solo traen `palette`, `fonts`, `shapes` y `motion`; las demás lo enlazan con `"theme": "<id>"` y citan sus valores como `$nombre` o `theme.<ruta>`.
- En `mainMenuConfig.buttons.items` cada botón trae solo lo que cambia: hay que fundirlo con `defaultButtonItem(id)` antes de usarlo (`mergeConfig` sustituye las listas enteras).
- Las medidas en px están a 1920×1080 salvo que la plantilla diga otra cosa: escalar a la resolución del proyecto.
- Los `.rpy.tmpl` usan `{{marcador}}` y bloques `{{#opción}} … {{/opción}}`.

Reglas al guardar una idea nueva:
- Genérica: nada del juego de origen en textos o rutas; los textos por defecto, en `params`.
- Colores siempre de `palette`, para que se pueda cambiar el tema entero.
- Fuentes solo con licencia libre para juegos comerciales.
- Añadirla a `index.json`.
