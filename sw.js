// 오프라인 캐시 — 파일이 바뀌면 VERSION이 바뀌어 새로 받아요
const VERSION="hm-f13e3af7";
const FILES=["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-180.png", "img/d0101.webp", "img/d0102.webp", "img/d0103.webp", "img/d0104b.webp", "img/d0105.webp", "img/d0106.webp", "img/d0107.webp", "img/d1225.webp", "img/d1226a.webp", "img/d1227.webp", "img/d1228.webp", "img/d1229.webp", "img/d1230b.webp", "img/d1231.webp"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request; if(r.method!=="GET")return;
  const u=new URL(r.url);
  if(u.origin===location.origin&&(r.mode==="navigate"||u.pathname.endsWith("index.html"))){
    // 일정 페이지: 인터넷 되면 최신, 안 되면 저장본
    e.respondWith(fetch(r).then(async res=>{
      // 정상 응답이고 진짜 일정 페이지일 때만 저장본 교체 (404·리디렉트·와이파이 로그인 페이지면 저장본 유지)
      const txt=res.ok&&!res.redirected?await res.clone().text():"";
      if(!txt.includes("const DATA=")){const h=await caches.match("index.html");return h||res}
      const c=await caches.open(VERSION);await c.put("index.html",res.clone());return res
    }).catch(()=>caches.match("index.html")));return}
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{
    if(res.ok&&(u.origin===location.origin||u.host.includes("fonts.g"))){const c=res.clone();caches.open(VERSION).then(x=>x.put(r,c))}return res}).catch(()=>hit)))
});
