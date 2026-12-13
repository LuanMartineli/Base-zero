const key='base-zero-dev-1.2'
const files=['./','index.html','style.css','app.js','data.js','install.js','manifest.webmanifest','icon-192.png','icon-512.png','hero.png','classes.png','conceitos/detail415.png','conceitos/robos.csv','conceitos/robos.pdf']
const allowed=new Set(files.map(path=>new URL(path,self.registration.scope).href))
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(key)
 await cache.addAll(files)
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith('base-zero-dev-')&&name!==key)await caches.delete(name)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!allowed.has(req.url))return
 event.respondWith((async()=>{
  const cache=await caches.open(key)
  try{
   const res=await fetch(req)
   if(res.ok&&!res.redirected&&res.status===200)await cache.put(req,res.clone())
   return res
  }catch{return await cache.match(req)||Response.error()}
 })())
})
