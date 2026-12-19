# Geovisor de inclusión financiera - Estado de México

Mapa interactivo del Reto 150. Muestra, para los 125 municipios del Estado de México, los puntos de acceso a servicios financieros (sucursales, cajeros automáticos y corresponsales) por cada 10 mil personas adultas (15 años o más). Cierre a marzo 2026.

## Cómo abrirlo
Necesita internet para cargar la biblioteca del mapa (Leaflet). Es una sola página con los datos incluidos.

- **Página publicada (recomendado):** se ve completa, con el fondo de calles de OpenStreetMap.
- **Doble clic en `index.html`:** funciona, pero sin fondo de calles. OpenStreetMap rechaza (error 403) las páginas abiertas como archivo local porque no envían su origen, así que la página lo detecta y muestra un aviso. El mapa de municipios, los filtros, el buscador y la descarga funcionan igual.
- **Servidor local:** si necesitas ver el fondo sin publicar, ejecuta `python -m http.server 8000` dentro de esta carpeta y abre `http://localhost:8000`.

## Qué puede hacer
- Cambiar entre total, sucursales, cajeros automáticos y corresponsales.
- Pintar cada municipio en cinco tonos de guinda (más oscuro = menor cobertura), con leyenda.
- Tocar un municipio, buscarlo por nombre o elegirlo del ranking para ver sus cifras.
- Comparar el estado (11.00) con el nivel nacional (14.83).
- Ver el ranking de los 10 municipios con menor cobertura según el tipo elegido.
- Descargar la tabla de datos en CSV.

## Contenido de la carpeta
- `index.html`: el geovisor (listo para publicar).
- `fuente/`: código para regenerarlo y probarlo.
  - `prep.js`: simplifica los límites del INEGI y les une los indicadores (`Datos/Resultados/edomex_indicadores.csv`).
  - `index.template.html`: plantilla de la página.
  - `build.js`: junta plantilla y datos en `index.html`.
  - `test.js`: 32 pruebas automáticas (mapa, leyenda, ranking, búsqueda, tipos, CSV, totales y apertura como archivo local).
  - `municipios.geojson`: límites simplificados con indicadores (365 KB; el original pesa 4.8 MB).

## Regenerarlo y probarlo
Requiere Node.js 18 o superior. Desde la carpeta `Geovisor/fuente`:

```
npm install
npm run todo
```

## Publicarlo en Vercel
Importa el repositorio en Vercel y, en "Root Directory", elige `Geovisor`. No necesita comandos de construcción.

## Fuentes y atribución
- CNBV, Bases de datos de inclusión financiera, 1T 2026.
- INEGI, Marco Geoestadístico, diciembre de 2025 (límites municipales simplificados para la web).
- Fondo de mapa: © OpenStreetMap (licencia ODbL).
- Biblioteca de mapas: Leaflet 1.9.4 (licencia BSD-2).
- Proyecto académico; no representa una postura oficial de la CNBV, del INEGI ni de OpenStreetMap.

## Limitaciones conocidas
- Contar puntos de acceso no mide distancia ni acceso real; se muestra por tipo además del total.
- Los municipios del mapa no se pueden recorrer con el teclado; para eso están el buscador y el ranking.
- El nivel nacional (14.83) y el lugar del estado (2.º de 32) son valores fijos tomados de la línea base del cuaderno (celda 8).
- Los límites están simplificados: sirven para el mapa a escala estatal, no para mediciones.
