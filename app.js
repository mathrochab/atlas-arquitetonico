// Interaction layer over the supplied raster globe. No accounts or remote runtime.
const ui={
 pt:{explore:'Explore o atlas',exit:'Sair da exploração ×',back:'← Voltar à exploração',close:'Fechar ficha ×',full:'Ver projeto completo →',profile:'Ver perfil do escritório →',backProject:'← Voltar ao projeto',demo:'Exemplo fictício · não é uma obra real',art:'Ilustração conceitual de demonstração; não é fotografia de obra.',approx:'Localização aproximada · demonstração',help:'Arraste para girar · + / − para aproximar · setas para mover · Enter nos pontos · Esc para voltar',zoomIn:'Aproximar',zoomOut:'Afastar',pin:'Abrir resumo de',prev:'Imagem anterior',next:'Próxima imagem',decisions:'Decisões de projeto',learning:'Aprendizados simulados',context:'Contexto',gallery:'Galeria de ilustrações',studio:'Perfil fictício de escritório',studioText:'Perfil criado apenas para testar a navegação. Nenhuma habilitação profissional foi verificada neste protótipo.',works:'Projetos de demonstração',kind:'Residencial · exemplo de obra executada',contextText:'Estudo fictício de uma residência em clima quente, com localização pública aproximada. Textos, autoria e resultados são inventados para demonstrar a ficha.',learningText:'Neste cenário simulado, a proteção solar precisou ser ampliada após o teste de insolação. Não há desempenho medido nem avaliação de uma obra real.',empty:'Nenhum exemplo encontrado. Tente “Granja”, “ventilação” ou “Estúdio Pátio”.',city:'Recorte local de demonstração',noPoints:'Nenhum ponto deste lado do globo. Gire ou explore Granja.'},
 en:{explore:'Explore the atlas',exit:'Leave exploration ×',back:'← Back to exploration',close:'Close card ×',full:'View full project →',profile:'View practice profile →',backProject:'← Back to project',demo:'Fictional example · not a real building',art:'Concept illustration for this demo; not a building photograph.',approx:'Approximate location · demo',help:'Drag to rotate · + / − to zoom · arrows to move · Enter on markers · Esc to go back',zoomIn:'Zoom in',zoomOut:'Zoom out',pin:'Open summary for',prev:'Previous image',next:'Next image',decisions:'Design decisions',learning:'Simulated lessons',context:'Context',gallery:'Illustration gallery',studio:'Fictional practice profile',studioText:'This profile only demonstrates navigation. No professional credentials have been verified in this prototype.',works:'Demo projects',kind:'Residential · simulated built project',contextText:'A fictional home in a hot climate, with an approximate public location. Texts, authorship and outcomes are invented to demonstrate the project page.',learningText:'In this simulated scenario, solar protection needed extending after a sunlight study. There are no measured results or assessments of a real building.',empty:'No demo matches. Try “Granja”, “ventilation” or “Estúdio Pátio”.',city:'Local demo area',noPoints:'No markers on this side. Rotate or explore Granja.'},
 es:{explore:'Explora el atlas',exit:'Salir de la exploración ×',back:'← Volver a la exploración',close:'Cerrar ficha ×',full:'Ver proyecto completo →',profile:'Ver perfil del estudio →',backProject:'← Volver al proyecto',demo:'Ejemplo ficticio · no es una obra real',art:'Ilustración conceptual de demostración; no es una fotografía de obra.',approx:'Ubicación aproximada · demostración',help:'Arrastra para girar · + / − para acercar · flechas para mover · Enter en puntos · Esc para volver',zoomIn:'Acercar',zoomOut:'Alejar',pin:'Abrir resumen de',prev:'Imagen anterior',next:'Imagen siguiente',decisions:'Decisiones de proyecto',learning:'Aprendizajes simulados',context:'Contexto',gallery:'Galería de ilustraciones',studio:'Perfil ficticio de estudio',studioText:'Este perfil solo demuestra la navegación. No se ha verificado ninguna habilitación profesional en este prototipo.',works:'Proyectos de demostración',kind:'Residencial · ejemplo de obra ejecutada',contextText:'Estudio ficticio de una vivienda en clima cálido, con ubicación pública aproximada. Los textos, la autoría y los resultados son inventados para demostrar la ficha.',learningText:'En este escenario simulado, la protección solar necesitó ampliarse después de un estudio de insolación. No hay resultados medidos ni evaluación de una obra real.',empty:'No hay ejemplos. Prueba “Granja”, “ventilación” o “Estúdio Pátio”.',city:'Área local de demostración',noPoints:'No hay puntos en este lado. Gira o explora Granja.'}
};
projects.forEach((p,i)=>{p.architect=['Ana Exemplo','Bruno Exemplo','Carla Exemplo'][i];});
const catalog = publishedProjects.length ? publishedProjects : projects;
const isPublished = project => typeof project.ix === 'string';
const projectTag = project => isPublished(project)
 ? ({pt:'Obra do piloto',en:'Pilot project',es:'Obra del piloto'})[locale]
 : copy[locale].tag;
const projectDecision = project => isPublished(project) ? project.decisions : copy[locale].plans[project.ix];
const projectPhotos = project => isPublished(project) ? project.photos : [0,1,2].map(i => ({
 src: `assets/concept-${i}.svg`, alt: ui[locale].art + ' ' + (i + 1), credit: ui[locale].art + ' © Atlas'
}));
const maxGlobeZoom = 2.5;
const mapLabels = {
 pt:{loading:'Carregando o mapa mundial…',ready:'Mapa mundial',offline:'Mapa detalhado indisponível. Você pode girar o globo.',retry:'Recarregar mapa'},
 en:{loading:'Loading the world map…',ready:'World map',offline:'Street map unavailable. You can still rotate the globe.',retry:'Reload map'},
 es:{loading:'Cargando el mapa mundial…',ready:'Mapa mundial',offline:'Mapa detallado no disponible. Puedes girar el globo.',retry:'Recargar mapa'}
};
let liveMap = null;
let markerClass = null;
let mapStatus = 'loading';
let loadingMap = false;
let requestedMapZoom;
const livePins = new Map();
let zoom=1,exploring=false,selected=null,returnFocus=null,galleryIndex=0,lastPin=null;
const modal=$('explorer'),surface=$('mapSurface'),planet=$('planet');
const slot=$('globeSlot'),globeTrigger=$('globeTrigger'),mapContainer=$('liveMap');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let expansion;
function marker(lon,lat,big){const point=project(lon,lat);if(!point)return;ctx.beginPath();ctx.arc(point.x,point.y,big?6:3,0,Math.PI*2);ctx.fillStyle='#aa512d';ctx.fill();ctx.strokeStyle='#fff8e9';ctx.lineWidth=1;ctx.stroke();}
function project(lon,lat){const [ll,bb]=center.map(x=>x*r),b=lat*r,l=lon*r-ll,c=Math.cos(b),s=Math.sin(b),ct=Math.cos(bb),st=Math.sin(bb),z=st*s+ct*c*Math.cos(l);if(z<0)return null;return{x:half+rad*c*Math.sin(l),y:half-rad*(ct*s-st*c*Math.cos(l))};}
const decor=[[-74,41],[-71,37],[-1,51],[-9,43],[-7,38],[2,42],[-40.83,-3.12],[-38.5,-13],[-46.6,-23.5]];
function paint(){pending=false;const k=center[0]*r,sp=Math.sin(center[1]*r),cp=Math.cos(center[1]*r);
 for(let j=0;j<count;j+=4){const i=geom[j],x=geom[j+1],y=geom[j+2],z=geom[j+3],lat=Math.asin(y*cp+z*sp)/r,lon=((Math.atan2(x,z*cp-y*sp)+k)/r+540)%360-180;const xx=Math.min(1439,Math.floor((lon+180)*4)),yy=Math.max(0,Math.min(719,Math.floor((90-lat)*4))),land=texture&&texture[4*(yy*1440+xx)]>127,grid=Math.min(Math.abs(lon-30*Math.round(lon/30))*Math.max(.22,Math.cos(lat*r)),Math.abs(lat-30*Math.round(lat/30)))<.13,light=Math.max(-10,8*(-x+y)+z*3)-(grid?13:0);D[i]=(land?174:231)+light;D[i+1]=(land?186:233)+light;D[i+2]=(land?162:218)+light;D[i+3]=255;}
 ctx.putImageData(pix,0,0);ctx.beginPath();ctx.arc(half,half,rad,0,Math.PI*2);ctx.strokeStyle='#646d5d';ctx.lineWidth=1;ctx.stroke();if(!exploring){if(!hasSearch&&!publishedProjects.length){for(const [x,y] of decor)marker(x,y,false);}else{for(const p of hasSearch?shown:publishedProjects)marker(p.lon,p.lat,true);}}
 if(exploring)renderMap();
}
function schedule(){if(!pending){pending=true;requestAnimationFrame(paint);}}
function setCenter(l,b){center=[((l+540)%360)-180,Math.max(-85,Math.min(85,b))];schedule();}
const normal=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ');
const stop=new Set('projeto projetos project projects proyecto proyectos em en in de do da of the a o para for com con with'.split(' '));
function find(q){const words=normal(q).split(/\s+/).filter(x=>x&&!stop.has(x));return catalog.filter(p=>{const description=isPublished(p)?[p.type,p.context,p.decisions,p.learning].join(' '):Object.values(copy).map(t=>t.plans[p.ix]).join(' ');const hay=normal([p.name,p.loc,p.studio,p.architect,p.tags,description].join(' '));return words.every(w=>hay.includes(w));});}
function line(node,tag,txt,cls){const v=document.createElement(tag);v.textContent=txt;if(cls)v.className=cls;node.append(v);return v;}
function button(node,txt,action,cls='light'){const b=line(node,'button',txt,cls);b.type='button';b.onclick=action;return b;}
function results(){const box=$('results');box.replaceChildren();if(!hasSearch)return;if(!shown.length){line(box,'p',ui[locale].empty,'subtle');return;}line(box,'p',shown.length+' · '+projectTag(shown[0]),'eyebrow');shown.forEach(p=>{const b=button(box,'',()=>{openExplorer();locate(p);openCard(p);},'');line(b,'strong',p.name);line(b,'span',p.loc,'subtle');});}
// One map container travels between the landing slot and the explorer.
function diameter(element){
 return Math.min(element.clientWidth,element.clientHeight);
}
function globeZoom(size){
 return Math.log2(Math.max(1,size*.93)*Math.PI/512);
}
function fitExplorerSphere(){
 surface.style.setProperty('--sphere-size',diameter(surface)+'px');
}
function finishEntry(){
 if(expansion)expansion.finish();
}
function expandPlanet(origin){
 if(reducedMotion.matches||!origin.width)return;
 const destination=planet.getBoundingClientRect();
 const size=diameter(planet);
 if(!size)return;
 const dx=origin.left+origin.width/2-destination.left-destination.width/2;
 const dy=origin.top+origin.height/2-destination.top-destination.height/2;
 const scale=origin.width/size;
 const radius=Math.hypot(destination.width,destination.height)/2;
 planet.classList.add('is-growing');
 const animation=planet.animate([
  {transform:`translate(${dx}px,${dy}px) scale(${scale})`,clipPath:`circle(${size/2}px)`},
  {transform:'none',clipPath:`circle(${radius}px)`}
 ],{duration:560,easing:'cubic-bezier(.22,.75,.2,1)'});
 expansion=animation;
 animation.finished.finally(()=>{
  if(expansion!==animation)return;
  expansion=undefined;
  planet.classList.remove('is-growing');
 }).catch(()=>{});
}
function openExplorer(){
 if(exploring)return;
 const fromLanding=planet.parentElement===slot;
 const origin=planet.getBoundingClientRect();
 if(!$('detail').contains(document.activeElement))returnFocus=document.activeElement;
 exploring=true;
 $('intro').classList.add('used');
 globeTrigger.setAttribute('aria-expanded','true');
 document.body.classList.add('exploring');
 modal.showModal();
 if(fromLanding){
  globeTrigger.hidden=true;
  surface.append(planet);
 }
 fitExplorerSphere();
 if(liveMap){
  liveMap.resize();
  if(fromLanding)liveMap.jumpTo({center,zoom:globeZoom(diameter(surface))});
  mapContainer.inert=false;
 }
 if(fromLanding)expandPlanet(origin);
 schedule();
 renderMap();
 surface.focus({preventScroll:true});
 if(!location.hash)history.pushState({atlas:true},'', '#explore');
}
function returnPlanet(){
 finishEntry();
 if(planet.parentElement!==slot)slot.append(planet);
 globeTrigger.hidden=false;
 globeTrigger.setAttribute('aria-expanded','false');
 mapContainer.inert=true;
 $('intro').classList.remove('used');
 document.body.classList.remove('exploring');
 requestedMapZoom=undefined;
 zoom=1;
 if(liveMap){
  liveMap.resize();
  liveMap.jumpTo({center,zoom:globeZoom(diameter(slot))});
 }
 schedule();
}
function closeCard(restore=true){
 $('projectCard').hidden=true;
 selected=null;
 if(restore){
  if(lastPin?.isConnected&&!lastPin.hidden)lastPin.focus();
  else surface.focus();
 }
}
function closeExplorer(historyBack=true){
 if(!exploring){returnPlanet();return;}
 closeCard(false);
 exploring=false;
 modal.close();
 returnPlanet();
 $('tooltip').hidden=true;
 if(historyBack&&location.hash==='#explore')history.replaceState(null,'',location.pathname+location.search);
 const focus=returnFocus===document.body?globeTrigger:returnFocus;
 focus?.focus();
}
$('exit').onclick=()=>closeExplorer();
modal.addEventListener('cancel',e=>{
 e.preventDefault();
 if(!$('projectCard').hidden)closeCard();
 else closeExplorer();
});
globeTrigger.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;
 openExplorer();
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 surface.setPointerCapture(e.pointerId);
});
globeTrigger.addEventListener('click',openExplorer);
globeTrigger.addEventListener('wheel',e=>{
 if(!e.deltaY)return;
 e.preventDefault();
 openExplorer();
 changeZoom(e.deltaY<0?.5:-.5);
},{passive:false});
async function openLiveMap(){
 if(liveMap||loadingMap||mapStatus==='offline')return;
 loadingMap=true;
 renderMap();
 const frame=exploring?surface:slot;
 try{
  const result=await WorldMap.open(mapContainer,center,requestedMapZoom??globeZoom(diameter(frame)));
  liveMap=result.map;
  markerClass=result.Marker;
  mapStatus='ready';
  // If someone opens the globe before the network responds, keep that expansion continuous.
  if(expansion)await expansion.finished.catch(()=>{});
  const currentFrame=planet.parentElement===surface?surface:slot;
  liveMap.resize();
  if(exploring||currentFrame===slot){
   liveMap.jumpTo({center,zoom:requestedMapZoom??globeZoom(diameter(currentFrame))});
  }
  liveMap.on('zoom',updateZoomControls);
  liveMap.on('movestart',()=>{$('tooltip').hidden=true;});
  liveMap.on('moveend',()=>{
   const position=liveMap.getCenter();
   setCenter(position.lng,position.lat);
  });
  mapContainer.inert=!exploring;
  planet.classList.add('map-ready');
  $('landingMapCredit').hidden=false;
  renderMap();
 }catch(error){
  mapStatus='offline';
  renderMap();
 }finally{
  loadingMap=false;
 }
}
$('retryMap').onclick=()=>{
 mapStatus='loading';
 surface.focus();
 openLiveMap();
};
function updateZoomControls(){
 const level=liveMap?liveMap.getZoom():zoom;
 $('zoomValue').textContent=liveMap?'z '+level.toFixed(1):level.toFixed(1)+'×';
 $('minus').disabled=level<=(liveMap?liveMap.getMinZoom():1);
 $('plus').disabled=level>=(liveMap?liveMap.getMaxZoom():maxGlobeZoom);
}
function changeZoom(delta){
 finishEntry();
 if(liveMap){
  liveMap.setZoom(liveMap.getZoom()+delta);
  return;
 }
 zoom=Math.max(1,Math.min(maxGlobeZoom,zoom+delta));
 requestedMapZoom=Math.max(-.5,(requestedMapZoom??globeZoom(diameter(surface)))+delta);
 renderMap();
}
function locate(p,animate=false){
 finishEntry();
 if(liveMap){
  const camera={center:[p.lon,p.lat],zoom:12.5};
  if(animate&&!reducedMotion.matches)liveMap.flyTo({...camera,duration:1000});
  else liveMap.jumpTo(camera);
 }else{
  requestedMapZoom=12.5;
  zoom=1.6;
  setCenter(p.lon,p.lat);
  renderMap();
 }
}
function newProjectPin(parent,p){
 const pin=button(parent,'',()=>{
  lastPin=pin;
  if(liveMap&&liveMap.getZoom()<9)locate(p,true);
  openCard(p);
 },'pin');
 pin.dataset.id=p.ix;
 pin.onmouseenter=pin.onfocus=()=>showTip(p,pin);
 pin.onmouseleave=pin.onblur=()=>{$('tooltip').hidden=true;};
 return pin;
}
function describePin(pin,p){
 pin.setAttribute('aria-label',ui[locale].pin+' '+p.name+' · '+p.loc+' · '+projectTag(p));
}
function renderLivePins(list){
 for(const [id,marker] of livePins){
  if(list.some(p=>p.ix===id))continue;
  marker.remove();
  livePins.delete(id);
 }
 for(const p of list){
  let marker=livePins.get(p.ix);
  if(!marker){
   // Let MapLibre own the element transform and globe clipping.
   const root=document.createElement('div');
   root.setAttribute('role','presentation');
   const pin=newProjectPin(root,p);
   pin.classList.add('live-pin');
   marker=new markerClass({element:root,opacityWhenCovered:0}).setLngLat([p.lon,p.lat]).addTo(liveMap);
   livePins.set(p.ix,marker);
  }
  describePin(marker.getElement().firstElementChild,p);
 }
}
function renderMap(){
 if(!exploring)return;
 $('place').textContent=mapLabels[locale][mapStatus];
 $('retryMap').textContent=mapLabels[locale].retry;
 $('retryMap').hidden=mapStatus!=='offline';
 $('attribution').textContent=liveMap?projectTag(catalog[0]):'Natural Earth · '+projectTag(catalog[0]);
 updateZoomControls();
 const list=hasSearch?shown:catalog;
 if(liveMap){
  renderLivePins(list);
  return;
 }
 const w=surface.clientWidth,h=surface.clientHeight;
 if(!w||!h)return;
 const scale=1+(zoom-1)*.38;
 surface.style.setProperty('--sphere-scale',scale);
 const pins=$('pins');
 for(const pin of [...pins.children]){
  if(!list.some(p=>String(p.ix)===pin.dataset.id))pin.remove();
 }
 const size=diameter(surface)*scale;
 for(const p of list){
  const point=project(p.lon,p.lat);
  let pin=pins.querySelector(`[data-id="${p.ix}"]`);
  if(!point){if(pin)pin.hidden=true;continue;}
  if(!pin)pin=newProjectPin(pins,p);
  describePin(pin,p);
  const x=w/2+(point.x/n-.5)*size,y=h/2+(point.y/n-.5)*size;
  pin.style.left=x+'px';
  pin.style.top=y+'px';
  pin.hidden=x<10||x>w-10||y<10||y>h-10;
 }
}
function showTip(p,pin){if(!$('projectCard').hidden)return;const tip=$('tooltip');tip.replaceChildren();line(tip,'strong',p.name);line(tip,'span',p.loc);line(tip,'span',projectDecision(p));line(tip,'span',projectTag(p),'subtle');const rect=pin.getBoundingClientRect(),dr=modal.getBoundingClientRect();tip.hidden=false;tip.style.left=Math.max(8,Math.min(modal.clientWidth-tip.offsetWidth-8,rect.left-dr.left+30))+'px';tip.style.top=Math.max(80,Math.min(modal.clientHeight-tip.offsetHeight-125,rect.top-dr.top-40))+'px';}
function openCard(p){selected=p;$('tooltip').hidden=true;const card=$('projectCard');card.replaceChildren();card.hidden=false;const head=line(card,'div','','card-head');line(head,'span',projectTag(p),'eyebrow');button(head,'×',()=>closeCard()).setAttribute('aria-label',ui[locale].close);const img=line(card,'img','');const cover=projectPhotos(p)[0];img.src=cover.src;img.alt=cover.alt;line(card,'h2',p.name).id='cardTitle';line(card,'p',p.loc+' · '+p.studio,'subtle');line(card,'p',projectDecision(p));line(card,'p',isPublished(p)?cover.credit:ui[locale].demo,'subtle');button(card,ui[locale].full,()=>navigate('project',p),'primary');card.querySelector('button').focus();}
$('plus').onclick=()=>changeZoom(1);$('minus').onclick=()=>changeZoom(-1);$('granja').onclick=()=>{hasSearch=false;locate(projects[0]);closeCard(false);surface.focus();};
const pointers=new Map();let lastDistance=null;
surface.addEventListener('pointerdown',e=>{if((liveMap&&!expansion)||e.target.closest('button'))return;finishEntry();pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});surface.setPointerCapture(e.pointerId);surface.classList.add('drag');});
surface.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;finishEntry();const prev=pointers.get(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){const [a,b]=[...pointers.values()],distance=Math.hypot(a.x-b.x,a.y-b.y);if(lastDistance)changeZoom((distance-lastDistance)/100);lastDistance=distance;return;}if(liveMap){
 liveMap.panBy([prev.x-e.clientX,prev.y-e.clientY],{duration:0});
 return;
 }
 const speed=150/surface.clientWidth/zoom;setCenter(center[0]-(e.clientX-prev.x)*speed,center[1]+(e.clientY-prev.y)*speed);$('tooltip').hidden=true;});
function endPointer(e){pointers.delete(e.pointerId);lastDistance=null;if(!pointers.size)surface.classList.remove('drag');}surface.addEventListener('pointerup',endPointer);surface.addEventListener('pointercancel',endPointer);surface.addEventListener('lostpointercapture',endPointer);
surface.addEventListener('wheel',e=>{if(liveMap)return;e.preventDefault();if(e.deltaY)changeZoom(e.deltaY<0?.2:-.2);},{passive:false});
surface.addEventListener('keydown',e=>{if(e.target!==surface)return;const step=8;const d={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,step],ArrowDown:[0,-step]}[e.key];if(d){e.preventDefault();if(liveMap){liveMap.panBy([d[0]*8,-d[1]*8],{duration:0});}else{setCenter(center[0]+d[0],center[1]+d[1]);}}if(['+','=','-','_'].includes(e.key)){e.preventDefault();changeZoom(e.key==='-'||e.key==='_'?-1:1);}});
function navigate(view,p){history.pushState({atlas:true,from:location.hash},'',`#${view}/${p.ix}`);renderRoute();}
function renderRoute(){const match=location.hash.match(/^#(project|studio)\/([a-z0-9-]+)$/),p=match&&catalog.find(project=>String(project.ix)===match[2]);if(p){if(exploring){modal.close();exploring=false;document.body.classList.remove('exploring');}document.body.classList.add('project-view');$('detail').hidden=false;if(match[1]==='project')projectPage(p);else studioPage(p);$('detail').focus();window.scrollTo(0,0);return;}document.body.classList.remove('project-view');$('detail').hidden=true;if(location.hash==='#explore'){openExplorer();if(selected)openCard(selected);}else closeExplorer(false);}
function projectPage(p){
 const t=ui[locale],d=$('detail'),published=isPublished(p),photos=projectPhotos(p);
 d.replaceChildren();
 const nav=line(d,'div','','detail-nav');
 button(nav,t.back,()=>backExplore());
 button(nav,t.profile,()=>navigate('studio',p));
 line(d,'h1',p.name);
 line(d,'p',published?projectTag(p):t.demo,'eyebrow');
 const gallery=line(d,'section','','gallery');
 gallery.setAttribute('aria-label',published?({pt:'Fotos da obra',en:'Project photographs',es:'Fotos de la obra'})[locale]:t.gallery);
 const img=line(gallery,'img','');
 const controls=line(gallery,'div','','gallery-controls');
 controls.hidden=photos.length<2;
 button(controls,'←',()=>change(-1)).setAttribute('aria-label',t.prev);
 const out=line(controls,'output','');
 out.setAttribute('aria-live','polite');
 button(controls,'→',()=>change(1)).setAttribute('aria-label',t.next);
 const credit=line(d,'p','','subtle');
 function change(delta){
  galleryIndex=(galleryIndex+delta+photos.length)%photos.length;
  const photo=photos[galleryIndex];
  img.src=photo.src;img.alt=photo.alt;credit.textContent=photo.credit;
  out.textContent=(galleryIndex+1)+' / '+photos.length;
 }
 change(0);
 const specs=line(d,'div','','specs');
 line(specs,'span',p.loc);
 line(specs,'span',p.studio+' · '+p.architect);
 line(specs,'span',published?p.type+' · '+p.year:t.kind);
 line(d,'p',published?({pt:'Ponto aproximado da cidade.',en:'Approximate city location.',es:'Ubicación aproximada de la ciudad.'})[locale]:t.approx,'subtle');
 const learning=published?({pt:'Aprendizados',en:'Lessons learned',es:'Aprendizajes'})[locale]:t.learning;
 const sections=[[t.context,published?p.context:t.contextText],[t.decisions,projectDecision(p)],[learning,published?p.learning:t.learningText]];
 for(const [heading,text] of sections){if(text){line(d,'h2',heading);line(d,'p',text);}}
 if(!published)line(d,'p',t.demo,'notice');
}
function studioPage(p){
 const t=ui[locale],d=$('detail'),published=isPublished(p);
 d.replaceChildren();
 button(d,t.backProject,()=>{
  if(history.state?.from===`#project/${p.ix}`)history.back();
  else{history.replaceState({atlas:true},'',`#project/${p.ix}`);renderRoute();}
 });
 line(d,'p',published?projectTag(p):t.studio,'eyebrow');
 line(d,'h1',p.studio);
 line(d,'p',published?p.architect:t.studioText);
 line(d,'h2',published?({pt:'Obras',en:'Projects',es:'Obras'})[locale]:t.works);
 for(const project of catalog.filter(item=>item.studio===p.studio))button(d,project.name,()=>navigate('project',project));
}
function backExplore(){if(history.state?.from==='#explore')history.back();else{history.replaceState({atlas:true},'','#explore');renderRoute();}}
window.addEventListener('popstate',renderRoute);
$('home').onclick=e=>{e.preventDefault();history.replaceState(null,'',location.pathname);renderRoute();};
$('search').addEventListener('submit',e=>{e.preventDefault();hasSearch=true;shown=find($('query').value);results();if(shown.length){openExplorer();locate(shown[0]);if(shown.length===1)openCard(shown[0]);}else schedule();});
function language(key){locale=key;const t=copy[key],u=ui[key];document.documentElement.lang={pt:'pt-BR',en:'en',es:'es'}[key];document.title=t.brand;for(const id of ['brand','title','label','foot'])$(id).textContent=t[id==='foot'?'demo':id];$('kicker').textContent=t.kicker;$('submit').textContent=t.button.replace('→','>');$('query').placeholder=t.example;$('mapCaption').textContent=({pt:'Arraste ou aproxime para explorar',en:'Drag or zoom in to explore',es:'Arrastra o acerca para explorar'})[key];globeTrigger.setAttribute('aria-label',u.explore);$('exploreTitle').textContent=u.explore;$('exit').textContent=u.exit;$('mapHelp').textContent=u.help;$('plus').setAttribute('aria-label',u.zoomIn);$('minus').setAttribute('aria-label',u.zoomOut);surface.setAttribute('aria-label',u.explore);for(const btn of document.querySelectorAll('nav button'))btn.setAttribute('aria-pressed',String(btn.dataset.lang===key));results();if(exploring){renderMap();if(selected)openCard(selected);}if(!$('detail').hidden)renderRoute();
 const pilotStatus=$('pilotStatus');
 pilotStatus.replaceChildren();
 const labels={
  pt:['Piloto por convite','Preparar ficha de obra','Exemplos fictícios'],
  en:['Invitation pilot','Prepare a project submission','Fictional examples'],
  es:['Piloto por invitación','Preparar ficha de obra','Ejemplos ficticios']
 }[key];
 pilotStatus.append(labels[0]+(publishedProjects.length?'':' · '+labels[2])+' · ');
 const submission=line(pilotStatus,'a',labels[1]);submission.href='pilot.html';
 $('granja').hidden=publishedProjects.length>0;
}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>language(b.dataset.lang));const resize=new ResizeObserver(()=>{
 if(exploring){
  fitExplorerSphere();
  liveMap?.resize();
  renderMap();
 }else if(planet.parentElement===slot&&liveMap){
  liveMap.resize();
  liveMap.setZoom(globeZoom(diameter(slot)));
 }
});
resize.observe(surface);
resize.observe(slot);
language('pt');
schedule();
renderRoute();
openLiveMap();
