const previewHost=/^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/;
const projectId='35e0435b-cebd-48a9-9c61-8f3622319979';
// URL lookup returned no delegated preview host for this project.
const delegatedPreviewHost:string|null=null;
export async function registerOfflineSupport(){
 if(!('serviceWorker' in navigator))return;
 const host=window.location.hostname.toLowerCase(),label=host.split('.')[0]??'';
 const lovableHost=['.lovable.app','.gpt-eng.com','.gptengineer.run'].some(s=>host.endsWith(s));
 const refused=!import.meta.env.PROD||window.self!==window.top||host===delegatedPreviewHost||(lovableHost&&previewHost.test(label))||['lovable.app','gpt-eng.com','gptengineer.run'].some(s=>host===`project--${projectId}-dev.${s}`)||['lovableproject.com','lovableproject-dev.com','beta.lovable.dev'].some(s=>host===s||host.endsWith(`.${s}`))||new URLSearchParams(window.location.search).get('sw')==='off';
 if(refused){const regs=await navigator.serviceWorker.getRegistrations();await Promise.all(regs.filter(r=>r.active?.scriptURL.endsWith('/sw.js')||r.waiting?.scriptURL.endsWith('/sw.js')||r.installing?.scriptURL.endsWith('/sw.js')).map(r=>r.unregister()));return;}
 await navigator.serviceWorker.register('/sw.js',{scope:'/'});
}