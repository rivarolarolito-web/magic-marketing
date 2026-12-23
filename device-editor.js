let dClips=[],dAudio=null,dVoice=null,dWorker=null,dBusy=false,dImportQueue=Promise.resolve();
const dSettings={brand:'',closing:'',accent:'#36d8eb',voice:'ef_dora',piperVoice:'claude',script:'',narration:'piper',quality:'540',music:false};
function renderVideoEditor(c) {
  if(!dSettings.brand)dSettings.brand=state.brand.name;
  const s=dSettings;
  c.innerHTML='<div class="eyebrow">PROCESAMIENTO EN TU DISPOSITIVO</div><h1>Editor de video</h1>'+
    '<p class="lead">Creá un video vertical con fotos y videos. El montaje y la voz se procesan en este dispositivo.</p>'+
    '<div class="panel"><h2>1. Tus fotos y videos</h2><div class="row"><label class="file-pick" style="margin-top:12px">Agregar fotos<input id="dPhotos" type="file" accept="image/*" multiple></label>'+
    '<label class="file-pick" style="margin-top:12px">Agregar videos<input id="dVideos" type="file" accept="video/*,.mov,.mp4" multiple></label></div>'+
    '<p class="note">Podés agregar archivos de a uno o varios, en varias tandas. Hasta 12 archivos y 45 segundos. El audio original se silencia.</p>'+
    '<button class="secondary" data-device="auto" '+(!dClips.length?'disabled':'')+'>Crear montaje automático</button>'+
    '<div class="edit-clips">'+(dClips.length?dClips.map(dClipHTML).join(''):'<div class="empty">Elegí fotos o videos de tu celular.</div>')+'</div></div>'+
    '<div class="panel fields"><h2>2. Diseño</h2>'+
    '<label>Marca<input data-dset="brand" value="'+esc(s.brand)+'"></label>'+
    '<label>Texto de cierre (opcional)<input data-dset="closing" value="'+esc(s.closing)+'" maxlength="70"></label>'+
    '<label>Color de acento<input type="color" data-dset="accent" value="'+esc(s.accent)+'"></label>'+
    '<label>Resolución<select data-dset="quality"><option value="540" '+(s.quality==='540'?'selected':'')+'>540 × 960 · más liviano</option><option value="720" '+(s.quality==='720'?'selected':'')+'>720 × 1280</option></select></label></div>'+
    '<div class="panel fields"><h2>3. Narración</h2><label>Fuente<select data-dset="narration">'+[['piper','Piper · gratis, español mexicano'],['ai','Kokoro · voz IA local'],['file','Mi archivo de audio'],['none','Sin narración']].map(([v,t])=>'<option value="'+v+'" '+(s.narration===v?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'+
    (s.narration==='ai'?'<label>Voz en español<select data-dset="voice">'+[['ef_dora','Dora'],['em_alex','Alex'],['em_santa','Santa']].map(([v,t])=>'<option value="'+v+'" '+(s.voice===v?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'+
      '<label>Guion del narrador<textarea data-dset="script" maxlength="1200">'+esc(s.script)+'</textarea></label>'+
      '<button class="secondary" data-device="voice" '+(dBusy?'disabled':'')+'>✦ Generar voz IA</button>'+
      (dVoice?'<audio controls src="'+dVoice.url+'" style="width:100%"></audio><p class="note">Narración lista · '+dVoice.duration.toFixed(1)+' s</p>':'')+
      '<p class="note">La primera vez se descarga el modelo de voz. Puede tardar y consumir bastante memoria y datos.</p>':
      s.narration==='piper'?'<label>Voz Piper<select data-dset="piperVoice">'+[['claude','Claude · español mexicano'],['daniela','Daniela · español argentino']].map(([v,t])=>'<option value="'+v+'" '+(s.piperVoice===v?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'+
      '<label>Ritmo<select data-dset="pace">'+[['normal','Natural'],['slow','Más pausado'],['fast','Más ágil']].map(([v,t])=>'<option value="'+v+'" '+((s.pace || 'normal')===v?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'+
      '<label>Guion del narrador<textarea data-dset="script" maxlength="1200">'+esc(s.script)+'</textarea></label>'+
      '<button class="secondary" data-device="voice" '+(dBusy?'disabled':'')+'>Generar voz Piper</button>'+
      (dVoice?'<audio controls src="'+dVoice.url+'" style="width:100%"></audio><p class="note">Narración lista · '+dVoice.duration.toFixed(1)+' s</p>':'')+
      '<p class="note">La primera vez se descarga la voz elegida. <a href="https://huggingface.co/rhasspy/piper-voices/blob/main/es/es_AR/daniela/high/MODEL_CARD" target="_blank" rel="noopener">Daniela · créditos</a> · <a href="https://huggingface.co/rhasspy/piper-voices/blob/main/es/es_MX/claude/high/MODEL_CARD" target="_blank" rel="noopener">Claude · créditos</a>.</p>':
      s.narration==='file'?'<label>Audio de narración<input id="dAudio" type="file" accept="audio/*"></label><p class="note">'+(dAudio?esc(dAudio.name):'Elegí un audio.')+'</p>':'')+
    '</div><div class="panel"><h2>4. Exportar</h2><label style="margin-top:12px"><span><input type="checkbox" data-dset="music" style="width:auto" '+(s.music?'checked':'')+'> Agregar música instrumental</span></label><p class="lead">Mantené esta pestaña visible durante la exportación. El formato depende del navegador.</p>'+
    '<button class="primary" style="margin-top:14px" data-device="export" '+(dBusy?'disabled':'')+'>Exportar video</button><p class="note" id="dStatus" role="status"></p></div>';
}
function dClipHTML(c,n) {
  return '<article class="clip-card"><div class="clip-preview">'+(c.kind==='image'?'<img src="'+c.url+'" alt="Vista previa" style="display:block;width:100%;aspect-ratio:9/16;object-fit:contain">':'<video src="'+c.url+'" controls playsinline preload="metadata"></video>')+'</div>'+
    '<div class="clip-fields fields"><strong>'+(c.kind==='image'?'Foto ':'Video ')+(n+1)+' · '+esc(c.file.name)+'</strong>'+
    '<label>Sección<input data-dclip="'+c.id+'" data-key="label" value="'+esc(c.label)+'" maxlength="23"></label>'+
    '<label>Título grande<input data-dclip="'+c.id+'" data-key="headline" value="'+esc(c.headline)+'" maxlength="75"></label>'+
    '<label>Texto secundario<input data-dclip="'+c.id+'" data-key="subtitle" value="'+esc(c.subtitle)+'" maxlength="80"></label>'+
    '<div class="row">'+(c.kind==='image'?'':'<label>Inicio (s)<input type="number" min="0" step=".1" data-dclip="'+c.id+'" data-key="start" value="'+c.start+'"></label>')+
    '<label>Duración (s)<input type="number" min=".2" step=".1" data-dclip="'+c.id+'" data-key="duration" value="'+c.duration+'"></label></div>'+
    '<div class="row"><button class="secondary" data-device="up" data-id="'+c.id+'" '+(!n?'disabled':'')+'>↑</button>'+
    '<button class="secondary" data-device="down" data-id="'+c.id+'" '+(n===dClips.length-1?'disabled':'')+'>↓</button>'+
    '<button class="secondary" data-device="remove" data-id="'+c.id+'">Quitar</button></div></div></article>';
}
function dRefresh(){if(page==='editor')render();}
function dStatus(t){const el=$('#dStatus');if(el)el.textContent=t;}
function dEvent(el,event,timeout=20000) {
  return new Promise((resolve,reject)=>{
    const done=()=>{clearTimeout(timer);el.removeEventListener(event,ok);el.removeEventListener('error',bad);};
    const ok=()=>{done();resolve();},bad=()=>{done();reject(Error('No se pudo leer el video.'));};
    const timer=setTimeout(()=>{done();reject(Error('El video tardó demasiado en cargar.'));},timeout);
    el.addEventListener(event,ok,{once:true});el.addEventListener('error',bad,{once:true});
  });
}
async function dVideo(url) {
  const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.src=url;
  if(v.readyState<1)await dEvent(v,'loadedmetadata');
  return v;
}
async function dPrepare(c) {
  if(c.kind==='image') {const img=new Image();img.src=c.url;await img.decode();return img;}
  const v=await dVideo(c.url);
  try {
    if(v.readyState<2)await dEvent(v,'loadeddata');
    if(c.start>0){const seek=dEvent(v,'seeked');v.currentTime=c.start;await seek;}
    return v;
  } catch(err) {v.removeAttribute('src');v.load();throw err;}
}
function dReleaseVideo(v) {if(v instanceof HTMLVideoElement){v.pause();v.removeAttribute('src');v.load();}}
function dAutoMontage() {
  if(!dClips.length)return;
  const available=45-(dSettings.closing?3:0);
  const caps=dClips.map(c=>c.kind==='image'?available:Math.floor(Math.max(0,c.length-c.start)*10)/10);
  const target=Math.min(available,Math.max(dClips.length*4,dVoice?Math.ceil((dVoice.duration+.5-(dSettings.closing?3:0))*10)/10:0));
  const times=dClips.map((c,i)=>Math.min(2,caps[i]));
  let remaining=Math.max(0,Math.floor((target-times.reduce((a,b)=>a+b,0))*10+.001));
  while(remaining>0){
    let changed=false;
    for(let i=0;i<times.length && remaining>0;i++){
      if(times[i]+.0999<=caps[i]){times[i]=Math.round((times[i]+.1)*10)/10;remaining--;changed=true;}
    }
    if(!changed)break;
  }
  dClips.forEach((c,i)=>c.duration=times[i]);
  if(dVoice && times.reduce((a,b)=>a+b,0)+(dSettings.closing?3:0)<dVoice.duration)toast('Faltan imágenes o videos para cubrir toda la narración.');
}
function dAutoStory(replace=false) {
  if(!dClips.length)return;
  const phrases=(dSettings.script.match(/[^.!?;\n]+[.!?;]?/gu) || []).map(s=>s.trim().replace(/[¿¡.!?;]+$/gu,'').trim()).filter(Boolean);
  dClips.forEach((clip,i)=>{
    if(!replace && clip.headline.trim())return;
    let phrase=phrases[i] || '';
    if(phrase.length>52)phrase=phrase.slice(0,52).replace(/\s+\S*$/u,'');
    clip.headline=phrase || (i===0?dSettings.brand:'');
    if(replace)clip.label='';
  });
}
function dRecorder(stream) {
  const formats=['video/mp4;codecs=avc1.42001E,mp4a.40.2','video/mp4','video/webm;codecs=vp8,opus','video/webm'];
  for(const mimeType of formats){
    try{
      if(MediaRecorder.isTypeSupported(mimeType))return new MediaRecorder(stream,{mimeType,videoBitsPerSecond:2500000});
    }catch{}
  }
  try{return new MediaRecorder(stream);}catch{throw Error('El navegador no pudo iniciar la grabación. Probá 540p u otro navegador.');}
}
async function dAddFiles(files) {
  if(files.length>12-dClips.length)toast('Se admiten hasta 12 archivos.');
  for(const file of [...files].slice(0,12-dClips.length)) {
    const url=URL.createObjectURL(file);
    try {
      const kind=file.type.startsWith('image/') || /\.(jpe?g|png|webp|heic|heif|avif|gif)$/i.test(file.name)?'image':'video';
      let duration=45;
      if(kind==='image'){const img=new Image();img.src=url;await img.decode();}
      else {const v=await dVideo(url);duration=v.duration;dReleaseVideo(v);}
      if(!Number.isFinite(duration)||duration<=0)throw Error('Duración inválida.');
      dClips.push({id:uid(),file,url,kind,label:'',headline:'',subtitle:'',start:0,duration:Math.max(.2,Math.floor(Math.min(duration,4)*10)/10),length:duration});
    }catch(err){URL.revokeObjectURL(url);toast('No se pudo abrir '+file.name+'. Probá JPG, PNG o MP4.');}
  }
  dAutoMontage();dAutoStory();dRefresh();
}
function dClearVoice(){if(dVoice)URL.revokeObjectURL(dVoice.url);dVoice=null;}
function dWav(samples,rate) {
  const b=new ArrayBuffer(44+samples.length*2),v=new DataView(b);
  const str=(o,s)=>{for(let n=0;n<s.length;n++)v.setUint8(o+n,s.charCodeAt(n));};
  str(0,'RIFF');v.setUint32(4,36+samples.length*2,true);str(8,'WAVE');str(12,'fmt ');
  v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);
  v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,samples.length*2,true);
  for(let i=0;i<samples.length;i++){const x=Math.max(-1,Math.min(1,samples[i]));v.setInt16(44+i*2,x<0?x*32768:x*32767,true);}
  return new Blob([b],{type:'audio/wav'});
}
async function dGenerateVoice() {
  if(dBusy)return;
  if(!dSettings.script.trim())return toast('Escribí el guion primero.');
  if(!globalThis.Worker)return toast('Este navegador no admite el modelo de voz.');
  dBusy=true;dStatus('Iniciando voz IA…');const button=$('[data-device=voice]');if(button)button.disabled=true;
  try {
    dWorker=new Worker(new URL(dSettings.narration==='piper'?'./piper-worker.js?v=2':'./voice-worker.js?v=5',document.baseURI),{type:'module'});
    const data=await new Promise((resolve,reject)=>{
      dWorker.onmessage=({data})=>{if(data.type==='progress')dStatus(data.text);else if(data.type==='audio')resolve(data);else if(data.type==='error')reject(Error(data.text));};
      dWorker.onerror=()=>reject(Error('No se pudo iniciar el modelo de voz.'));
      dWorker.postMessage({text:dSettings.script,voice:dSettings.voice,piperVoice:dSettings.piperVoice,pace:dSettings.pace || 'normal'});
    });
    dClearVoice();const blob=dWav(data.samples,data.rate);
    dVoice={samples:data.samples,rate:data.rate,duration:data.samples.length/data.rate,url:URL.createObjectURL(blob)};
    dAutoMontage();dAutoStory();
    toast('Voz lista');
  }finally{dWorker?.terminate();dWorker=null;dBusy=false;dRefresh();}
}
function dRounded(ctx,x,y,w,h,r,color) {
  ctx.fillStyle=color;ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);
  ctx.fill();
}
function dLines(ctx,text,width,max=4) {
  const lines=[];let line='';
  for(const word of String(text).split(/\s+/)) {
    const next=line?line+' '+word:word;
    if(line && ctx.measureText(next).width>width){lines.push(line);line=word;}else line=next;
  }
  if(line)lines.push(line);return lines.slice(0,max);
}
function dFrame(ctx,canvas,video,clip,progress,index,count,closing=false,local=0) {
  const W=1080,H=1920,s=dSettings;
  ctx.save();ctx.scale(canvas.width/W,canvas.height/H);ctx.fillStyle='#181a22';ctx.fillRect(0,0,W,H);
  if(!closing && video && (video.videoWidth || video.naturalWidth)) {
    const mw=video.videoWidth||video.naturalWidth,mh=video.videoHeight||video.naturalHeight;
    const motion=clip.kind==='image'?1+.045*(index%2?1-local:local):1;
    const cover=Math.max(W/mw,H/mh),bw=mw*cover,bh=mh*cover;
    ctx.drawImage(video,(W-bw)/2,(H-bh)/2,bw,bh);
    if(mw/mh>1){
      ctx.fillStyle='rgba(15,18,27,.78)';ctx.fillRect(0,0,W,H);
      const scale=Math.min(W/mw,H/mh)*motion,w=mw*scale,h=mh*scale;
      ctx.drawImage(video,(W-w)/2,(H-h)/2,w,h);
    }else if(clip.kind==='image'){
      const w=bw*motion,h=bh*motion;ctx.drawImage(video,(W-w)/2,(H-h)/2,w,h);
    }
    const g=ctx.createLinearGradient(0,0,0,H);
    g.addColorStop(0,'rgba(15,10,24,.74)');g.addColorStop(.28,'rgba(15,10,24,0)');
    g.addColorStop(.55,'rgba(15,10,24,0)');g.addColorStop(1,'rgba(15,10,24,.86)');
    ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    ctx.textBaseline='top';ctx.font='bold 38px Arial, sans-serif';ctx.fillStyle='white';
    const label=clip.label || s.brand;
    if(label){ctx.fillStyle=s.accent;ctx.fillRect(74,210,42,5);ctx.fillStyle='white';ctx.fillText(label.slice(0,30),74,235);}
    ctx.font='800 104px Arial, sans-serif';
    const lines=dLines(ctx,clip.headline,920,4);
    lines.forEach((line,n)=>{
      ctx.fillStyle='#ffffff';ctx.shadowColor='#000a';ctx.shadowBlur=12;
      ctx.fillText(line,74,1090+n*114);
    });
    ctx.shadowBlur=0;
    if(clip.subtitle){ctx.font='bold 43px Arial, sans-serif';ctx.fillStyle=s.accent;dLines(ctx,clip.subtitle,920,2).forEach((line,n)=>ctx.fillText(line,74,Math.min(1680,1120+lines.length*114)+n*50));}
  } else if(closing) {
    const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#172c39');g.addColorStop(1,'#34233d');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    ctx.textAlign='center';ctx.textBaseline='top';ctx.font='900 100px Impact, "Arial Black", sans-serif';ctx.fillStyle='white';
    dLines(ctx,s.brand.toUpperCase(),900,3).forEach((l,n)=>ctx.fillText(l,540,720+n*110));
    ctx.fillStyle=s.accent;ctx.fillRect(160,1080,760,5);ctx.font='bold 52px Arial, sans-serif';
    dLines(ctx,s.closing.toUpperCase(),900,3).forEach((l,n)=>ctx.fillText(l,540,1130+n*62));
  }
  ctx.restore();
}
async function dExport() {
  if(dBusy)return;
  if(!dClips.length)return toast('Agregá al menos un clip.');
  if(!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream)return toast('Este navegador no permite grabar el montaje. Probá Chrome o Safari actualizado.');
  const s=dSettings,total=dClips.reduce((a,c)=>a+c.duration,0)+(s.closing?3:0);
  if(total>45 || dClips.some(c=>c.start<0 || c.duration<.2 || c.start+c.duration>c.length+.1))return toast('Revisá los tiempos. El montaje admite hasta 45 segundos.');
  if(['ai','piper'].includes(s.narration) && !dVoice)return toast('Generá la voz IA primero.');
  if(s.narration==='file' && !dAudio)return toast('Elegí el archivo de audio.');
  dBusy=true;const b=$('[data-device=export]');if(b)b.disabled=true;
  let audio,stream,rec,vids=[];
  try {
    let dest=null,sound=null;
    if(s.narration!=='none' || s.music){
      const Audio=window.AudioContext || window.webkitAudioContext;
      if(!Audio)throw Error('Este navegador no admite la mezcla de audio.');
      audio=new Audio();await audio.resume();dest=audio.createMediaStreamDestination();
    }
    if(['ai','piper'].includes(s.narration)) {
      const buf=audio.createBuffer(1,dVoice.samples.length,dVoice.rate);buf.copyToChannel(dVoice.samples,0);sound=buf;
    } else if(s.narration==='file')sound=await audio.decodeAudioData(await dAudio.arrayBuffer());
    if(sound && sound.duration>total+1)throw Error('La narración dura más que el montaje. Acortá el guion o alargá los clips.');
    dStatus('Preparando clips…');
    let current=await dPrepare(dClips[0]);vids.push(current);
    const canvas=document.createElement('canvas');canvas.width=Number(s.quality);canvas.height=canvas.width*16/9;
    const ctx=canvas.getContext('2d');
    stream=canvas.captureStream(24);dest?.stream.getAudioTracks().forEach(t=>stream.addTrack(t));
    rec=dRecorder(stream);const pieces=[];let recordingError=null;
    const finished=new Promise(resolve=>{rec.ondataavailable=e=>{if(e.data.size)pieces.push(e.data);};rec.onstop=resolve;rec.onerror=()=>{recordingError=Error('Falló la grabación. Probá 540p u otro navegador.');};});
    if(dClips[0].kind!=='image')await current.play();
    dFrame(ctx,canvas,current,dClips[0],0,0,dClips.length+(s.closing?1:0));
    rec.start();
    if(sound){const src=audio.createBufferSource();src.buffer=sound;src.connect(dest);src.start();}
    if(s.music)makeMusic(audio,dest,total);
    let elapsed=0,previous=null;
    for(let n=0;n<dClips.length;n++) {
      const clip=dClips[n],v=current;
      const next=n+1<dClips.length?dPrepare(dClips[n+1]).then(video=>({video}),error=>({error})):null;
      const start=performance.now();
      await new Promise((resolve,reject)=>{
        const hidden=()=>{if(document.hidden){cleanup();reject(Error('La página quedó en segundo plano. Volvé a exportar con la pestaña visible.'));}};
        const cleanup=()=>document.removeEventListener('visibilitychange',hidden);
        document.addEventListener('visibilitychange',hidden);
        function frame(now) {
          try{
            if(recordingError || rec.state==='inactive')throw recordingError || Error('La grabación se detuvo antes de terminar.');
            const local=Math.min(clip.duration,(now-start)/1000),p=(elapsed+local)/total;
            dFrame(ctx,canvas,v,clip,p,n,dClips.length+(s.closing?1:0),false,local/clip.duration);
            if(previous && local<.3){ctx.save();ctx.globalAlpha=1-local/.3;ctx.drawImage(previous,0,0);ctx.restore();}
            dStatus('Exportando… '+Math.round(p*100)+'%');
            if(local<clip.duration)requestAnimationFrame(frame);else {cleanup();resolve();}
          }catch(err){cleanup();reject(err);}
        }
        requestAnimationFrame(frame);
      });
      if(!previous){previous=document.createElement('canvas');previous.width=canvas.width;previous.height=canvas.height;}
      previous.getContext('2d').drawImage(canvas,0,0);
      dReleaseVideo(v);vids=vids.filter(x=>x!==v);elapsed+=clip.duration;
      if(next) {
        const prepared=await next;if(prepared.error)throw prepared.error;
        current=prepared.video;vids.push(current);if(dClips[n+1].kind!=='image')await current.play();
      }
    }
    if(s.closing) {
      const start=performance.now();
      await new Promise(resolve=>{function frame(now){dFrame(ctx,canvas,null,null,1,0,0,true);if(now-start<3000)requestAnimationFrame(frame);else resolve();}requestAnimationFrame(frame);});
    }
    if(rec.state!=='inactive')rec.stop();await finished;
    if(recordingError)throw recordingError;
    const actual=rec.mimeType || 'video/webm';
    const format=actual.includes('mp4')?'mp4':'webm',blob=new Blob(pieces,{type:actual});
    if(!blob.size)throw Error('El navegador no produjo el archivo. Probá 540p y mantené la página abierta.');
    const v={id:uid(),title:s.brand || 'Video vertical',date:today(),format};
    try {await write('video:'+v.id,blob);state.videos.unshift(v);await save();await showVideo(v.id);}
    catch(err){if(currentVideoUrl)URL.revokeObjectURL(currentVideoUrl);currentVideoUrl=URL.createObjectURL(blob);modal(modalHead('Video listo')+'<video controls playsinline src="'+currentVideoUrl+'"></video><a class="primary link" download="magic-marketing-video.'+format+'" href="'+currentVideoUrl+'">Descargar video</a>');}
    dStatus('Exportación terminada en '+format.toUpperCase()+'.');
  }finally{
    if(rec && rec.state==='recording')rec.stop();
    stream?.getTracks().forEach(t=>t.stop());vids.forEach(dReleaseVideo);
    if(audio)await audio.close();dBusy=false;if(b)b.disabled=false;
  }
}
document.addEventListener('input',e=>{
  const el=e.target;
  if(el.dataset.dset) {
    dSettings[el.dataset.dset]=el.type==='checkbox'?el.checked:el.value;
    if(['script','voice','narration','piperVoice','pace'].includes(el.dataset.dset))dClearVoice();
  }
  if(el.dataset.dclip){const c=dClips.find(x=>x.id===el.dataset.dclip);if(c)c[el.dataset.key]=el.type==='number'?Number(el.value):el.value;}
});
document.addEventListener('change',async e=>{
  const el=e.target;
  if(['dPhotos','dVideos'].includes(el.id)){
    const files=[...el.files];el.value='';
    dImportQueue=dImportQueue.then(()=>dAddFiles(files)).catch(err=>toast(err.message));
    await dImportQueue;
  }
  if(el.id==='dAudio'){dAudio=el.files[0] || null;dRefresh();}
  if(el.dataset.dset==='narration' || el.dataset.dset==='voice')dRefresh();
});
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-device]');if(!b)return;
  const action=b.dataset.device,n=dClips.findIndex(c=>c.id===b.dataset.id);
  if(action==='auto'){dAutoMontage();dAutoStory(true);dRefresh();toast('Montaje organizado');return;}
  if(action==='remove' && n>=0){URL.revokeObjectURL(dClips[n].url);dClips.splice(n,1);dRefresh();return;}
  if(action==='up' && n>0){[dClips[n-1],dClips[n]]=[dClips[n],dClips[n-1]];dRefresh();return;}
  if(action==='down' && n>=0 && n<dClips.length-1){[dClips[n+1],dClips[n]]=[dClips[n],dClips[n+1]];dRefresh();return;}
  try {if(action==='voice')await dGenerateVoice();if(action==='export')await dExport();}
  catch(err){toast(err.message || 'No se pudo completar la operación.');dStatus(err.message);dBusy=false;if(b)b.disabled=false;}
});
