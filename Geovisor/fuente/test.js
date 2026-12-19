const fs = require('fs'); const { JSDOM } = require('jsdom');
let html = fs.readFileSync('../index.html', 'utf8');
const leaflet = fs.readFileSync('node_modules/leaflet/dist/leaflet.js', 'utf8');
html = html.replace(/<script src="https:\/\/unpkg[^>]*><\/script>/, () => '<script>' + leaflet + '</script>').replace(/<link rel="stylesheet" href="https:\/\/unpkg[^>]*>/, '');
let ok = 0, fallos = 0;
const t = (nombre, cond, extra) => { if (cond) { ok++; console.log('  OK   ', nombre); } else { fallos++; console.log('  FALLA', nombre, extra || ''); } };
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, beforeParse(w) {
  Object.defineProperty(w.HTMLElement.prototype, 'clientWidth', { get() { return 900; } });
  Object.defineProperty(w.HTMLElement.prototype, 'clientHeight', { get() { return 600; } });
  w.HTMLElement.prototype.getBoundingClientRect = function () { return { left: 0, top: 0, width: 900, height: 600, right: 900, bottom: 600 }; };
  w.errores = []; w.addEventListener('error', (e) => w.errores.push(e.message));
}});
const w = dom.window, d = w.document, g = w.geovisor;
setTimeout(() => {
  console.log('Pruebas del geovisor');
  t('Sin errores de JavaScript al cargar', w.errores.length === 0, w.errores.join('|'));
  t('Existe la API de prueba window.geovisor', !!g);
  t('125 municipios dibujados en el mapa', d.querySelectorAll('path.leaflet-interactive').length === 125, d.querySelectorAll('path.leaflet-interactive').length);
  t('Datos: 125 municipios y 15,300 puntos en total', g.datos.features.length === 125 && g.datos.features.reduce((s, f) => s + f.properties.puntos_total, 0) === 15300);
  t('Comparación: estado 11.00 y nacional 14.83', d.getElementById('val-estado').textContent === '11.00' && d.getElementById('val-nacional').textContent === '14.83', d.getElementById('val-estado').textContent);
  t('Texto de comparación: 26% menos y 2.º lugar', /26% menos/.test(d.getElementById('texto-comparacion').textContent) && /2\.º lugar/.test(d.getElementById('texto-comparacion').textContent), d.getElementById('texto-comparacion').textContent);
  t('Leyenda total: menor 3.2 y mayor 27.0', /Menor \(3\.2\)/.test(d.getElementById('leyenda').textContent) && /Mayor \(27\.0\)/.test(d.getElementById('leyenda').textContent), d.getElementById('leyenda').textContent);
  const li = d.querySelectorAll('#ranking li');
  t('Ranking de 10 municipios, empieza en Atenco · 3.2', li.length === 10 && /Atenco · 3\.2/.test(li[0].textContent) && /Villa de Allende · 4\.9/.test(li[9].textContent), li[0] && li[0].textContent);
  t('4 botones de tipo, "Total" activo', d.querySelectorAll('#tipos .chip').length === 4 && d.querySelector('#tipos .chip[aria-pressed="true"]').textContent === 'Total');
  t('Mensaje inicial de la tarjeta de selección', /Elige un municipio/.test(d.getElementById('seleccion-cuerpo').textContent));
  // selección
  g.seleccionar(15014, false);   // Atenco
  const at = g.datos.features.filter(f => f.properties.municipio === 'Atenco')[0].properties;
  g.seleccionar(at.cve_mun, true);
  t('Seleccionar Atenco: título y cifras (2, 7, 12, 3.2, lugar 1)', /Atenco/.test(d.getElementById('seleccion-titulo').textContent) && /lugar 1 de 125/.test(d.getElementById('seleccion-cuerpo').textContent) && /<strong>2<\/strong>Sucursales/.test(d.getElementById('seleccion-cuerpo').innerHTML) && /<strong>7<\/strong>Cajeros/.test(d.getElementById('seleccion-cuerpo').innerHTML) && /<strong>12<\/strong>Corresponsales/.test(d.getElementById('seleccion-cuerpo').innerHTML) && /<strong>3\.2<\/strong>Indicador/.test(d.getElementById('seleccion-cuerpo').innerHTML), d.getElementById('seleccion-cuerpo').innerHTML);
  t('Solo un municipio con borde dorado', [...d.querySelectorAll('path.leaflet-interactive')].filter(p => (p.getAttribute('stroke') || '').toLowerCase() === '#f2b705').length === 1);
  // cambio de tipo
  g.cambiarTipo('sucursales');
  t('Tipo sucursales: botón activo, leyenda y ranking cambian', d.querySelector('#tipos .chip[aria-pressed="true"]').textContent === 'Sucursales' && /Menor \(0\.0\)/.test(d.getElementById('leyenda').textContent) && /sucursales/.test(d.getElementById('ranking-titulo').textContent), d.getElementById('leyenda').textContent);
  const suc0 = [...d.querySelectorAll('#ranking li')].slice(0, 4).map(x => x.textContent);
  t('Ranking de sucursales: los 4 sin sucursal van primero', suc0.every(x => /· 0\.0/.test(x)) && suc0.some(x => /Ayapango/.test(x)) && suc0.some(x => /Tonanitla/.test(x)), suc0.join(' | '));
  g.cambiarTipo('corresponsales');
  const c0 = [...d.querySelectorAll('#ranking li')].slice(0, 3).map(x => x.textContent).join(' | ');
  t('Ranking de corresponsales: Ecatzingo, Otzoloapan y San Simón de Guerrero con 0', /Ecatzingo · 0\.0/.test(c0) && /Otzoloapan · 0\.0/.test(c0) && /San Simón de Guerrero · 0\.0/.test(c0), c0);
  t('Tipo inexistente se rechaza', g.cambiarTipo('xyz') === false);
  g.cambiarTipo('total');
  t('Volver a total restaura la leyenda 3.2 a 27.0', /Menor \(3\.2\)/.test(d.getElementById('leyenda').textContent) && /Mayor \(27\.0\)/.test(d.getElementById('leyenda').textContent));
  // 5 colores y orden de claridad: más oscuro = menor
  const rgb = (h) => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
  const lum = (h) => { const [r, gg, b] = rgb(h); return 0.2126 * r + 0.7152 * gg + 0.0722 * b; };
  const fillDe = (nombre) => { const f = g.datos.features.filter(x => x.properties.municipio === nombre)[0].properties.cve_mun; return null; };
  const rellenos = [...d.querySelectorAll('path.leaflet-interactive')].map(p => (p.getAttribute('fill') || '').toUpperCase());
  const usados = [...new Set(rellenos)];
  t('Se usan los 5 colores de la escala guinda', usados.length === 5 && usados.every(c => ['#611232','#9B2D57','#C9708F','#E8B4C4','#FBEFF3'].includes(c)), usados.join(','));
  const cuenta = {}; rellenos.forEach(c => cuenta[c] = (cuenta[c] || 0) + 1);
  t('Los 5 grupos tienen un tamaño parecido (25 municipios c/u ±5)', Object.values(cuenta).every(n => n >= 20 && n <= 30), JSON.stringify(cuenta));
  // búsqueda
  const msg = () => d.getElementById('mensaje-busqueda').textContent;
  t('Buscar "atenco" (minúsculas) lo selecciona', g.buscar('atenco') === true && /Atenco/.test(d.getElementById('seleccion-titulo').textContent));
  t('Buscar con acentos distintos: "zumpahuacan" encuentra Zumpahuacán', g.buscar('zumpahuacan') === true && /Zumpahuacán/.test(d.getElementById('seleccion-titulo').textContent));
  t('Buscar inexistente muestra mensaje', g.buscar('Atlantis') === false && /No se encontró/.test(msg()), msg());
  t('Buscar "San" (varios) pide elegir de la lista', g.buscar('San') === false && /varios/.test(msg()), msg());
  t('Buscar vacío no falla ni cambia nada', g.buscar('') === false && msg() === '');
  // clic del ranking
  d.querySelector('#ranking button').click();
  t('Clic en un nombre del ranking selecciona ese municipio', /municipio seleccionado/i.test(d.getElementById('seleccion-titulo').textContent) && estadoCve() !== null);
  function estadoCve() { return g.estado.seleccion; }
  // CSV
  const lineas = g.csv().split('\r\n');
  t('CSV: encabezado + 125 filas', lineas.length === 126 && lineas[0].startsWith('cve_mun,municipio'), lineas.length);
  t('CSV: fila de Atenco con sus valores', lineas.some(l => /^15014,Atenco,|^\d+,Atenco,/.test(l) && /,2,7,12,21,/.test(l)), lineas.filter(l => /Atenco/.test(l))[0]);
  t('CSV: el total de puntos de las filas suma 15,300', lineas.slice(1).reduce((s, l) => s + Number(l.split(',')[8]), 0) === 15300);
  // XSS básico: ningún nombre rompe el HTML
  t('Ningún nombre de municipio contiene caracteres de HTML', g.datos.features.every(f => !/[<>"&]/.test(f.properties.municipio)));
  // Abierto como archivo local (file://): sin fondo de OpenStreetMap y con aviso
  const dom2 = new JSDOM(html, { url: 'file:///C:/Users/x/Geovisor/index.html', runScripts: 'dangerously', pretendToBeVisual: true, beforeParse(w2) {
    Object.defineProperty(w2.HTMLElement.prototype, 'clientWidth', { get() { return 900; } });
    Object.defineProperty(w2.HTMLElement.prototype, 'clientHeight', { get() { return 600; } });
    w2.HTMLElement.prototype.getBoundingClientRect = function () { return { left: 0, top: 0, width: 900, height: 600, right: 900, bottom: 600 }; };
  }});
  setTimeout(() => {
    const d2 = dom2.window.document;
    t('Como archivo local: no se piden mosaicos de OpenStreetMap', d2.querySelectorAll('.leaflet-tile-pane img').length === 0);
    t('Como archivo local: aviso visible y 125 municipios dibujados', d2.getElementById('aviso').style.display === 'block' && /archivo desde tu computadora/.test(d2.getElementById('aviso').textContent) && d2.querySelectorAll('path.leaflet-interactive').length === 125);
    t('Publicado (http): sí se piden mosaicos de OpenStreetMap', d.querySelectorAll('.leaflet-tile-pane img').length > 0 && /tile\.openstreetmap\.org/.test(d.querySelector('.leaflet-tile-pane img').src), d.querySelectorAll('.leaflet-tile-pane img').length);
    console.log('\nResultado:', ok, 'correctas,', fallos, 'fallas');
    process.exit(fallos ? 1 : 0);
  }, 300);
  return;
  console.log('\nResultado:', ok, 'correctas,', fallos, 'fallas');
  process.exit(fallos ? 1 : 0);
}, 300);
