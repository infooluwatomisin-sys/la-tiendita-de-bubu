'use strict';
const $ = selector => document.querySelector(selector);
const data = [
  { id: 'oso', name: 'Osito Miel', size: 30, price: '$12.990', state: 'taken' },
  { id: 'dino', name: 'Dino Pistacho', size: 25, price: '$9.990', state: 'open' },
  { id: 'nube', name: 'Conejita Nube', size: 32, price: '$14.990', state: 'open' }
];
const saved = new Set();
let layout = 'a';
let filter = 'all';
const icon = key => '<svg aria-hidden="true"><use href="#'+key+'"/></svg>';
const photo = item => '<span class="photo '+item.id+'" role="img" aria-label="'+ item.name +'"></span>';
const popup = $('#popup');
const copy = $('#dialog-copy');
function show(content) {
  copy.innerHTML = content;
  if (!popup.open) popup.showModal();
  popup.scrollTop = 0;
  $('.close').focus({preventScroll:true});
}
function showSaved() {
  const list = data.filter(p => saved.has(p.id));
  const info = list.map(p => '<div class="row"><button class="mini-item" data-item="'+p.id+'">'+photo(p)+'<span>'+p.name+'<small>'+p.size+' cm · '+p.price+'</small></span></button><button class="remove" data-save="'+p.id+'" aria-label="Quitar '+p.name+'">'+icon('close')+'</button></div>').join('');
  show('<div class="kicker">La Tiendita de Bubu</div><h2 id="dialog-name">Guardados</h2>'+(info || '<p>Marca el corazón de un peluche para guardarlo aquí.</p>')+'<button class="primary" data-back>Ver peluches '+icon('arrow')+'</button>');
}
function showOrder(p) {
  const reserved = layout==='b' && p.state==='taken';
  const detail = '<div class="kicker">La Tiendita de Bubu</div><div class="product">'+ photo(p)+'<div><h2 id="dialog-name">'+p.name+'</h2><p>'+p.size+' cm · '+p.price+'</p></div></div>';
  if (reserved) {
    show(detail+'<p>Este peluche está reservado. Puedes ver los que siguen disponibles para el próximo despacho.</p><button class="primary" data-available>Ver disponibles '+icon('arrow')+'</button>');
    return;
  }
  show(detail+'<p class="when">Elige el día de despacho</p><div class="choices" role="group" aria-label="Día de despacho"><button data-day="jueves" aria-pressed="true">Jueves</button><button data-day="viernes" aria-pressed="false">Viernes</button></div><div class="example"><strong>'+icon('chat')+' Ejemplo de pedido por WhatsApp</strong><p class="message" aria-live="polite"></p><p class="answer">¡Sí! ¿A qué comuna lo enviamos?</p></div><p class="fine">Esta demostración no envía mensajes ni reserva productos.</p><button class="primary" data-back>Seguir viendo peluches '+icon('arrow')+'</button>');
  $('.message').textContent = 'Me interesa '+(p.id==='nube'?'la ':'el ')+p.name+' de '+p.size+' cm a '+p.price+'. ¿Está disponible para el despacho del jueves?';
}
function render(){
  const b=layout==='b';
  document.body.dataset.layout=layout;
  $('.hero').hidden=b;
  $('#all').hidden=b;
  $('.filters').hidden=!b;
  $('#stockline').hidden=!b;
  $('#catalog-heading').textContent=b?'Peluches del live':'Favoritos de Bubu';
  document.querySelectorAll('.switch button').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.layoutChoice===layout)));
  document.querySelectorAll('[data-filter]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.filter===filter)));
  $('#counter').textContent=saved.size;
  $('#liked').setAttribute('aria-label','Peluches guardados, '+saved.size);
  let items=b?[data[1],data[2],data[0]]:data;
  if (filter!=='all') items=items.filter(p=>p.state===filter);
  $('#cards').innerHTML=items.map(p=>{
    const taken=b && p.state==='taken';
    const name='<h3>'+p.name+'</h3>';
    const status=b?'<span class="status '+p.state+'">'+(taken?'Reservado':'Disponible')+'</span>':'';
    return '<article class="toy"><button class="imagebtn" aria-label="Ver '+p.name+'" data-item="'+p.id+'">'+photo(p)+'</button>'+
      '<button data-save="'+p.id+'" aria-pressed="'+saved.has(p.id)+'" class="save" aria-label="Guardar '+p.name+'">'+icon('heart')+'</button>'+
      '<div class="info">'+status+'<div class="caption">'+name+'<strong>'+p.price+'</strong></div><span class="measure">Altura de '+p.size+' cm</span>'+
      (taken?'<button class="other inline" data-available>Ver otros peluches '+icon('arrow')+'</button>':'<button class="order" data-item="'+p.id+'">'+icon('chat')+'Pedir por WhatsApp</button>')+'</div></article>';
  }).join('');
}
document.addEventListener('click',event=>{
  const btn=event.target.closest('button');
  if(!btn) return;
  const d=btn.dataset;
  if (d.layoutChoice) {
    layout=d.layoutChoice;
    filter='all';
    render();
    if(location.hash) history.replaceState(null,'',location.pathname+location.search);
    window.scrollTo({top:0,behavior:'instant'});
    if(!btn.closest('.switch')) $('.switch [aria-pressed="true"]').focus({preventScroll:true});
  } else if (d.save) {
    if(saved.has(d.save)) saved.delete(d.save); else saved.add(d.save);
    const heart=document.querySelector('.toy [data-save="'+d.save+'"]');
    if(heart) heart.setAttribute('aria-pressed', String(saved.has(d.save)));
    $('#counter').textContent=saved.size;
    $('#liked').setAttribute('aria-label','Peluches guardados, '+saved.size);
    if (popup.open) showSaved();
  } else if (d.item) {
    showOrder(data.find(p=>p.id===d.item));
  } else if (d.filter) {
    filter=d.filter;
    render();
  } else if (d.day) {
    document.querySelectorAll('[data-day]').forEach(el=>el.setAttribute('aria-pressed',String(el===btn)));
    const m=$('.message');
    m.textContent=m.textContent.replace(/jueves|viernes/,d.day);
  } else if (btn.id==='liked') {
    showSaved();
  } else if (btn.matches('.close')) {
    popup.close();
  } else if (btn.matches('[data-available],[data-back]')) {
    if(popup.open) popup.close();
    if(btn.matches('[data-available]')) { filter='open'; render(); }
    $('#peluches').scrollIntoView();
  }
});
popup.addEventListener('click',e=>{
  const r=popup.getBoundingClientRect();
  if (e.target===popup && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) popup.close();
});
render();
