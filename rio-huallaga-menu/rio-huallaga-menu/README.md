# Carta digital · Hotel Río Huallaga | versión 1.2

Proyecto estático en HTML, CSS, JavaScript y JSON. Sin npm, backend propio ni dependencias externas.

## Abrir en VS Code

1. Descomprime el ZIP, abre `rio-huallaga-menu` en VS Code y abre `index.html` con Live Server. También puedes ejecutar `python -m http.server 8000` desde la carpeta y entrar en http://localhost:8000.
2. Evita abrir el HTML con doble clic: el navegador puede bloquear el JSON local.
3. Conserva una copia de tu versión anterior antes de reemplazar los archivos.

## Cambios
- 65 entradas originales conservadas (nombres, precios, traducciones, descripciones, variantes) + 17 bebidas provisionales = 82 opciones en 15 categorías. El desplegable muestra Toda la carta por defecto y diez grupos, con Bebidas al final. Se agrupan Carnes/Cerdo, Piqueos/Pastas y Ensaladas/Entradas; los 15 grupos de datos y los identificadores permanecen intactos.
- Descarga del PDF de 10 páginas aportado por el usuario (`documents/carta-original.pdf`), idéntico al archivo recibido. El visor de imágenes se ha eliminado de la interfaz; se mantiene el botón de descarga del PDF completo.
- Seis platos destacados con imágenes referenciales del ZIP recibido, optimizadas a WebP; no son fotografías verificadas del restaurante. Confirmar permiso de uso antes de publicar. La portada se ha adaptado a fondo ilustrado sin texto y el logo suministrado se ha adaptado con IA a una versión monocromática crema, con la palabra RESTAURANT y fondo transparente. Ambos recursos están en images/ y optimizados a WebP. No son fotografías del hotel.
- Barra de pedido fija, selector desplegable sticky, controles de cantidades, carrito persistente, checkout traducido ES/EN.
- Modalidades restaurante (sin mesa), habitación y delivery. Nombre obligatorio; notas y referencia opcionales; habitación o dirección obligatorias según modalidad. WhatsApp: 51965801755.
- Se abre WhatsApp con el mensaje prearmado en español, no se envía automáticamente. El pedido se conserva hasta que el cliente lo vacíe o inicie otro; no se detecta el envío real.
- No se añaden reservas, analítica ni horarios no confirmados.

## Precios provisionales de bebidas (S/)

| Bebida | Presentación | Precio |
|---|---|---:|
| Cocona, maracuyá, aguajina, camu camu | Jarra | 18 |
| Cocona, maracuyá, aguajina, camu camu | Media jarra | 10 |
| Cristal, Pilsen | 620 ml | 12 |
| Cristal, Pilsen | 270 ml | 7 |
| Cusqueña | 620 ml | 14 |
| Cusqueña | 270 ml | 8 |
| Cusqueña Cero | Por confirmar | 8 |
| Gaseosa | Marca y tamaño por confirmar | 5 |
| Electrolyte | Tamaño por confirmar | 7 |

Los precios son propuestas temporales, no tarifas oficiales ni cotizaciones de mercado. Verificar tamaños y marcas con el restaurante. Se identifican con `"priceReferential": true` en `data/menu.json` y aparecen marcados en la carta, carrito y mensaje. Cuando se confirme una tarifa, cambiar el valor de `price` y quitar o poner en false `priceReferential` para esa entrada. Mantener identificadores estables para no perder carritos.

## Actualizar GitHub y Render

Desde la carpeta de trabajo **menu** donde ya existe .git, reemplaza el contenido de la subcarpeta `rio-huallaga-menu` por el de esta versión (sin modificar la carpeta .git). Revisa los cambios con Live Server y ejecuta:

```bash
git status
git add .
git commit -m "Carta digital 1.2: portada, logo y categorías"
git push
```

Render Static Site: conserva rama main, Root Directory rio-huallaga-menu y Publish Directory . si así configuraste el despliegue. No hay que inicializar Git nuevamente.

## Pruebas

Desde la carpeta del proyecto:
- `python tests/check_menu.py`
- `node tests/check_logic.cjs`

Se verificó la igualdad de las 65 entradas antiguas (sin contar los nuevos campos de presentación) contra el ZIP recibido y la igualdad byte a byte del PDF. El DOM simulado comprueba carga de datos, búsquedas, selección, traducciones, variantes, sumas, persistencia, los tres tipos de servicio, generación del enlace de WhatsApp sin enviar ningún mensaje, reinicio y enlace al PDF. El navegador local no pudo iniciarse en el entorno; prueba en Live Server a 360 y 1440 px, realiza una descarga real y verifica WhatsApp en tu móvil antes de desplegar.

## Notas históricas de transcripción

Los 65 datos anteriores se preservan. En la primera versión se revisaron nueve imágenes, dos eran idénticas. El inglés fue adaptado. En César especial, atún se recuperó de la línea inglesa. Confirma con cocina descripción del chaufa regional, guarniciones, opciones de salsa y alérgenos. Esta versión no vuelve a transcribir el PDF: se incluye para descarga.
