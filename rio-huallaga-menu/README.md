# Carta digital · Hotel Río Huallaga

Proyecto estático en HTML, CSS, JavaScript y JSON. No requiere npm, servidor de producción propio ni dependencias externas. 65 entradas de la carta repartidas en 12 categorías; las variantes de una misma línea no cuentan como entradas adicionales.

## Abrir en VS Code

1. Descomprime el ZIP y abre la carpeta `rio-huallaga-menu`.
2. Abre `index.html` con la extensión Live Server (o ejecuta `python -m http.server 8000` desde la carpeta y entra en http://localhost:8000).
3. No abras el HTML con doble clic: los navegadores suelen bloquear la lectura local del JSON por fetch.

## Archivos

- `index.html`: estructura y diálogos.
- `css/styles.css`: paleta, tipografía, diseño adaptable.
- `js/app.js`: idiomas, búsqueda bilingüe sin distinguir tildes, categorías, orden de precios, variantes, selección, total y copia.
- `data/menu.json`: todos los platos y precios, campos bilingües y referencias a las fotos originales.
- `images/carta/`: ocho páginas originales, sin fotos de terceros ni generadas. La portada usa un encuadre CSS de la foto impresa en la carta.
- `tests/check_menu.py`: comprobación de integridad del catálogo.

## Actualizar precios

En `data/menu.json`, localiza el plato y modifica `price` (número en soles, no texto). Edita ambos idiomas en `name` y `description`. Cada plato debe tener un identificador único y estable; las variantes llevan texto en ambos idiomas. Para añadir un plato, copia un objeto y cambia su identificador. Revisa JSON y recarga la web.

## Publicar en GitHub Pages

Crea un repositorio nuevo, por ejemplo `rio-huallaga-menu`. Desde la carpeta descomprimida:

```bash
git init
git add .
git commit -m "Carta digital inicial"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/rio-huallaga-menu.git
git push -u origin main
```

En GitHub, en Settings > Pages, usa la publicación desde una rama, elige `main` y la raíz. Visita la URL que GitHub indique cuando termine la publicación. Genera el QR con esa URL definitiva y pruébalo desde un celular antes de imprimirlo. Todos los vínculos internos son relativos y funcionan en un repositorio de proyecto.

## Alcance y notas de verificación

Se revisaron físicamente las 9 imágenes proporcionadas; dos archivos eran idénticos byte por byte. Se conservaron ocho páginas. Los 65 precios se comprobaron visualmente.

| Categoría | Entradas |
|---|---:|
| Platos regionales | 9 |
| Pescados y mariscos | 10 |
| Carnes | 4 |
| Cerdo | 2 |
| Pollo | 8 |
| Arroces | 5 |
| Piqueos | 2 |
| Pastas | 5 |
| Ensaladas | 3 |
| Entradas | 3 |
| Comidas saludables | 3 |
| Guarniciones | 11 |
| Total | 65 |

Normalicé tildes y algunos nombres para facilitar lectura y búsqueda. El inglés fue revisado y adaptado, no transcrito literalmente. En César especial, el ingrediente atún se recuperó de la línea inglesa porque el español está parcialmente borrado. La descripción inglesa de chaufa regional parece copiada del mixto regional: no se publicó como receta; confirma con cocina. El nombre de ceviche de doncella o paiche y su precio se leen, pero la anotación debajo está borrada y se omitió. Las descripciones no son listas exhaustivas de ingredientes ni de alérgenos; consulta a cocina antes de publicarlo. Confirma las opciones de salsa y guarnición con el personal. No se añadieron bebidas, postres ni artículos que no figuran en las imágenes.

La selección se conserva en el navegador y se puede copiar en español para el personal. No es un sistema de pedidos ni pagos; no se conecta a WhatsApp ni recepción. No se ha publicado en GitHub ni se ha creado un QR; falta definir la URL. El monograma RH es tipográfico, no el logo oficial.

## Pruebas

Desde la raíz del proyecto: `python tests/check_menu.py` y `node tests/check_logic.cjs`. Ambas pruebas pasan. Se verificó la lógica JavaScript con un DOM simulado; la comprobación visual real en navegador no pudo ejecutarse en este entorno. Antes de publicar, revisa la apariencia en Live Server en anchos de 390 px y 1440 px, la copia al portapapeles y la navegación en un celular real.
