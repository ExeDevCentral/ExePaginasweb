# Sistema visual ExePaginasWeb

El sistema propone superficies sobrias, tipografía geométrica, bordes definidos y detalles de luz localizados para las nuevas piezas visuales. El verde esmeralda identifica acciones y selección. El dorado señala promociones o foco. Los colores de error, advertencia y éxito conservan su significado.

## Fuente de verdad

Los valores compartidos viven en `src/styles/exe-design-tokens.css` y se importan desde `src/index.css`. La clase `.dark` adapta los tokens de superficie, texto y acentos. Los valores de la oferta mantienen una superficie oscura en ambos temas. Los estilos existentes de cada sección conservan su apariencia original. La adopción de estos tokens es opcional y explícita.

| Familia                                      | Uso                                       |
| -------------------------------------------- | ----------------------------------------- |
| `--exe-ink`, `--exe-muted`, `--exe-paper`    | Texto principal, texto secundario y fondo |
| `--exe-surface`, `--exe-surface-edge`        | Superficies y bordes                      |
| `--exe-accent`, `--exe-accent-soft`          | Selección y acentos                       |
| `--exe-gold`, `--exe-focus`                  | Promoción y foco visible                  |
| `--exe-action-*`                             | Superficie y geometría de acciones        |
| `--exe-offer-*`                              | Contraste del bloque promocional          |
| `--exe-line`, `--exe-radius`, `--exe-shadow` | Bordes, esquinas y elevación              |
| `--exe-duration`, `--exe-ease`               | Transiciones breves                       |

## Componentes y clases

- `HudButton` conserva sus variantes visuales originales, enlaces, tamaños y efectos. Su apariencia es independiente de estos tokens.
- `.exe-surface` ofrece una superficie opcional para contenido nuevo. Añadí el espaciado según la sección.
- `.exe-section-label` ofrece una etiqueta opcional para nuevas secciones.
- `.exe-rule` separa contenido con una línea de bajo contraste.
- `YearEndOffer` reúne el selector de pagos y el resumen de la promoción.

## Criterios de composición

1. Elegí una acción principal por zona. Reservá los acentos intensos para la selección y la información relevante.
2. Usá bordes de un píxel y luz localizada. Evitá sombras extensas y gradientes multicolor en controles.
3. Mantené texto legible en ambos temas. Comprobá contraste de al menos 4,5:1 para texto normal.
4. Usá números tabulares en importes y mantené visibles moneda, total y condiciones.
5. Respetá `prefers-reduced-motion`. Las interacciones deben funcionar con teclado y mostrar foco.
6. Revisá celular y escritorio antes de incorporar un patrón nuevo. Reutilizá los valores compartidos y documentá cualquier excepción.

Las demos pueden conservar colores propios de su contenido cuando sean necesarios para representar el producto.
