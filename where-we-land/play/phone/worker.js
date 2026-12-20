// Opt-in backup for the single portable game document. Only handles its own URLs.
const root=new URL('./',self.location).href
const urls=new Set([root,root+'index.html',root+'manifest.webmanifest',root+'club-192.png',root+'club-512.png'])
const saved='wwl-portable-v1'
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET')return
 const clean=new URL(req.url)
 clean.search='';clean.hash=''
 if(!urls.has(clean.href))return
 const key=clean.href===root+'index.html'?root:clean.href
 if(key===root&&req.mode!=='navigate')return
 event.respondWith((async()=>{
  let network
  try{
   network=await fetch(req)
   if(network.ok)return network
  }catch{}
  return await caches.match(key,{cacheName:saved})||network||Response.error()
 })())
})
