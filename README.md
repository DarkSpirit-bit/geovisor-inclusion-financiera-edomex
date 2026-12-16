# Geovisor de inclusión financiera - Estado de México

Proyecto del Reto 150 (Línea 15. Economía, emprendimiento y comercio · FinTech + Analítica).

**Autor:** Bryan Alejandro Mancera Varona

## Problema
Existe desigualdad de acceso a servicios financieros. En algunos municipios hay pocos puntos de acceso (sucursales, cajeros automáticos y corresponsales), y eso limita la inclusión financiera de sus habitantes.

## Pregunta
¿Qué municipios del Estado de México tienen menos puntos de acceso a servicios financieros (sucursales, cajeros automáticos y corresponsales) por cada 10 mil personas adultas (15 años o más) y en cuáles falta cada tipo de servicio?

## Alcance
- **Zona:** Estado de México (125 municipios).
- **Periodo de los datos:** cierre a marzo 2026 (1er trimestre de 2026).
- **Indicador:** puntos de acceso por cada 10 mil personas adultas, por tipo y en total.
- **Producto:** geovisor (mapa por municipio con filtros por tipo de servicio).
- **Fuera de alcance:** otros estados, tenencia de productos financieros (cuentas y créditos) y análisis a nivel localidad.

## Fuentes de datos

| Conjunto de datos | Institución | Periodo | Archivo |
|---|---|---|---|
| Base de Datos de Inclusión Financiera (hoja "BD Infraestructura Mun") | CNBV | Cierre a marzo 2026 | `Datos/Originales/Base_de_Datos_de_Inclusion_Financiera_202603.xlsx` |
| Áreas Geoestadísticas Municipales, Estado de México (Marco Geoestadístico) | INEGI | Diciembre de 2025 | `Datos/Originales/mgem_15.json` |
| Documento de apoyo: Reporte Trimestral de Inclusión Financiera, datos al 1T 2026 | CNBV | septiembre 2026 | `Datos/Originales/ReporteTrimestralBDIF_202603.pdf` |

Enlaces de consulta:
- CNBV: https://www.gob.mx/cnbv/acciones-y-programas/bases-de-datos-de-inclusion-financiera
- INEGI: https://www.inegi.org.mx/temas/mg/

Fecha de consulta de ambos: 13/12/2026.

Huellas SHA-256 de los archivos originales:
- Excel de la CNBV: `5a0b80e14aae8c3d92d3c35bf206ee67b978bbcd7aed96764080bda6572b19ce`
- GeoJSON del INEGI: `06a6a751d37633af87490b316f149582c94a89b17584a03d9a09345351c8ed42`

## Verificación de los datos
La suma de los 2,479 municipios de la base coincide con los totales nacionales del Reporte Trimestral de la CNBV (17,612 sucursales, 69,810 cajeros automáticos, 65,316 corresponsales y 1,415,931 terminales punto de venta). Las 125 claves y nombres de los municipios del Estado de México coinciden entre la base de la CNBV y el mapa del INEGI.

## Estructura del repositorio
- `Datos/Originales/`: archivos descargados, sin modificar.
- `Datos/Limpios/`: tabla limpia (`edomex_inclusion_limpio.csv`) y bitácora de la limpieza.
- `Datos/Resultados/`: indicadores por municipio, resumen de la línea base y bitácora de los pasos 3 y 4.
- `Codigo/`: cuaderno de limpieza e indicadores (`limpieza_reto150.ipynb`).
- `docs/`: documentación y fichas de trazabilidad (se agregará).
- `README.md`: este archivo.

## Estado del proyecto
- [x] Paso 1: alcance y repositorio
- [x] Paso 2: datos y fichas de trazabilidad
- [x] Paso 3: limpieza
- [x] Paso 4: indicadores y línea base
- [ ] Paso 5: problema y método
- [ ] Paso 6: diseño
- [ ] Paso 7: construcción del geovisor
- [ ] Paso 8: pruebas
- [ ] Paso 9: publicación y documentación
- [ ] Paso 10: defensa

## Licencia
El código se publica con licencia MIT (ver `LICENSE`). Los datos pertenecen a la CNBV y al INEGI y deben citarse a esas instituciones.
