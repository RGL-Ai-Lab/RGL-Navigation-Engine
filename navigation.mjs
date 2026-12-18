/** RGL Navigation Engine: dependency-free, progressively enhanced view routing. */
export function validateRoutes(routes, start) {
  const map = new Map();
  for (const route of routes) {
    if (!/^[a-z][a-z0-9-]*$/.test(route.id) || map.has(route.id)) throw new Error("Invalid or duplicate route");
    map.set(route.id, route);
  }
  if (!map.has(start)) throw new Error("Missing start");
  for (const route of map.values()) {
    let current = route, seen = new Set();
    while (current) {
      if (seen.has(current.id)) throw new Error("Parent cycle");
      seen.add(current.id);
      if (!current.parent) break;
      current = map.get(current.parent);
      if (!current) throw new Error("Unknown parent");
    }
  }
  return map;
}
export function parentOf(map, id, start) {
  return map.get(id)?.parent || (id !== start ? start : null);
}
export function isBackSwipe(dx, dy, duration) {
  return dx >= 65 && dx >= Math.abs(dy)*1.7 && duration < 1000;
}
export function mountNavigation(shell, {start="start"}={}) {
  const nodes=Array.from(shell.children).filter(n=>n.matches("[data-route]"));
  const map=validateRoutes(nodes.map(node=>({id:node.id,parent:node.dataset.parent||null,node})),start);
  const marker=document.createComment("rgl-view-slot");
  shell.insertBefore(marker,nodes[0]);
  const key="rglNavigation01";
  let current=null,ready=false,gesture=null,suppressedUntil=0,pending=false;
  const scrolls=new Map();
  const readHash=()=>{try{return decodeURIComponent(location.hash.slice(1))||start}catch{return start}};
  const resolve=id=>map.get(id)||map.get(start);
  const state=()=>history.state?.[key];
  const url=id=>location.pathname+location.search+"#"+encodeURIComponent(id);
  const write=(id,depth,prev,replace)=>history[replace?"replaceState":"pushState"]({...history.state,[key]:{id,depth,prev}},"",url(id));
  function display(id,restore=false) {
    const next=resolve(id),changed=current?.id!==next.id;
    if(changed&&current)scrolls.set(current.id,{y:scrollY,top:shell.scrollTop});
    for(const node of nodes)if(node!==next.node&&node.parentNode===shell)node.remove();
    if(next.node.parentNode!==shell)marker.after(next.node);
    current=next;
    shell.dataset.activeRoute=next.id;
    for(const link of document.querySelectorAll("[data-route-link]")){
      if(link.getAttribute("href")==="#"+next.id)link.setAttribute("aria-current","page");
      else link.removeAttribute("aria-current");
    }
    if(changed){gesture=null;const p=restore?scrolls.get(next.id):null;shell.scrollTop=p?.top||0;window.scrollTo(0,p?.y||0);}
  }
  function fallback() {
    ready=false;gesture=null;
    for(const node of nodes)marker.before(node);
    marker.remove();delete shell.dataset.navReady;delete shell.dataset.activeRoute;
  }
  function go(id,{replace=false}={}) {
    if(!ready||!map.has(id))return false;
    if(current.id===id)return true;
    const s=state()||{depth:0,prev:null};
    try{write(id,replace?s.depth:s.depth+1,replace?s.prev:current.id,replace);display(id);return true;}
    catch{fallback();return false;}
  }
  function back(preferred) {
    if(!ready||pending)return false;
    const parent=preferred||parentOf(map,current.id,start);
    if(!parent||parent===current.id)return false;
    const s=state();
    if(s?.depth>0&&s.prev===parent){
      pending=true;history.back();
      setTimeout(()=>{if(pending){pending=false;if(ready&&current.id!==parent)go(parent,{replace:true});}},700);
      return true;
    }
    return go(parent,{replace:true});
  }
  function nativeChange(){if(!ready)return;pending=false;try{display(readHash(),true)}catch{fallback()}}
  try {
    const id=resolve(readHash()).id;
    if(state()?.id!==id)write(id,0,null,true);
    display(id);ready=true;shell.dataset.navReady="true";
  }catch{fallback();return {ready:false}}
  window.addEventListener("popstate",nativeChange);
  window.addEventListener("hashchange",nativeChange);
  document.addEventListener("click",event=>{
    if(!ready||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const anchor=event.target instanceof Element?event.target.closest('a[href^="#"]'):null;
    if(!anchor||!map.has(anchor.getAttribute("href").slice(1))||anchor.hasAttribute("download")||anchor.target&&anchor.target!=="_self")return;
    if(performance.now()<suppressedUntil){event.preventDefault();return;}
    const id=anchor.getAttribute("href").slice(1);
    if(anchor.hasAttribute("data-back")?back(id):go(id))event.preventDefault();
  });
  const blocked=t=>{
    if(!(t instanceof Element)||t.closest("input,textarea,select,button,[contenteditable],video,audio,[role=slider]"))return true;
    for(let n=t;n&&n!==shell;n=n.parentElement)if(n.scrollWidth>n.clientWidth+8&&/auto|scroll/.test(getComputedStyle(n).overflowX))return true;
    return false;
  };
  const standalone=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
  shell.addEventListener("touchstart",e=>{
    gesture=null;
    if(!ready||pending||e.touches.length!==1||blocked(e.target))return;
    const t=e.touches[0];
    if(t.clientX<(standalone?0:18)||t.clientX>Math.min(96,innerWidth*.24))return;
    gesture={x:t.clientX,y:t.clientY,id:t.identifier,at:performance.now(),route:current.id,locked:false};
  },{passive:true});
  shell.addEventListener("touchmove",e=>{
    if(!gesture||e.touches.length!==1){gesture=null;return;}
    const t=e.touches[0],dx=t.clientX-gesture.x,dy=t.clientY-gesture.y;
    if(t.identifier!==gesture.id||dx<-12||(!gesture.locked&&Math.abs(dy)>18&&Math.abs(dy)>Math.abs(dx)*.8)){gesture=null;return;}
    if(dx>20&&dx>Math.abs(dy)*1.6)gesture.locked=true;
    if(gesture.locked&&e.cancelable)e.preventDefault();
  },{passive:false});
  shell.addEventListener("touchend",e=>{
    const g=gesture;gesture=null;if(!g||!g.locked||g.route!==current.id)return;
    const t=Array.from(e.changedTouches).find(x=>x.identifier===g.id);
    if(t&&isBackSwipe(t.clientX-g.x,t.clientY-g.y,performance.now()-g.at)&&back()){
      if(e.cancelable)e.preventDefault();suppressedUntil=performance.now()+400;
    }
  },{passive:false});
  shell.addEventListener("touchcancel",()=>{gesture=null},{passive:true});
  return {ready:true,go,back};
}
