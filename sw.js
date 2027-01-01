/* Guarda el juego para usarlo sin conexión. construir-pwa.py rellena la versión y los archivos.
   Otras aplicaciones de la misma cuenta de GitHub Pages comparten dominio y, por tanto, cachés:
   el nombre lleva la carpeta de este juego y solo se borran las cachés que empiezan igual. */
const PROPIO='los-cuatro-de-liverpool:'+new URL(self.registration.scope).pathname+':';
const CACHE=PROPIO+'ccd372b172a7';
const ARCHIVOS=["./", "manifest.webmanifest", "iconos/favicon-32.png", "iconos/icono-192.png", "iconos/icono-512.png", "iconos/icono-apple-180.png", "iconos/icono-recortable-512.png"];
const HUELLA='d737962d3a4066377820bc5f90ad92870d96f2f60ad9890924560d5ed9019f61';
/* Solo se guarda si el index.html descargado es el de esta versión. Si aún se está subiendo, la instalación
   falla, sigue la versión anterior y el navegador lo vuelve a intentar en otra apertura. */
const llenar=async()=>{
  const r=await Promise.all(ARCHIVOS.map(async a=>{const x=await fetch(new Request(a,{cache:'reload'}));if(!x.ok)throw new Error(a+': '+x.status);return[a,x]}));
  const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',await r[0][1].clone().arrayBuffer()))].map(b=>b.toString(16).padStart(2,'0')).join('');
  if(h!==HUELLA)throw new Error('index.html no es de esta versión');
  const c=await caches.open(CACHE);
  await Promise.all(r.map(([a,x])=>c.put(a,x)));
};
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
