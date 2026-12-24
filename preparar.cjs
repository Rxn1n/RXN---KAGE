'use strict';
// Recompila la caché y, si se proporciona una ruta, genera un HTML autónomo.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const destino=process.argv[2]&&path.resolve(process.argv[2]);
process.chdir(__dirname);
if(destino&&(!/\.html$/i.test(destino)||destino.toLowerCase()===path.resolve('index.html').toLowerCase()))throw Error('Elige un HTML de salida distinto de index.html.');
const leer=f=>fs.readFileSync(f,'utf8');
const html=leer('index.html'),scripts=Array.from(html.matchAll(/<script src="(.+?)"><\/script>/g),m=>m[1]);
const iconos=['apple-touch-icon.png','icon-192.png','icon-512.png'];
const lista=['./','./index.html','./manifest.webmanifest','./estilos.css',...iconos,...scripts];
const js=leer('js/edicion.js').replace(/const KAGE_BUILD='[a-f0-9]{12}';/,"const KAGE_BUILD='000000000000';");
const sw=leer('sw.js').replace(/const BUILD='[a-f0-9]{12}';/,"const BUILD='000000000000';").replace(/ARCHIVOS=\[[\s\S]*?\];/,'ARCHIVOS='+JSON.stringify(lista,null,2)+';');
if(!sw.includes("const BUILD='000000000000';")||!js.includes("const KAGE_BUILD='000000000000';")||!scripts.includes('js/edicion.js'))throw Error('Plantilla incompleta');
const hash=crypto.createHash('sha256').update(sw);
for(const f of lista.slice(1))hash.update(f).update(f==='js/edicion.js'?js:fs.readFileSync(f));
const id=hash.digest('hex').slice(0,12);
fs.writeFileSync('js/edicion.js',js.replace('000000000000',id));
fs.writeFileSync('sw.js',sw.replace('000000000000',id));
if(destino){
 let pagina=html.replace(/<link rel="manifest".*\n/,'').replace('<link rel="stylesheet" href="estilos.css">',()=>'<style>'+leer('estilos.css')+'</style>');
 for(const nombre of iconos)pagina=pagina.replace('"'+nombre+'"','"data:image/png;base64,'+fs.readFileSync(nombre).toString('base64')+'"');
 pagina=pagina.replace(/<script src="(.+?)"><\/script>/g,(_,f)=>'<script>\n'+leer(f).replace(/<\/script/gi,'<\\/script').replace("if ('serviceWorker' in navigator", "if (false && 'serviceWorker' in navigator")+'\n</script>');
 fs.writeFileSync(destino,pagina)
}
console.log('RXN KAGE',id,lista.length,'rutas');
