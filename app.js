const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const offline = location.protocol==='file:' || globalThis.PULSO_DEVICE===true;
const dateKey = d => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today = () => dateKey(new Date());
function plusDays(n) { const d=new Date(); d.setDate(d.getDate()+n); return dateKey(d); }
const starter = () => ({
  brand:{name:'Mi negocio',offer:'',audience:'',tone:'Cercano',color:'#789854',image:''},
  ideas:[], videos:[], messages:[], initialized:false
});
let state=starter(), db, page='home', month=new Date(new Date().getFullYear(),new Date().getMonth(),1), config={};
const database = () => new Promise((resolve,reject)=>{
  const r=indexedDB.open('pulso-studio',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('data');
  r.onsuccess=()=>resolve(r.result); r.onerror=()=>reject(r.error);
});
function read(key) { return new Promise((resolve,reject)=>{const r=db.transaction('data').objectStore('data').get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);}); }
function write(key,value) { return new Promise((resolve,reject)=>{const t=db.transaction('data','readwrite');t.objectStore('data').put(value,key);t.oncomplete=resolve;t.onerror=()=>reject(t.error);}); }
const save = () => write('state',state);
let toastTimer;
function toast(message) { const t=$('#toast');t.textContent=message;t.style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.style.display='none',3500); }
function navigate(p) {page=p;render();}
function modal(html) {$('#dialogBody').innerHTML=html; if(!$('#dialog').open) $('#dialog').showModal();}
function closeModal() {$('#dialog').close();}
const modalHead = title => '<div class="dialog-head"><h2>'+esc(title)+'</h2><button class="close" data-action="close" aria-label="Cerrar">×</button></div>';
function fallbackIdeas(request='',monthly=false) {
  const b=state.brand, name=b.name, offer=b.offer || 'lo que hacemos', audience=b.audience || 'nuestros clientes';
  const subject=request.trim() ? request.trim().slice(0,90) : offer;
  const entries=[
    ['El detalle detrás de '+subject,'Mostrá lo que suele pasar desapercibido.','¿Qué hay detrás de '+offer+'? En '+name+' cuidamos cada detalle del proceso. Hoy te mostramos cómo trabajamos y qué podés esperar cuando nos elegís. Mirá de cerca lo que hacemos y contanos qué te gustaría conocer.','Proceso y detalles'],
    ['Antes de elegir '+offer,'Una guía breve para tomar una decisión.','Si estás buscando '+offer+', hay algunas preguntas que vale la pena hacer. ¿Qué incluye? ¿Cómo se adapta a lo que necesitás? En '+name+' te ayudamos a encontrar la opción adecuada. Escribinos y conversemos sobre tu idea.','Guía visual'],
    ['Conocé '+name,'Presentá tu propuesta a quienes todavía no te conocen.','Somos '+name+' y trabajamos para '+audience+'. Nos dedicamos a '+offer+'. Queremos que conozcas nuestra propuesta y que puedas consultarnos cuando lo necesites. Si querés saber más, escribinos. Nos encantará conocer lo que estás buscando.','Presentación de marca']
  ];
  if(monthly) entries.push(
    ['Preguntas sobre '+offer,'Respondé una duda frecuente.','¿Tenés preguntas sobre '+offer+'? En '+name+' podemos contarte cómo trabajamos y qué opciones existen. Dejanos tu consulta y te ayudamos a entender los próximos pasos.','Preguntas y respuestas'],
    ['Así trabajamos en '+name,'Hacé visible tu proceso.','En '+name+' creemos que conocer el proceso ayuda a elegir. Hoy te invitamos a descubrir cómo abordamos '+offer+'. Si querés conocer cada paso, escribinos y te contamos más.','Proceso'],
    ['Una idea para tu próximo proyecto','Abrí una conversación con tu público.','¿Estás pensando en tu próximo proyecto? Si necesitás '+offer+', podemos conversar sobre lo que buscás. Contanos tu idea y descubrí cómo '+name+' puede acompañarte.','Inspiración'],
    ['Lo que tenés que saber de '+offer,'Compartí información útil antes de la compra.','Antes de decidir sobre '+offer+', pensá qué necesitás y qué preguntas querés resolver. En '+name+' estamos para orientarte. Guardá esta idea y escribinos cuando quieras conversar.','Consejos'],
    ['Tu consulta, paso a paso','Mostrá cómo empezar a trabajar con tu marca.','¿Cómo empezás con '+name+'? Contanos qué estás buscando y cuáles son tus prioridades. A partir de ahí podemos conversar sobre '+offer+' y definir juntos el próximo paso. Escribinos para comenzar.','Llamado a la acción']
  );
  return entries.map((e,i)=>({id:uid(),title:e[0].slice(0,110),hook:e[1],script:e[2],caption:e[1]+' Consultá a '+name+' para conocer más.',tags:'#'+name.replace(/\W/g,'')+' #Emprendedores',visual:e[3],date:plusDays(i*3+1),status:'Propuesta'}));
}
function ideaCard(i) {
  return '<article class="card idea-card"><span class="tag">'+esc(i.status || 'Propuesta')+'</span><h3>'+esc(i.title)+'</h3><p>'+esc(i.hook)+'</p><small class="muted">'+esc(i.date || '')+' · 9:16</small><button class="secondary" data-action="idea" data-id="'+esc(i.id)+'">Ver propuesta ↗</button></article>';
}
function render() {
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
  const names={home:'Inicio',studio:'Estudio IA',editor:'Editor de video',calendar:'Calendario',library:'Mis videos',brand:'Mi marca'};
  $('#crumb').textContent='Estudio / '+names[page]; $('#sideBrand').textContent=state.brand.name;
  const c=$('#content');
  if(page==='home') {
    const recent=state.ideas.slice(0,3);
    c.innerHTML='<div class="hero"><div class="hero-copy"><div class="eyebrow">TU ESTUDIO DE MARKETING</div><h1>Ideas que se mueven.</h1><p>Creá propuestas, organizá tu contenido y convertí tu marca en videos verticales.</p><div class="row"><button class="primary" data-page="studio">✦ Crear contenido</button><button class="secondary" data-page="brand">Configurar marca</button></div></div><div class="art" aria-hidden="true"><div class="spark">✳</div><div class="phone"><span>Tu marca<br>en acción.</span></div></div></div>'+
    '<div class="row" style="margin-top:14px"><button class="secondary" data-page="editor">▶ Agregar y editar videos</button></div>'+
    '<div class="stats"><div class="card stat"><small>Propuestas</small><div class="num">'+state.ideas.length+'</div></div><div class="card stat"><small>Videos creados</small><div class="num">'+state.videos.length+'</div></div><div class="card stat"><small>En calendario</small><div class="num">'+state.ideas.filter(i=>i.date).length+'</div></div></div>'+
    '<div class="section-head"><h2>Propuestas recientes</h2><button class="secondary" data-page="studio">Ir al estudio</button></div>'+
    (recent.length?'<div class="grid">'+recent.map(ideaCard).join('')+'</div>':'<div class="card empty">Todavía no hay propuestas. Creá las primeras desde el estudio IA.</div>');
  } else if(page==='editor') {
    renderVideoEditor(c);
  } else if(page==='studio') {
    c.innerHTML='<div class="eyebrow">CONVERSACIÓN CREATIVA</div><h1>Estudio IA</h1><p class="lead">Contale al estudio qué querés comunicar para recibir tres propuestas.</p>'+
    '<div class="panel"><div class="row"><h3>Asistente de marketing</h3><span class="tag">'+(config.ai?'IA conectada':'Modo local')+'</span></div>'+
    '<div class="chat" id="chat"><div class="bubble">Hola. ¿Qué querés mostrar de '+esc(state.brand.name)+'? Podés indicar el objetivo, el producto o el estilo.</div>'+
    state.messages.map(m=>'<div class="bubble '+(m.role==='user'?'user':'')+'">'+esc(m.text)+'</div>').join('')+'</div>'+
    '<form id="chatForm" class="fields"><label>Tu pedido<textarea name="request" required placeholder="Ej. Quiero presentar un producto nuevo en Instagram"></textarea></label><div class="row"><button class="primary" type="submit">✦ Generar propuestas</button><button class="secondary" type="button" data-action="plan">Planear el mes</button><button class="secondary" type="button" data-page="brand">Editar marca</button></div></form>'+
    (!config.ai?'<p class="note">'+(globalThis.PULSO_DEVICE?'Las propuestas de texto usan estructuras locales. La voz con IA está disponible en el Editor de video.':'El modo local usa propuestas estructuradas. Para conectar un modelo de IA, iniciá el estudio con Iniciar Pulso.cmd y configurá OPENAI_API_KEY.')+'</p>':'')+'</div>'+
    '<div class="section-head"><h2>Propuestas</h2></div><div class="grid">'+state.ideas.map(ideaCard).join('')+'</div>';
    if(!state.ideas.length) c.innerHTML+='<div class="empty">Tus propuestas aparecerán acá.</div>';
  } else if(page==='brand') {
    const b=state.brand;
    c.innerHTML='<div class="eyebrow">IDENTIDAD</div><h1>Mi marca</h1><p class="lead">Estos datos orientan las ideas y la composición de tus videos.</p>'+
    '<form id="brandForm" class="panel fields"><label>Nombre del negocio<input name="name" required value="'+esc(b.name)+'"></label>'+
    '<label>Qué vendés o hacés<textarea name="offer" required placeholder="Productos, servicios y características">'+esc(b.offer)+'</textarea></label>'+
    '<label>Público objetivo<input name="audience" value="'+esc(b.audience)+'" placeholder="Ej. familias de Córdoba"></label>'+
    '<label>Tono<select name="tone">'+['Cercano','Profesional','Enérgico','Elegante'].map(t=>'<option '+(b.tone===t?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'+
    '<label>Color principal<input name="color" type="color" value="'+esc(b.color)+'"></label>'+
    '<label>Foto o logo de marca (opcional)<input type="file" name="image" accept="image/*"></label>'+
    (b.image?'<img src="'+esc(b.image)+'" style="max-width:120px;max-height:100px" alt="Imagen de marca"><button type="button" class="secondary" data-action="removeImage">Quitar imagen</button>':'')+
    '<button class="primary" type="submit">Guardar marca</button></form>';
  } else if(page==='calendar') {
    const y=month.getFullYear(),m=month.getMonth(),offset=(new Date(y,m,1).getDay()+6)%7,days=new Date(y,m+1,0).getDate();
    let cells=['lun','mar','mié','jue','vie','sáb','dom'].map(d=>'<div class="weekday">'+d+'</div>').join('');
    for(let j=0;j<offset;j++) cells+='<div class="day blank"></div>';
    for(let d=1;d<=days;d++) {
      const key=dateKey(new Date(y,m,d));
      cells+='<div class="day"><span>'+d+'</span>'+state.ideas.filter(i=>i.date===key).map(i=>'<button data-action="idea" data-id="'+esc(i.id)+'">'+esc(i.title)+'</button>').join('')+'</div>';
    }
    c.innerHTML='<div class="eyebrow">PLAN DE CONTENIDOS</div><h1>Calendario</h1><div class="section-head"><h2>'+esc(month.toLocaleDateString('es-AR',{month:'long',year:'numeric'}))+'</h2><div class="row"><button class="secondary" data-action="prev">‹</button><button class="secondary" data-action="now">Hoy</button><button class="secondary" data-action="next">›</button></div></div><div class="calendar">'+cells+'</div>';
  } else if(page==='library') {
    c.innerHTML='<div class="eyebrow">BIBLIOTECA</div><h1>Mis videos</h1><p class="lead">Versiones exportadas desde el estudio.</p><div class="section-head"><h2>Videos creados</h2><button class="primary" data-page="studio">Crear contenido</button></div>'+
    (state.videos.length?'<div class="grid">'+state.videos.map(v=>'<article class="card idea-card"><div class="thumb" style="background:'+esc(state.brand.color)+'">'+esc(v.title)+'</div><h3>'+esc(v.title)+'</h3><p>'+esc(v.date)+' · '+esc((v.format || 'webm').toUpperCase())+'</p><button class="secondary" data-action="video" data-id="'+esc(v.id)+'">Ver y descargar</button></article>').join('')+'</div>':'<div class="card empty">Aún no exportaste videos.</div>');
  }
}
async function generate(request,button,monthly=false) {
  const original=button.textContent;
  button.disabled=true;button.textContent='Generando…';
  try {
    let result={local:true};
    if(!offline) {
      const response=await fetch('/api/ideas',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({brand:{...state.brand,image:undefined},request,monthly})});
      if(!response.ok) throw Error('No se pudo consultar al proveedor de IA.');
      result=await response.json();
    }
    const ideas=result.local?fallbackIdeas(monthly?'':request,monthly):(result.ideas || []).filter(i=>i.title && i.script).map((i,n)=>({...i,id:uid(),date:plusDays(n*3+1),status:'Propuesta'}));
    if(!ideas.length) throw Error('El proveedor no devolvió propuestas válidas.');
    if(monthly) {
      const now=new Date(),last=new Date(now.getFullYear(),now.getMonth()+1,0).getDate();
      const offset=last-now.getDate()>=8?0:1;
      const first=offset?1:now.getDate()+1, end=new Date(now.getFullYear(),now.getMonth()+offset+1,0).getDate();
      ideas.forEach((i,n)=>i.date=dateKey(new Date(now.getFullYear(),now.getMonth()+offset,first+Math.floor(n*(end-first+1)/ideas.length))));
    }
    state.messages.push({role:'user',text:request},{role:'assistant',text:result.reply || 'Preparé tres propuestas para '+state.brand.name+'. Elegí una para revisar el guion y producirla.'});
    state.ideas.unshift(...ideas);await save();render();toast('Propuestas creadas');
  } catch(e) {toast(e.message);button.disabled=false;button.textContent=original;}
}
function showIdea(id) {
  const i=state.ideas.find(x=>x.id===id);if(!i)return;
  modal(modalHead('Propuesta')+'<form id="ideaForm" class="fields" data-id="'+esc(id)+'"><label>Título<input name="title" required value="'+esc(i.title)+'"></label>'+
    '<label>Inicio<input name="hook" value="'+esc(i.hook)+'"></label><label>Guion de voz<textarea name="script" required>'+esc(i.script)+'</textarea></label>'+
    '<label>Texto para publicar<textarea name="caption">'+esc(i.caption)+'</textarea></label><label>Fecha<input type="date" name="date" value="'+esc(i.date)+'"></label>'+
    '<label>Foto para este video (opcional)<input type="file" name="photo" accept="image/*"></label>'+
    (i.photo?'<img src="'+esc(i.photo)+'" alt="Foto de la propuesta" style="max-width:140px;max-height:100px"><button type="button" class="secondary" data-action="removePhoto" data-id="'+esc(id)+'">Quitar foto</button>':'')+
    '<div class="row"><button class="secondary" type="submit">Guardar cambios</button><button class="primary" type="button" data-action="produce" data-id="'+esc(id)+'">✦ Producir video</button></div></form>');
}
async function imageData(file) {
  const bmp=await createImageBitmap(file), canvas=document.createElement('canvas'), scale=Math.min(1,1000/Math.max(bmp.width,bmp.height));
  canvas.width=Math.round(bmp.width*scale);canvas.height=Math.round(bmp.height*scale);canvas.getContext('2d').drawImage(bmp,0,0,canvas.width,canvas.height);bmp.close();return canvas.toDataURL('image/png');
}
document.addEventListener('submit',async e=>{
  const form=e.target, fd=new FormData(form);e.preventDefault();
  if(form.id==='chatForm') return generate(String(fd.get('request')).trim(),form.querySelector('button[type=submit]'));
  if(form.id==='brandForm') {
    try {
      const file=fd.get('image'), image=file && file.size?await imageData(file):state.brand.image;
      state.brand={name:String(fd.get('name')).trim(),offer:String(fd.get('offer')).trim(),audience:String(fd.get('audience')).trim(),tone:fd.get('tone'),color:fd.get('color'),image};
      await save();render();toast('Marca guardada');
    }catch(err){toast('No se pudo guardar la imagen.');}
  }
  if(form.id==='ideaForm') {const i=state.ideas.find(x=>x.id===form.dataset.id);if(i){try {await updateIdea(i,fd);await save();render();closeModal();toast('Propuesta guardada');}catch(err){toast('No se pudo cargar la foto.');}}}
});
async function updateIdea(i,fd) {
  const photo=fd.get('photo');
  if(photo && photo.size) i.photo=await imageData(photo);
  for(const k of ['title','hook','script','caption','date']) i[k]=fd.get(k);
}
document.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.page) {if($('#dialog').open)closeModal();return navigate(b.dataset.page);}
  const id=b.dataset.id, action=b.dataset.action;
  if(action==='close') closeModal();
  if(action==='idea') showIdea(id);
  if(action==='produce') {
    const i=state.ideas.find(x=>x.id===id);
    if(i) {try {await updateIdea(i,new FormData($('#ideaForm')));await save();await produce(i);}catch(err){toast('No se pudo cargar la foto.');}}
  }
  if(action==='video') await showVideo(id);
  if(action==='shareVideo' && currentVideoBlob && navigator.share) {
    const format=currentVideoBlob.type.includes('mp4')?'mp4':'webm';
    const file=new File([currentVideoBlob],'magic-marketing-video.'+format,{type:currentVideoBlob.type});
    try {await navigator.share({files:[file]});}catch(err){if(err.name!=='AbortError')toast('No se pudo compartir. Usá Descargar video.');}
  }
  if(action==='prev'||action==='next'||action==='now') {month=action==='now'?new Date(new Date().getFullYear(),new Date().getMonth(),1):new Date(month.getFullYear(),month.getMonth()+(action==='next'?1:-1),1);render();}
  if(action==='removeImage') {state.brand.image='';await save();render();}
  if(action==='removePhoto') {const i=state.ideas.find(x=>x.id===id);if(i){i.photo='';await save();showIdea(id);}}
  if(action==='record') await recordVideo(id);
  if(action==='plan') await generate('Prepará ocho ideas variadas para el próximo período mensual.',b,true);
});

let recording=false;
$('#dialog').addEventListener('cancel',e=>{if(recording)e.preventDefault();});
function splitScenes(script) {
  const sentences=script.match(/[^.!?¿¡]+[.!?]?|[¿¡]/g) || [script];
  const words=script.trim().split(/\s+/);
  const size=Math.max(6,Math.ceil(words.length/4));
  const chunks=[];
  for(let i=0;i<words.length;i+=size) chunks.push(words.slice(i,i+size).join(' '));
  return chunks;
}
async function produce(i) {
  if(!i.script.trim()) return toast('Escribí un guion antes de producir.');
  modal(modalHead('Producir video')+'<p class="muted">'+esc(i.title)+' · Video vertical 9:16</p>'+
    '<canvas id="preview" class="preview" width="540" height="960"></canvas>'+
    '<div class="fields"><label><span><input id="voiceOpt" type="checkbox" '+(config.voice?'checked':'disabled')+' style="width:auto"> '+(config.cloudVoice?'Narración con IA (usa tu proveedor conectado)':'Narración con voz de Windows')+'</span></label>'+
    '<label><span><input id="musicOpt" type="checkbox" checked style="width:auto"> Música instrumental generada</span></label>'+
    '<button class="primary" data-action="record" data-id="'+esc(i.id)+'">Grabar y exportar video</button>'+
    '<div class="progress" hidden><b id="progressBar"></b></div><p class="note" id="recordNote">La exportación se realiza en tiempo real. Mantené esta pestaña abierta.</p></div>');
  const ctx=$('#preview').getContext('2d');
  drawFrame(ctx,i,0,splitScenes(i.script),await loadImage(i.photo || state.brand.image));
}
function wrap(ctx,text,x,y,maxWidth,lineHeight,maxLines=6) {
  const words=String(text).split(/\s+/);let line='',lines=[];
  for(const word of words) {
    const next=line?line+' '+word:word;
    if(ctx.measureText(next).width>maxWidth && line) {lines.push(line);line=word;} else line=next;
  }
  if(line)lines.push(line);
  lines.slice(0,maxLines).forEach((l,n)=>ctx.fillText(l,x,y+n*lineHeight));
  return lines.length;
}
function drawFrame(ctx,i,t,scenes,img) {
  const W=540,H=960, index=Math.min(scenes.length-1,Math.floor(t*scenes.length)), local=(t*scenes.length)%1;
  const colors=['#26372b','#dd6846','#394d63','#536c3d'];
  const bg=colors[index%colors.length], accent=state.brand.color;
  ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  const shift=18*Math.sin(t*18);
  ctx.save();ctx.globalAlpha=.15;ctx.strokeStyle='#ffffff';ctx.lineWidth=2;
  for(let k=0;k<9;k++){ctx.beginPath();ctx.arc(440+shift,220,60+k*37,0,Math.PI*2);ctx.stroke();}ctx.restore();
  ctx.fillStyle='#ffffff';ctx.font='700 22px Segoe UI, Arial';ctx.fillText(state.brand.name.slice(0,34),36,57);
  ctx.fillStyle='#ffffff88';ctx.fillRect(36,78,468,2);
  if(img) {
    ctx.save();ctx.beginPath();ctx.roundRect(36,125,468,340,24);ctx.clip();
    const scale=Math.max(468/img.width,340/img.height),w=img.width*scale,h=img.height*scale;
    ctx.drawImage(img,36+(468-w)/2,125+(340-h)/2,w,h);ctx.restore();
  } else {
    ctx.save();ctx.translate(270,285);ctx.rotate(Math.sin(t*10)*.07);
    if(index%4===0) {
      for(let k=0;k<4;k++) {
        ctx.save();ctx.rotate(k*Math.PI/2+t*.8);ctx.fillStyle=k%2?accent:'#f5eedc';
        ctx.beginPath();ctx.roundRect(-38,-145,76,135,38);ctx.fill();ctx.restore();
      }
      ctx.fillStyle='#e8a76c';ctx.beginPath();ctx.arc(0,0,34,0,Math.PI*2);ctx.fill();
    } else if(index%4===1) {
      for(let k=0;k<3;k++) {
        const x=-145+k*95,h=105+k*45+12*Math.sin(t*12+k);
        ctx.fillStyle=k===2?'#f5eedc':accent;ctx.beginPath();ctx.roundRect(x,95-h,72,h,18);ctx.fill();
      }
      ctx.fillStyle='#ffffff';ctx.fillRect(-155,100,310,3);
    } else if(index%4===2) {
      for(let k=0;k<3;k++) {
        ctx.save();ctx.translate((k-1)*38,(k-1)*28);ctx.rotate((k-1)*.12);
        ctx.fillStyle=k===2?'#f5eedc':accent;ctx.beginPath();ctx.roundRect(-110,-85,220,150,22);ctx.fill();
        if(k===2){ctx.fillStyle=bg;ctx.fillRect(-78,-44,110,9);ctx.fillRect(-78,-20,155,7);ctx.fillRect(-78,1,125,7);}
        ctx.restore();
      }
    } else {
      for(let k=0;k<5;k++) {
        ctx.strokeStyle=k%2?accent:'#f5eedc';ctx.lineWidth=12;ctx.beginPath();
        ctx.arc(0,0,30+k*26+Math.sin(t*12)*5,0,Math.PI*2);ctx.stroke();
      }
    }
    ctx.restore();
  }
  ctx.fillStyle='#ffffff';ctx.font='700 18px Segoe UI, Arial';ctx.fillText('0'+(index+1)+' / 0'+scenes.length,36,520);
  ctx.font='750 43px Segoe UI, Arial';wrap(ctx,scenes[index],36,589+Math.max(0,1-local*8)*14,468,51,6);
  ctx.fillStyle='#ffffff66';ctx.fillRect(36,895,468,5);
  ctx.fillStyle='#f3e6a5';ctx.fillRect(36,895,468*Math.min(1,t),5);
}
async function loadImage(src) {
  if(!src)return null;
  return new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src=src;});
}
function makeMusic(ctx,dest,duration) {
  const notes=[220,277.18,329.63,277.18,246.94,329.63,369.99,329.63];
  const start=ctx.currentTime+.08;
  for(let n=0;n<Math.ceil(duration*2);n++) {
    const osc=ctx.createOscillator(),gain=ctx.createGain(),at=start+n*.5;
    osc.type='sine';osc.frequency.value=notes[n%notes.length];
    gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.035,at+.04);
    gain.gain.exponentialRampToValueAtTime(.0001,at+.46);
    osc.connect(gain);gain.connect(dest);osc.start(at);osc.stop(at+.48);
  }
}
async function recordVideo(id) {
  if(recording)return;
  const i=state.ideas.find(x=>x.id===id), canvas=$('#preview');
  if(!i || !canvas)return;
  if(!window.MediaRecorder || !canvas.captureStream) return toast('Este navegador no admite exportación de video. Usá Chrome o Edge.');
  const voice=$('#voiceOpt').checked,music=$('#musicOpt').checked;
  recording=true;
  const button=$('[data-action=record]');button.disabled=true;
  $('.progress').hidden=false;
  $('#recordNote').textContent='Preparando audio…';
  let ctx,stream;
  try {
    ctx=new AudioContext();await ctx.resume();
    const dest=ctx.createMediaStreamDestination();
    let narration=null;
    if(voice) {
      const res=await fetch('/api/voice',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:i.script})});
      if(!res.ok) throw Error('No se pudo generar la voz local. Desactivala e intentá de nuevo.');
      narration=await ctx.decodeAudioData(await res.arrayBuffer());
    }
    const img=await loadImage(i.photo || state.brand.image), scenes=splitScenes(i.script);
    const duration=Math.min(90,Math.max(8,narration?narration.duration+1.3:i.script.split(/\s+/).length/2.6));
    stream=canvas.captureStream(30);
    if(voice || music) dest.stream.getAudioTracks().forEach(track=>stream.addTrack(track));
    const mime=['video/mp4;codecs=avc1.42001E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));
    if(!mime)throw Error('El navegador no permite exportar video.');
    const recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:3500000}),chunks=[];
    const done=new Promise((resolve,reject)=>{recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};recorder.onstop=resolve;recorder.onerror=()=>reject(Error('Falló la grabación.'));});
    const cc=canvas.getContext('2d');
    drawFrame(cc,i,0,scenes,img);recorder.start();
    if(narration) {const src=ctx.createBufferSource();src.buffer=narration;src.connect(dest);src.start(ctx.currentTime+.15);}
    if(music)makeMusic(ctx,dest,duration);
    const start=performance.now();
    $('#recordNote').textContent='Grabando video. Mantené la pestaña abierta.';
    await new Promise(resolve=>{
      function frame(now) {
        const elapsed=(now-start)/1000,progress=Math.min(1,elapsed/duration);
        drawFrame(cc,i,Math.min(.9999,progress),scenes,img);
        $('#progressBar').style.width=(progress*100)+'%';
        if(progress<1)requestAnimationFrame(frame);else resolve();
      }
      requestAnimationFrame(frame);
    });
    recorder.stop();await done;
    const format=mime.includes('mp4')?'mp4':'webm';
    const blob=new Blob(chunks,{type:mime}),video={id:uid(),title:i.title,date:today(),ideaId:i.id,format};
    await write('video:'+video.id,blob);state.videos.unshift(video);i.status='Producida';await save();
    recording=false;render();await showVideo(video.id);toast('Video guardado en la biblioteca');
  } catch(e) {
    toast(e.message || 'No se pudo exportar el video.');
    if($('#recordNote'))$('#recordNote').textContent=e.message;
    if(button)button.disabled=false;
  } finally {
    recording=false;if(stream)stream.getTracks().forEach(t=>t.stop());if(ctx)await ctx.close();
  }
}
let currentVideoUrl='',currentVideoBlob=null;
async function showVideo(id) {
  const v=state.videos.find(x=>x.id===id),blob=await read('video:'+id);
  if(!v || !blob)return toast('No se encontró el archivo.');
  if(currentVideoUrl)URL.revokeObjectURL(currentVideoUrl);
  currentVideoBlob=blob;
  currentVideoUrl=URL.createObjectURL(blob);
  const filename=v.title.replace(/[^a-zA-Z0-9áéíóúñÁÉÍÓÚÑ -]/g,'').trim() || 'video';
  modal(modalHead(v.title)+'<video controls playsinline src="'+currentVideoUrl+'"></video>'+
    '<a class="primary link" style="display:inline-block;text-decoration:none;color:white" download="'+esc(filename)+'.'+(v.format || 'webm')+'" href="'+currentVideoUrl+'">Descargar video</a>'+
    (navigator.canShare?.({files:[new File([blob],'magic-marketing-video.'+(v.format || 'webm'),{type:blob.type})]})?'<button class="secondary" data-action="shareVideo" data-id="'+esc(id)+'">Compartir</button>':'')+
    '<p class="note">Formato '+esc((v.format || 'webm').toUpperCase())+' vertical. En iPhone también podés abrir el video y usar Compartir para guardarlo.</p>');
}
async function init() {
  try {
    db=await database();state=(await read('state')) || starter();
    if(!offline) {try {config=await (await fetch('/api/status')).json();}catch(e){}}
    if(config.hosted)$('#serviceStatus').innerHTML='<b></b> Estudio en línea';
    render();
  } catch(e) {$('#content').innerHTML='<div class="panel">No se pudo abrir el almacenamiento local del navegador.</div>';}
}
init();
