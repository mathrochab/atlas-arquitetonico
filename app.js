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
const maxZoom = publishedProjects.length ? 2.5 : 6;
let zoom=1,exploring=false,selected=null,returnFocus=null,galleryIndex=0,cityKey='',lastPin=null;
const modal=$('explorer'),surface=$('mapSurface'),world=$('world'),wc=world.getContext('2d');
const cities={granja:{lat:-3.12,lon:-40.83,x:3166,y:4167,label:'Granja, Ceará · Brasil'},fortaleza:{lat:-3.73,lon:-38.53,x:3219,y:4180,label:'Fortaleza, Ceará · Brasil'}};
function marker(lon,lat,big){const point=project(lon,lat);if(!point)return;ctx.beginPath();ctx.arc(point.x,point.y,big?6:3,0,Math.PI*2);ctx.fillStyle='#aa512d';ctx.fill();ctx.strokeStyle='#fff8e9';ctx.lineWidth=1;ctx.stroke();}
function project(lon,lat){const [ll,bb]=center.map(x=>x*r),b=lat*r,l=lon*r-ll,c=Math.cos(b),s=Math.sin(b),ct=Math.cos(bb),st=Math.sin(bb),z=st*s+ct*c*Math.cos(l);if(z<0)return null;return{x:half+rad*c*Math.sin(l),y:half-rad*(ct*s-st*c*Math.cos(l))};}
const decor=[[-74,41],[-71,37],[-1,51],[-9,43],[-7,38],[2,42],[-40.83,-3.12],[-38.5,-13],[-46.6,-23.5]];
function paint(){pending=false;const k=center[0]*r,sp=Math.sin(center[1]*r),cp=Math.cos(center[1]*r);
 for(let j=0;j<count;j+=4){const i=geom[j],x=geom[j+1],y=geom[j+2],z=geom[j+3],lat=Math.asin(y*cp+z*sp)/r,lon=((Math.atan2(x,z*cp-y*sp)+k)/r+540)%360-180;const xx=Math.min(1439,Math.floor((lon+180)*4)),yy=Math.max(0,Math.min(719,Math.floor((90-lat)*4))),land=texture&&texture[4*(yy*1440+xx)]>127,grid=Math.min(Math.abs(lon-30*Math.round(lon/30))*Math.max(.22,Math.cos(lat*r)),Math.abs(lat-30*Math.round(lat/30)))<.13,light=Math.max(-10,8*(-x+y)+z*3)-(grid?13:0);D[i]=(land?174:231)+light;D[i+1]=(land?186:233)+light;D[i+2]=(land?162:218)+light;D[i+3]=255;}
 ctx.putImageData(pix,0,0);ctx.beginPath();ctx.arc(half,half,rad,0,Math.PI*2);ctx.strokeStyle='#646d5d';ctx.lineWidth=1;ctx.stroke();wc.clearRect(0,0,n,n);wc.drawImage(cv,0,0);if(!hasSearch&&!publishedProjects.length){for(const [x,y] of decor)marker(x,y,false);}else{for(const p of hasSearch?shown:publishedProjects)marker(p.lon,p.lat,true);}
 if(exploring)renderMap();
}
function schedule(){if(!pending){pending=true;requestAnimationFrame(paint);}}
function setCenter(l,b){center=[((l+540)%360)-180,Math.max(-85,Math.min(85,b))];schedule();}
const normal=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ');
const stop=new Set('projeto projetos project projects proyecto proyectos em en in de do da of the a o para for com con with'.split(' '));
function find(q){const words=normal(q).split(/\s+/).filter(x=>x&&!stop.has(x));return catalog.filter(p=>{const description=isPublished(p)?[p.type,p.context,p.decisions,p.learning].join(' '):Object.values(copy).map(t=>t.plans[p.ix]).join(' ');const hay=normal([p.name,p.loc,p.studio,p.architect,p.tags,description].join(' '));return words.every(w=>hay.includes(w));});}
function line(node,tag,txt,cls){const v=document.createElement(tag);v.textContent=txt;if(cls)v.className=cls;node.append(v);return v;}
function button(node,txt,action,cls='light'){const b=line(node,'button',txt,cls);b.type='button';b.onclick=action;return b;}
function results(){const box=$('results');box.replaceChildren();if(!hasSearch)return;if(!shown.length){line(box,'p',ui[locale].empty,'subtle');return;}line(box,'p',shown.length+' · '+projectTag(shown[0]),'eyebrow');shown.forEach(p=>{const b=button(box,'',()=>{openExplorer();locate(p,4);openCard(p);},'');line(b,'strong',p.name);line(b,'span',p.loc,'subtle');});}
function openExplorer(){if(exploring)return;const origin=cv.getBoundingClientRect();if(!$('detail').contains(document.activeElement))returnFocus=document.activeElement;exploring=true;intro=true;$('intro').classList.add('used');cv.setAttribute('aria-expanded','true');modal.showModal();document.body.classList.add('exploring');schedule();requestAnimationFrame(()=>{renderMap();growGlobe(origin);surface.focus();});if(!location.hash)history.pushState({atlas:true},'', '#explore');}
// Animate the sphere itself from its landing position; keep the overlay stationary.
let entryAnimations=[];
function growGlobe(origin){
 entryAnimations.forEach(a=>a.cancel());entryAnimations=[];
 if(zoom>=3.5||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const target=world.getBoundingClientRect(),dx=origin.left+origin.width/2-target.left-target.width/2,dy=origin.top+origin.height/2-target.top-target.height/2;
 const timing={duration:620,easing:'cubic-bezier(.22,.75,.2,1)'};
 const frame=world.style.transform;
 entryAnimations.push(world.animate([{transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(${origin.width/world.clientWidth})`},{transform:frame}],timing));
 entryAnimations.push($('pins').animate([{transform:`translate(${dx}px,${dy}px) scale(${origin.width/target.width})`},{transform:'none'}],timing));
 Promise.all(entryAnimations.map(a=>a.finished)).then(()=>{if(exploring)renderMap();}).catch(()=>{});
}
function finishEntry(){entryAnimations.forEach(a=>a.finish());}
function closeCard(restore=true){$('projectCard').hidden=true;selected=null;if(restore){if(lastPin?.isConnected&&!lastPin.hidden)lastPin.focus();else surface.focus();}}
function closeExplorer(historyBack=true){if(!exploring)return;closeCard(false);exploring=false;modal.close();document.body.classList.remove('exploring');$('intro').classList.remove('used');cv.setAttribute('aria-expanded','false');$('tooltip').hidden=true;if(historyBack&&location.hash==='#explore')history.replaceState(null,'',location.pathname+location.search);returnFocus?.focus();}
$('exit').onclick=()=>closeExplorer();modal.addEventListener('cancel',e=>{e.preventDefault();if(!$('projectCard').hidden)closeCard();else closeExplorer();});
cv.addEventListener('pointerdown',e=>{if(e.button!==0)return;openExplorer();pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});surface.setPointerCapture(e.pointerId);});cv.addEventListener('click',()=>openExplorer());
cv.addEventListener('wheel',e=>{e.preventDefault();openExplorer();setZoom(zoom+(e.deltaY<0?.5:-.5));},{passive:false});cv.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();openExplorer();}});
function nearestCity(){return Math.abs(center[0]-cities.fortaleza.lon)<1.2&&Math.abs(center[1]-cities.fortaleza.lat)<1.2?'fortaleza':'granja';}
function setZoom(value){finishEntry();const old=zoom;zoom=Math.max(1,Math.min(maxZoom,value));if(old<3.5&&zoom>=3.5){cityKey=nearestCity();setCenter(cities[cityKey].lon,cities[cityKey].lat);$('announcement').textContent=ui[locale].city+': '+cities[cityKey].label;}renderMap();}
function locate(p,z=4){finishEntry();cityKey=isPublished(p)?'':p.ix===2?'fortaleza':'granja';zoom=Math.min(z,maxZoom);setCenter(p.lon,p.lat);renderMap();}
function merc(lon,lat){return{x:(lon+180)/360*8192*256,y:(1-Math.asinh(Math.tan(lat*r))/Math.PI)/2*8192*256};}
function loadCity(key){const map=$('cityMap');map.replaceChildren();const c=cities[key];for(let x=0;x<3;x++)for(let y=0;y<3;y++){const img=new Image();img.src=`assets/${key}-${x}-${y}.png`;img.alt='';img.draggable=false;img.dataset.x=x;img.dataset.y=y;map.append(img);}map.dataset.city=key;}
function renderMap(){const w=surface.clientWidth,h=surface.clientHeight;if(!w||!h)return;const near=zoom>=3.5,fade=Math.max(0,Math.min(1,(zoom-3.5)*2)),scale=1+(zoom-1)*.38;world.style.transform=`translate(-50%,-50%) scale(${scale})`;world.style.opacity=String(1-fade);world.style.maskImage=zoom>2?'radial-gradient(circle,black 48%,transparent 71%)':'none';$('cityMap').style.opacity=String(fade);$('zoomValue').textContent=zoom.toFixed(1)+'×';$('minus').disabled=zoom<=1;$('plus').disabled=zoom>=maxZoom;
 let cp,cs,c;if(near){cityKey=cityKey||nearestCity();c=cities[cityKey];if($('cityMap').dataset.city!==cityKey)loadCity(cityKey);cp=merc(center[0],center[1]);cs=.7+(zoom-3.5)*.35;const maxX=Math.max(0,384-w/(2*cs)),maxY=Math.max(0,384-h/(2*cs));const origin={x:(c.x+.5)*256,y:(c.y+.5)*256};cp.x=Math.max(origin.x-maxX,Math.min(origin.x+maxX,cp.x));cp.y=Math.max(origin.y-maxY,Math.min(origin.y+maxY,cp.y));for(const tile of $('cityMap').children){tile.style.width=tile.style.height=256*cs+'px';tile.style.left=w/2+(((c.x-1)+Number(tile.dataset.x))*256-cp.x)*cs+'px';tile.style.top=h/2+(((c.y-1)+Number(tile.dataset.y))*256-cp.y)*cs+'px';}}
 $('place').textContent=near?c.label:publishedProjects.length?projectTag(catalog[0]):({pt:'Globo mundial · mapas locais: Granja / Fortaleza',en:'World globe · local maps: Granja / Fortaleza',es:'Globo mundial · mapas locales: Granja / Fortaleza'})[locale];$('attribution').replaceChildren();if(fade>0){const a=line($('attribution'),'a','© OpenStreetMap contributors · ODbL');a.href='https://www.openstreetmap.org/copyright';a.target='_blank';a.rel='noreferrer';}else $('attribution').textContent='Natural Earth · '+projectTag(catalog[0]);
 const list=hasSearch?shown:catalog;const pins=$('pins');for(const old of [...pins.children])if(!list.some(p=>String(p.ix)===old.dataset.id))old.remove();for(const p of list){let x,y;if(near){if((p.ix===2?'fortaleza':'granja')!==cityKey){pins.querySelector(`[data-id="${p.ix}"]`)?.remove();continue;}const pp=merc(p.lon,p.lat);x=w/2+(pp.x-cp.x)*cs;y=h/2+(pp.y-cp.y)*cs;}else{const pp=project(p.lon,p.lat);if(!pp){pins.querySelector(`[data-id="${p.ix}"]`)?.remove();continue;}const size=world.getBoundingClientRect().width;x=w/2+(pp.x/n-.5)*size;y=h/2+(pp.y/n-.5)*size;}
 let pin=pins.querySelector(`[data-id="${p.ix}"]`);if(!pin){pin=button(pins,'',()=>{lastPin=pin;if(zoom<3.5)locate(p,4);openCard(p);},'pin');pin.dataset.id=p.ix;pin.onmouseenter=()=>showTip(p,pin);pin.onfocus=()=>showTip(p,pin);pin.onmouseleave=()=>{$('tooltip').hidden=true;};pin.onblur=()=>{$('tooltip').hidden=true;};}pin.setAttribute('aria-label',ui[locale].pin+' '+p.name+' · '+p.loc+' · '+projectTag(p));pin.style.left=x+'px';pin.style.top=y+'px';pin.hidden=x<10||x>w-10||y<10||y>h-10;
 }
}
function showTip(p,pin){if(!$('projectCard').hidden)return;const tip=$('tooltip');tip.replaceChildren();line(tip,'strong',p.name);line(tip,'span',p.loc);line(tip,'span',projectDecision(p));line(tip,'span',projectTag(p),'subtle');const rect=pin.getBoundingClientRect(),dr=modal.getBoundingClientRect();tip.hidden=false;tip.style.left=Math.max(8,Math.min(modal.clientWidth-tip.offsetWidth-8,rect.left-dr.left+30))+'px';tip.style.top=Math.max(80,Math.min(modal.clientHeight-tip.offsetHeight-125,rect.top-dr.top-40))+'px';}
function openCard(p){selected=p;$('tooltip').hidden=true;const card=$('projectCard');card.replaceChildren();card.hidden=false;const head=line(card,'div','','card-head');line(head,'span',projectTag(p),'eyebrow');button(head,'×',()=>closeCard()).setAttribute('aria-label',ui[locale].close);const img=line(card,'img','');const cover=projectPhotos(p)[0];img.src=cover.src;img.alt=cover.alt;line(card,'h2',p.name).id='cardTitle';line(card,'p',p.loc+' · '+p.studio,'subtle');line(card,'p',projectDecision(p));line(card,'p',isPublished(p)?cover.credit:ui[locale].demo,'subtle');button(card,ui[locale].full,()=>navigate('project',p),'primary');card.querySelector('button').focus();}
$('plus').onclick=()=>setZoom(zoom+.5);$('minus').onclick=()=>setZoom(zoom-.5);$('granja').onclick=()=>{hasSearch=false;locate(projects[0],4);closeCard(false);surface.focus();};
const pointers=new Map();let lastDistance=null,moved=false;
surface.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});surface.setPointerCapture(e.pointerId);surface.classList.add('drag');moved=false;});
surface.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;finishEntry();const prev=pointers.get(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){const [a,b]=[...pointers.values()],distance=Math.hypot(a.x-b.x,a.y-b.y);if(lastDistance)setZoom(zoom+(distance-lastDistance)/100);lastDistance=distance;return;}const speed=zoom>=3.5?.00018/(.7+(zoom-3.5)*.35):150/surface.clientWidth/zoom;moved=true;setCenter(center[0]-(e.clientX-prev.x)*speed,center[1]+(e.clientY-prev.y)*speed);$('tooltip').hidden=true;});
function endPointer(e){pointers.delete(e.pointerId);lastDistance=null;if(!pointers.size)surface.classList.remove('drag');}surface.addEventListener('pointerup',endPointer);surface.addEventListener('pointercancel',endPointer);surface.addEventListener('lostpointercapture',endPointer);
surface.addEventListener('wheel',e=>{e.preventDefault();setZoom(zoom+(e.deltaY<0?.2:-.2));},{passive:false});
surface.addEventListener('keydown',e=>{if(e.target!==surface)return;const step=zoom>=3.5?.008:8;const d={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,step],ArrowDown:[0,-step]}[e.key];if(d){e.preventDefault();setCenter(center[0]+d[0],center[1]+d[1]);}if(['+','=','-','_'].includes(e.key)){e.preventDefault();setZoom(zoom+(e.key==='-'||e.key==='_'?-.5:.5));}});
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
$('search').addEventListener('submit',e=>{e.preventDefault();hasSearch=true;shown=find($('query').value);results();if(shown.length){openExplorer();locate(shown[0],4);if(shown.length===1)openCard(shown[0]);}else schedule();});
function language(key){locale=key;const t=copy[key],u=ui[key];document.documentElement.lang={pt:'pt-BR',en:'en',es:'es'}[key];document.title=t.brand;for(const id of ['brand','title','label','foot'])$(id).textContent=t[id==='foot'?'demo':id];$('kicker').textContent=t.kicker;$('submit').textContent=t.button.replace('→','>');$('query').placeholder=t.example;$('mapCaption').textContent=({pt:'Arraste ou aproxime para explorar',en:'Drag or zoom in to explore',es:'Arrastra o acerca para explorar'})[key];cv.setAttribute('aria-label',u.explore);$('exploreTitle').textContent=u.explore;$('exit').textContent=u.exit;$('mapHelp').textContent=u.help;$('plus').setAttribute('aria-label',u.zoomIn);$('minus').setAttribute('aria-label',u.zoomOut);surface.setAttribute('aria-label',u.explore);for(const btn of document.querySelectorAll('nav button'))btn.setAttribute('aria-pressed',String(btn.dataset.lang===key));results();if(exploring){renderMap();if(selected)openCard(selected);}if(!$('detail').hidden)renderRoute();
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
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>language(b.dataset.lang));new ResizeObserver(()=>{if(exploring)renderMap();}).observe(surface);language('pt');schedule();renderRoute();
