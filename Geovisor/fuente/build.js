const fs = require('fs'), crypto = require('crypto');
const sri = (f) => 'sha256-' + crypto.createHash('sha256').update(fs.readFileSync(f)).digest('base64');
const css = sri('node_modules/leaflet/dist/leaflet.css'), js = sri('node_modules/leaflet/dist/leaflet.js');
console.log('SRI css:', css); console.log('SRI js :', js);
let h = fs.readFileSync('index.template.html', 'utf8');
if (h.split('__DATA__').length !== 2) throw new Error('marcador de datos');
h = h.replace('__SRI_CSS__', css).replace('__SRI_JS__', js).replace('__DATA__', () => fs.readFileSync('municipios.geojson', 'utf8'));

fs.writeFileSync('../index.html', h);
console.log('Geovisor/index.html:', h.length, 'bytes');
