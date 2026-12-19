// Prepara los datos del geovisor: simplifica los límites del INEGI (conservando fronteras compartidas)
// y les agrega los indicadores de cada municipio.
const fs = require('fs');
const { topology } = require('topojson-server');
const { presimplify, simplify, quantile } = require('topojson-simplify');
const { feature } = require('topojson-client');

const mapa = JSON.parse(fs.readFileSync('../../Datos/Originales/mgem_15.json', 'utf8'));
const filas = fs.readFileSync('../../Datos/Resultados/edomex_indicadores.csv', 'utf8').replace(/^\uFEFF/, '').trim().split(/\r?\n/);
const cab = filas[0].split(',');
const tabla = {};
for (const f of filas.slice(1)) {
  const v = f.split(',');                       // ningún nombre de municipio contiene comas
  const o = {}; cab.forEach((c, i) => (o[c] = v[i]));
  tabla[parseInt(o.cve_mun, 10)] = o;
}
const NUM = ['pob_adulta','sucursales','cajeros','corresponsales','puntos_total','ind_sucursales','ind_cajeros','ind_corresponsales','ind_total','ranking_cobertura'];

const topo = topology({ m: mapa }, 1e5);
const ps = presimplify(topo);
const p = Number(process.argv[2] || 0.1);
const topoS = simplify(ps, quantile(ps, p));
const fc = feature(topoS, topoS.objects.m);

const r = (x) => Math.round(x * 1e4) / 1e4;
const redondea = (c) => (typeof c[0] === 'number' ? [r(c[0]), r(c[1])] : c.map(redondea));
let sinDatos = 0;
fc.features = fc.features.map((f) => {
  const cve = parseInt(f.properties.cvegeo, 10);
  const t = tabla[cve];
  if (!t) { sinDatos++; }
  const props = { cve_mun: cve, municipio: t.municipio, tipo_poblacion: t.tipo_poblacion, rezago_social: t.rezago_social };
  NUM.forEach((k) => (props[k] = Number(t[k])));
  return { type: 'Feature', properties: props, geometry: { type: f.geometry.type, coordinates: redondea(f.geometry.coordinates) } };
});
fc.features.sort((a, b) => a.properties.cve_mun - b.properties.cve_mun);
const out = JSON.stringify(fc);
fs.writeFileSync('municipios.geojson', out);
console.log('municipios:', fc.features.length, '| sin datos:', sinDatos, '| tamaño original:', fs.statSync('../../Datos/Originales/mgem_15.json').size, '| simplificado:', out.length, 'bytes');
