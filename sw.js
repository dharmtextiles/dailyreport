/* Daily Report - lets the app open and work with NO internet.
   The app files are saved on the device; the newest version is used when the internet is good,
   the saved copy is used when it is missing or slow. */
const V='daily-report-gh-v2',
LOCAL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png'],
CDN=['https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js','https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(async c=>{
 await Promise.all(LOCAL.map(u=>c.add(u).catch(()=>{})));
 await Promise.all(CDN.map(u=>c.add(new Request(u,{mode:'no-cors'})).catch(()=>{})));
 }).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 if(u.hostname==='script.google.com'||u.hostname.endsWith('googleusercontent.com')||(u.hostname.endsWith('google.com')&&u.pathname.includes('gsi')))return;   /* never keep the server or Google sign-in */
 const saved=()=>caches.match(r,{ignoreSearch:true}).then(x=>x||(r.mode==='navigate'?caches.match('index.html'):null));
 const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res});
 const wait=new Promise(ok=>setTimeout(()=>ok(null),3000));                 /* very slow internet: do not wait, use the saved copy */
 e.respondWith(Promise.race([net,wait]).then(res=>res||saved().then(x=>x||net)).catch(()=>saved().then(x=>x||Response.error())))});
