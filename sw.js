/* Guarda el juego para usarlo sin conexión. construir-pwa.py rellena la versión y los archivos.
   Otras aplicaciones de la misma cuenta de GitHub Pages comparten dominio y, por tanto, cachés:
   el nombre lleva la carpeta de este juego y solo se borran las cachés que empiezan igual. */
const PROPIO='los-cuatro-de-liverpool:'+new URL(self.registration.scope).pathname+':';
const CACHE=PROPIO+'b017e7f71e4b';
const ARCHIVOS=["./", "manifest.webmanifest", "iconos/favicon-32.png", "iconos/icono-192.png", "iconos/icono-512.png", "iconos/icono-apple-180.png", "iconos/icono-recortable-512.png"];
const llenar=async()=>(await caches.open(CACHE)).addAll(ARCHIVOS.map(a=>new Request(a,{cache:'reload'})));
self.addEventListener('install',e=>e.waitUntil(llenar().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith(PROPIO)&&k!==CACHE)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url),base=self.registration.scope;
  if(r.method!=='GET'||!u.href.startsWith(base))return;
  const ruta=u.href.slice(base.length).split(/[?#]/)[0];
  const clave=ruta===''||ruta==='index.html'?'./':ARCHIVOS.includes(ruta)?ruta:null;
  if(!clave)return;
  e.respondWith((async()=>{
    const hay=await (await caches.open(CACHE)).match(clave);
    if(hay)return hay;
    /* Otra aplicación del mismo dominio puede haber vaciado la caché: se sirve de la red y se rellena. */
    const red=await fetch(r);
    e.waitUntil(llenar().catch(()=>{}));
    return red;
  })());
});
