'use strict';
// Catálogo ilustrativo. Las consultas se preparan únicamente en este dispositivo.
const toys = [
  ['nube','Conejita Nube',32,14990,'Coneja de orejas largas con un lazo rosa y pelaje color crema.','conejo conejita rosa orejas',true],
  ['dino','Dino Pistacho',25,9990,'Un dinosaurio verde de pancita clara y pequeñas crestas de peluche.','dinosaurio verde',true],
  ['capi','Capi Mandarina',28,13990,'Un capibara de mirada tranquila con una mandarina sobre la cabeza.','capibara carpincho naranja',true],
  ['oso','Osito Miel',30,12990,'Un clásico osito color miel con un lazo de cuadros y patitas redondas.','oso marrón cafe',false],
  ['panda','Panda Bambú',26,11990,'Panda blanco y negro con una ramita de bambú entre sus patas.','oso blanco negro',true],
  ['gato','Michi Frutilla',24,10990,'Gatito blanco con una capucha de frutilla y un lazo rojo.','fresa gatito gato rojo',true],
  ['perro','Perrito Canela',29,14990,'Cachorro de orejas color caramelo con un lazo rosa al cuello.','perro cachorro',true],
  ['ajolote','Ajolote Rosita',23,9990,'Ajolote rosado de sonrisa bordada y branquias de peluche.','axolote rosa rosado',false]
].map(([id,name,cm,price,bio,tags,open])=>({id,name,cm,price,bio,tags,open}));
const $=s=>document.querySelector(s);
const all=s=>Array.from(document.querySelectorAll(s));
const lookup=id=>toys.find(t=>t.id===id);
const clp=n=>'$'+n.toLocaleString('es-CL');
const ico=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const portrait=t=>'<span role="img" aria-label="'+t.name+'" class="portrait '+t.id+'"></span>';
const dialog=$('#panel'), inside=$('#inside');
const fromDisk=key=>{try{const data=JSON.parse(localStorage.getItem('bubu:'+key));return Array.isArray(data)?data:[]}catch{return []}};
const favs=new Set(fromDisk('favs').filter(id=>lookup(id)));
const cart=new Map(fromDisk('bag').filter(v=>Array.isArray(v)&&lookup(v[0])?.open&&Number.isInteger(v[1])&&v[1]>0&&v[1]<=10));
let offset=0,filter='all',day='jueves';
const total=()=>[...cart].reduce((acc,[id,n])=>acc+n*lookup(id).price,0);
const count=()=>[...cart.values()].reduce((sum,v)=>sum+v,0);
function update(){
  try {
    localStorage.setItem('bubu:favs',JSON.stringify([...favs]));
    localStorage.setItem('bubu:bag',JSON.stringify([...cart]));
  } catch { /* Retain the current session if storage is blocked. */ }
  $('#bag-count').textContent=count();
  $('#saved-count').textContent=favs.size;
  $('#saved-count').hidden=!favs.size;
  all('[data-fav]').forEach(b=>{
    const id=b.dataset.fav;
    b.setAttribute('aria-pressed',String(favs.has(id)));
    b.setAttribute('aria-label',(favs.has(id)?'Quitar de favoritos a ':'Guardar en favoritos a ')+lookup(id).name);
  });
}
function heart(t){
  return '<button class="circle save" data-fav="'+t.id+'" aria-label="Guardar en favoritos a '+t.name+'" aria-pressed="'+favs.has(t.id)+'">'+ico('heart')+'</button>';
}
function card(t){
  return '<article class="card"><button data-view="'+t.id+'" class="see" aria-label="Ver '+t.name+'">'+portrait(t)+'</button>'+heart(t)+
    (!t.open?'<span class="tag">Reservado</span>':'')+
    '<div class="caption"><div><button class="name" data-view="'+t.id+'">'+t.name+'</button><span class="cm">'+t.cm+' cm</span><strong>'+clp(t.price)+'</strong></div>'+
    (t.open?'<button class="circle quick" data-add="'+t.id+'" aria-label="Agregar '+t.name+' a la bolsa">'+ico('add')+'</button>':'')+'</div></article>';
}
function picks(){ $('#picks').innerHTML=Array.from({length:4},(_,i)=>card(toys[(offset+i)%toys.length])).join(''); }
function products(){
  const sorted=toys.filter(t=>filter==='all'||(filter==='open')===t.open);
  const comp={low:(a,b)=>a.price-b.price,high:(a,b)=>b.price-a.price,small:(a,b)=>a.cm-b.cm}[$('#sort').value];
  if(comp)sorted.sort(comp);
  $('#items').innerHTML=sorted.map(card).join('');
  all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
}
let renderedURL;
function route(){
  renderedURL=location.href;
  if (dialog.open) dialog.close();
  const link=location.hash || ({'/para-bubu':'#para-bubu','/peluches':'#peluches'}[location.pathname] ?? '#inicio');
  const isShop=link==='#peluches';
  const forBubu=['#para-bubu','#planes','#ejemplo'].includes(link);
  $('#para-bubu').hidden=!forBubu;
  $('#home').hidden=isShop||forBubu;
  $('#como-comprar').hidden=forBubu;
  $('#envios').hidden=forBubu;
  $('#shop').hidden=!isShop;
  all('.nav nav a').forEach(a=>{if(a.hash===(forBubu?'#para-bubu':link))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  if(isShop){filter='all';$('#sort').value='popular';products()}
  document.title=(forBubu?'Para Bubu':isShop?'Peluches':'Inicio')+' · La Tiendita de Bubu';
  if(['#envios','#como-comprar','#planes','#ejemplo'].includes(link)) $(link).scrollIntoView({behavior:'instant'});
  else window.scrollTo({top:0,behavior:'instant'});
}
function show(kind,title,html){
  dialog.className=kind;
  inside.innerHTML='<h2 id="panel-title" tabindex="-1">'+title+'</h2>'+html;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  $('#panel-title').focus({preventScroll:true});
}
const more='<a class="cta" href="#peluches">Explorar peluches '+ico('arrow')+'</a>';
function list(items,bag=false){
  return items.map(t=>'<div class="row"><button data-view="'+t.id+'" class="row-name">'+portrait(t)+'<span>'+t.name+'<small>'+t.cm+' cm · '+(t.open?clp(t.price):'Reservado')+'</small></span></button>'+
    (bag?'<div class="quantity"><button data-minus="'+t.id+'" aria-label="Quitar una unidad de '+t.name+'">'+ico('subtract')+'</button><b>'+cart.get(t.id)+'</b><button data-more="'+t.id+'" aria-label="Agregar una unidad de '+t.name+'" '+(cart.get(t.id)>=10?'disabled':'')+'>'+ico('add')+'</button></div>':heart(t))+'</div>').join('');
}
function saved(){
  const items=toys.filter(t=>favs.has(t.id));
  show('saved','Mis favoritos',items.length?list(items)+'<a href="#peluches" class="back">Ver todos los peluches '+ico('arrow')+'</a>':'<p>Toca el corazón de un peluche para guardarlo aquí.</p>'+more);
}
function bag(){
  show('cart','Mi bolsa',cart.size?list([...cart.keys()].map(lookup),true)+
    '<div class="total"><span>Subtotal</span><b>'+clp(total())+' CLP</b></div><p class="muted">Bolsa de ejemplo. El envío depende de tu comuna.</p>'+
    '<button class="cta" data-do="preview">'+ico('phone')+' Vista previa de WhatsApp</button><button class="back" data-do="close">Seguir comprando</button>':
    '<p>Tu bolsa está vacía. Elige un peluche para empezar.</p>'+more);
}
function product(t){
  show('detail',t.name,'<div class="big">'+portrait(t)+heart(t)+'</div>'+
    '<div class="value"><strong>'+clp(t.price)+' CLP</strong><span>'+t.cm+' cm</span></div>'+
    '<p>'+t.bio+'</p><p class="stock '+(t.open?'':'taken')+'">'+(t.open?'Disponible':'Reservado')+'</p>'+
    (t.open?'<button class="cta" data-add="'+t.id+'">'+ico('bag')+(cart.get(t.id)>=10?'Ver mi bolsa':'Agregar a la bolsa')+'</button>':'<button class="cta" data-do="available">Ver peluches disponibles '+ico('arrow')+'</button>')+
    '<p class="muted">Imagen, precio y disponibilidad de ejemplo.</p>');
}
function example(){
  show('example','Pedido de ejemplo',$('#ejemplo .conversation').innerHTML+
    '<p class="muted">Esta conversación es de ejemplo. No se envían mensajes ni se reservan productos.</p>'+
    '<button class="cta" data-view="dino">Ver Dino Pistacho '+ico('arrow')+'</button>');
}
function preview(){
  if(!cart.size) return bag();
  show('preview','Tu pedido','<p>Elige un día de despacho para preparar tu mensaje.</p><div class="days" role="group" aria-label="Día de despacho"><button data-day="jueves">Jueves</button><button data-day="viernes">Viernes</button></div>'+
    '<div class="sample"><strong>'+ico('phone')+' Vista previa de WhatsApp</strong><p role="status" id="message"></p></div>'+
    '<div class="total"><span>Subtotal sin envío</span><b>'+clp(total())+' CLP</b></div>'+
    '<p class="muted">Pedido de ejemplo. No se envían mensajes, no se reservan productos y no se realizan cobros.</p><button class="cta" data-do="cart">Volver a la bolsa</button>');
  updateMessage();
}
function updateMessage(){
  all('[data-day]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.day===day)));
  $('#message').textContent='Quisiera pedir estos peluches para el despacho del '+day+'.\n\n'+[...cart].map(([id,n])=>n+' × '+lookup(id).name+' ('+lookup(id).cm+' cm, '+clp(lookup(id).price)+' c/u)').join('\n')+'\n\n¿Me confirman la disponibilidad y el valor del envío?';
}
const normalize=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function results(){
  const q=normalize($('#query').value);
  const matches=toys.filter(t=>normalize(t.name+' '+t.tags+' '+t.cm+' cm').includes(q));
  $('#matches').innerHTML=matches.length?list(matches):'<p>No encontramos ese peluche. Prueba con otro nombre o color.</p>';
}
function search(){
  show('search','Buscar peluches','<label class="searchbox">'+ico('find')+'<input id="query" aria-label="Nombre, color o tamaño" type="search" placeholder="Nombre, color o tamaño" autocomplete="off"></label><div aria-live="polite" id="matches"></div>');
  $('#query').addEventListener('input',results);
  results();$('#query').focus();
}
function menu(){
  show('menu','La Tiendita de Bubu','<nav>'+$('.nav nav').innerHTML+'</nav>');
  all('#inside nav a').forEach(el=>el.removeAttribute('id'));
}
function add(t){
  if(!t.open) return;
  cart.set(t.id,Math.min(10,(cart.get(t.id)||0)+1));
  update();bag();
}
document.addEventListener('click',event=>{
  const a=event.target.closest('a');
  if(a?.hash && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey){
    event.preventDefault();
    if(location.hash===a.hash)route();
    else {history.pushState(null,'','/'+a.hash);route()}
    return;
  }
  const btn=event.target.closest('button');
  if(!btn) return;
  const d=btn.dataset;
  if(d.view) product(lookup(d.view));
  else if(d.filter) {filter=d.filter;products();}
  else if(d.fav){
    if(favs.has(d.fav))favs.delete(d.fav);else favs.add(d.fav);
    update();
    if(dialog.open && dialog.className==='saved')saved();
  }
  else if(d.add) add(lookup(d.add));
  else if(d.minus||d.more){
    const id=d.minus||d.more,n=cart.get(id)+(d.more?1:-1);
    const scroll=dialog.scrollTop;
    if(n<=0)cart.delete(id);else cart.set(id,Math.min(10,n));
    update();bag();dialog.scrollTop=scroll;
    if(n>0){const el=$('[data-'+(d.more?'more':'minus')+'="'+id+'"]');if(el)el.focus({preventScroll:true})}
  }
  else if(d.day){day=d.day;updateMessage();}
  else if(d.do==='next'||d.do==='prev'){
    offset=(offset+(d.do==='prev'?-1:1)+toys.length)%toys.length;picks();
  }else if(d.do==='available'){
    if(location.hash!=='#peluches')history.pushState(null,'','/#peluches');
    route();filter='open';products();
  }else if(d.do==='close')dialog.close();
  else if(d.do)({cart:bag,saved,menu,preview,example,search})[d.do]();
});
dialog.addEventListener('click',event=>{
  const b=dialog.getBoundingClientRect();
  if(event.target===dialog&&(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom))dialog.close();
});
$('#sort').addEventListener('change',products);
window.addEventListener('popstate',route);
window.addEventListener('hashchange',()=>{if(location.href!==renderedURL)route()});
if('scrollRestoration' in history)history.scrollRestoration='manual';
picks();update();route();
