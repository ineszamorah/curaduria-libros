/* Un sonido corto por libro, sintetizado en el navegador: sin archivos ni derechos de terceros.
   La clave es el id del libro. tocar(id) suena entero; tocar(id, true) es la versión suave al pasar el cursor. */
const Sonidos=(()=>{
  const N={};['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'].forEach((n,i)=>{for(let o=1;o<9;o++)N[n+o]=440*2**((i-9)/12+o-4)});
  let ruido=null;
  const buf=c=>{
    if(ruido&&ruido.sampleRate===c.sampleRate)return ruido;
    ruido=c.createBuffer(1,c.sampleRate*3,c.sampleRate);const d=ruido.getChannelData(0);
    for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return ruido};
  /* herramientas: nota, soplo de ruido y campana */
  function kit(c,out,t0){
    const env=(g,t,d,a,v)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d)};
    const nota=(t,f,d,{v=.3,a=.008,type='sine',curva,vib}={})=>{
      const o=c.createOscillator(),g=c.createGain();o.type=type;t+=t0;o.frequency.setValueAtTime(f,t);
      (curva||[]).forEach(([dt,h])=>o.frequency.exponentialRampToValueAtTime(h,t+dt));
      if(vib){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=vib[0];lg.gain.value=vib[1];l.connect(lg).connect(o.frequency);l.start(t+(vib[2]||0));l.stop(t+d)}
      env(g,t,d,a,v);o.connect(g).connect(out);o.start(t);o.stop(t+d+.05)};
    const soplo=(t,d,{v=.3,a=.01,type='bandpass',f=1000,q=1,curva}={})=>{
      const s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=buf(c);s.loop=true;t+=t0;
      b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);(curva||[]).forEach(([dt,h])=>b.frequency.exponentialRampToValueAtTime(h,t+dt));
      env(g,t,d,a,v);s.connect(b).connect(g).connect(out);s.start(t,Math.random()*2);s.stop(t+d+.05)};
    const campana=(t,f,d,v=.25)=>{nota(t,f,d,{v});nota(t,f*2.76,d*.45,{v:v*.32});nota(t,f*5.4,d*.2,{v:v*.14})};
    const cuerda=(t,f,d,v=.3)=>{nota(t,f,d,{v,type:'triangle',a:.003});nota(t,f*2,d*.5,{v:v*.35,a:.003});nota(t,f*3,d*.25,{v:v*.18,a:.003})};
    return{nota,soplo,campana,cuerda}}
  const P={
    30:k=>['C5','E5','G5','B5','D6'].forEach((n,i)=>{k.campana(i*.16,N[n],2.4-i*.16,.17);k.nota(i*.1,N[n]/2,2.3,{v:.05,a:.7})}), /* luz que se abre */
    31:k=>{const c=[[.45,640],[1.25,600],[2,330]];k.nota(0,300,2.1,{v:.3,a:.3,curva:c,vib:[5.5,9,.5]});k.nota(0,600,2,{v:.06,a:.35,curva:c.map(([t,f])=>[t,f*2]),vib:[5.5,18,.5]});k.soplo(0,2,{v:.04,a:.4,f:700,q:2})}, /* aullido */
    32:k=>{k.soplo(0,2.6,{v:.42,a:1,type:'lowpass',f:300,q:.5,curva:[[1.1,1700],[2.5,260]]});k.soplo(.5,2,{v:.06,a:.7,type:'highpass',f:3500});k.campana(.9,N.E5,1.6,.1)}, /* ola */
    33:k=>{[[176,.3],[177.6,.3],[482,.12],[920,.05]].forEach(([f,v])=>k.nota(0,f,2.9,{v,a:.03}));k.nota(0,352,2.4,{v:.14,a:.03})}, /* cuenco tibetano */
    34:k=>[['A4',0,.42],['C5',.34,.34],['D5',.6,.34],['E5',.86,.42],['D5',1.2,.3],['A4',1.44,1]].forEach(([n,t,d])=>{k.nota(t,N[n],d,{v:.26,a:.05,vib:[5,4,.15]});k.nota(t,N[n]*3,d*.8,{v:.025,a:.05});k.soplo(t,d,{v:.16,a:.03,f:N[n],q:9})}), /* zampoña */
    35:k=>[0,.95,1.9].forEach(t=>{k.nota(t,95,.26,{v:.6,curva:[[.14,52]]});k.nota(t,190,.13,{v:.16,curva:[[.1,90]]});k.nota(t+.24,80,.3,{v:.42,curva:[[.16,46]]});k.nota(t+.24,160,.12,{v:.11,curva:[[.1,80]]})}), /* latido */
    36:k=>[['G4',0],['B4',.17],['D5',.34],['F#5',.68]].forEach(([n,t],i)=>{k.nota(t,N[n],i===3?1.1:.4,{v:.34,a:.004});k.nota(t,N[n]*4,.12,{v:.1,a:.003})}), /* marimba que pregunta */
    37:k=>[['C6',0],['E6',.12],['G6',.24],['E6',.36],['C7',.5]].forEach(([n,t],i)=>k.campana(t,N[n],i===4?1:.35,.17)), /* xilófono de juguete */
    38:k=>[['E5',0],['G5',.36],['C6',.72],['B5',1.08],['G5',1.44],['E5',1.8]].forEach(([n,t])=>{k.campana(t,N[n],1.2,.16);k.nota(t,N[n]/2,.9,{v:.05})}), /* nana */
    39:k=>{[[0,3100],[.13,3500],[.26,2900],[.85,3900],[.96,4200],[1.07,3800],[1.6,2700],[1.74,3300]].forEach(([t,f])=>k.nota(t,f,.11,{v:.11,a:.015,curva:[[.05,f*1.22],[.1,f*.9]]}));k.soplo(0,2.3,{v:.045,a:.8,type:'highpass',f:2600})}, /* pájaros y hojas */
    40:k=>{k.soplo(0,.3,{v:.4,a:.05,f:2200,q:.8,curva:[[.25,5200]]});k.soplo(.24,1.3,{v:.16,a:.06,type:'lowpass',f:1500,curva:[[1.1,380]]});k.nota(1.15,620,.2,{v:.24,curva:[[.09,1350]]})}, /* cerilla y gota */
    41:k=>[[0,520],[.3,690],[.52,580],[.95,780],[1.1,920]].forEach(([t,f])=>{k.nota(t,f,.2,{v:.28,a:.004,curva:[[.08,f*2.1]]});k.nota(t+.04,f*2,.7,{v:.05})}), /* gotas */
    42:k=>{[0,.13,.25,.38,.5,.72].forEach((t,i)=>k.soplo(t,i===5?.42:.12,{v:.34,a:.02,f:i%2?2600:1900,q:1.6,curva:[[.1,i%2?1900:2700]]}));k.nota(1.14,1500,.05,{v:.16,a:.002})}, /* rotulador */
    43:k=>{[0,.5,1,1.5].forEach((t,i)=>{k.nota(t,i%2?1500:2000,.05,{v:.3,a:.001,type:'triangle'});k.soplo(t,.03,{v:.3,a:.001,f:i%2?2600:3600,q:3})});k.nota(.2,70,2.2,{v:.16,a:1,curva:[[2,280]]});k.nota(.2,140,2.2,{v:.07,a:1,curva:[[2,560]]})}, /* reloj y espacio */
    44:k=>['D4','A4','D5','F5','A5','G5'].forEach((n,i)=>k.cuerda(i*.15+(i===5?.25:0),N[n],1.7,.24)), /* lira */
    45:k=>['E5','G#5','C6','D6','F#6'].forEach((n,i)=>k.campana(i*.2,N[n],1.7,.15)), /* celesta con misterio */
    46:k=>{k.nota(0,420,.42,{v:.2,a:.03,curva:[[.38,1700]]});k.soplo(.42,.75,{v:.4,a:.01,type:'lowpass',f:3800,curva:[[.6,420]]});[0,.1,.2,.3].forEach((d,i)=>k.nota(.95+d,210+i*55,.13,{v:.26,a:.005,curva:[[.06,390+i*60],[.12,230+i*55]]}))} /* viñeta: silbido, ¡splash! y boing */
  };
  const pintar=(c,dest,id,t0,vol)=>{
    const g=c.createGain();g.gain.value=vol;g.connect(dest);P[id](kit(c,g,t0));return g};
  /* salida: un poco de sala y un limitador para que nunca sature */
  const salida=c=>{
    const e=c.createGain(),l=c.createDynamicsCompressor(),r=c.createConvolver(),w=c.createGain(),n=c.sampleRate*1.5|0,b=c.createBuffer(2,n,c.sampleRate);
    for(let h=0;h<2;h++){const d=b.getChannelData(h);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3.2}
    r.buffer=b;w.gain.value=.3;l.threshold.value=-14;l.ratio.value=6;e.connect(l);e.connect(r).connect(w).connect(l);l.connect(c.destination);return e};
  let c=null,sal=null,act=null,mudo=false;
  try{mudo=localStorage.getItem('mesita-mudo')==='1'}catch(e){}
  const callar=()=>{if(act&&c){const g=act.gain,t=c.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(0,t+.18);const a=act;setTimeout(()=>a.disconnect(),260);act=null}};
  /* los navegadores no dejan sonar nada hasta el primer clic o toque */
  const despertar=()=>{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;if(!c){c=new A();sal=salida(c)}if(c.state!=='running')c.resume()};
  return{
    P,pintar,salida,despertar,callar,
    get mudo(){return mudo},
    silenciar(v){mudo=v;try{localStorage.setItem('mesita-mudo',v?'1':'0')}catch(e){}if(v)callar()},
    tocar(id,suave){
      if(mudo||!P[id])return false;
      if(!suave)despertar();if(!c||(suave&&c.state!=='running'))return false;
      callar();act=pintar(c,sal,id,c.currentTime+.03,suave?.32:.75);return true}
  };
})();
