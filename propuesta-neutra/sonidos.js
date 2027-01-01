/* Tres sonidos cortos, iguales para todos los libros y sintetizados en el navegador (sin archivos ni derechos de terceros):
   pin (al pasar el cursor), abrir y cerrar (más sutiles: una nota redonda que sube o baja). */
const Sonidos=(()=>{
  /* cada nota: [inicio, frecuencia, frecuencia final, duración, ataque, volumen] */
  const S={
    pin:[[0,1046.5,0,1.1,.006,.16],[0,2888,0,.5,.006,.048],[0,5651,0,.22,.006,.02]],
    abrir:[[0,440,587,.3,.03,.07],[.09,880,0,.4,.04,.022]],
    cerrar:[[0,587,392,.32,.03,.065],[.02,1174,784,.18,.03,.014]]
  };
  /* los altavoces de móvil apenas dan graves: ahí abrir y cerrar suben de tono y de volumen */
  const movil=matchMedia('(hover:none)').matches;
  const pintar=(c,dest,t0,cual,peq=movil)=>{
    const s=c.createGain(),tono=peq&&cual!=='pin'?1.6:1;s.gain.value=!peq?1:cual==='pin'?1.3:2.4;s.connect(dest);
    S[cual].forEach(([dt,f0,fin0,d,a,v])=>{
      const f=f0*tono,fin=fin0*tono, o=c.createOscillator(),g=c.createGain(),t=t0+dt;o.frequency.setValueAtTime(f,t);if(fin)o.frequency.exponentialRampToValueAtTime(fin,t+d*.5);
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d);
      o.connect(g).connect(s);o.start(t);o.stop(t+d+.05)});
    return s};
  /* salida: un poco de sala y un limitador para que nunca sature */
  const salida=c=>{
    const e=c.createGain(),l=c.createDynamicsCompressor(),r=c.createConvolver(),w=c.createGain(),n=c.sampleRate*1.5|0,b=c.createBuffer(2,n,c.sampleRate);
    for(let h=0;h<2;h++){const d=b.getChannelData(h);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3.2}
    r.buffer=b;w.gain.value=.3;l.threshold.value=-14;l.ratio.value=6;e.connect(l);e.connect(r).connect(w).connect(l);l.connect(c.destination);return e};
  let c=null,sal=null,act=null,mudo=false;
  try{mudo=localStorage.getItem('mesita-mudo')==='1'}catch(e){}
  const callar=()=>{if(act&&c){const g=act.gain,t=c.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(0,t+.18);const a=act;setTimeout(()=>a.disconnect(),260);act=null}};
  /* se prepara al cargar: si el navegador ya deja sonar en esta web, el primer hover suena. Si no, hace falta un clic, un toque o una tecla */
  const crear=()=>{const A=window.AudioContext||window.webkitAudioContext;if(A&&!c){c=new A();sal=salida(c)}};
  const despertar=()=>{crear();if(c&&c.state!=='running')c.resume()};
  crear();
  return{
    pintar,salida,despertar,callar,
    get mudo(){return mudo},
    silenciar(v){mudo=v;try{localStorage.setItem('mesita-mudo',v?'1':'0')}catch(e){}if(v)callar()},
    /* gesto: viene de un clic o un toque, así que puede despertar el audio */
    tocar(cual,gesto=cual!=='pin'){
      if(mudo)return false;
      if(gesto)despertar();if(!c||(!gesto&&c.state!=='running'))return false;
      callar();act=pintar(c,sal,c.currentTime+.01,cual);return true}
  };
})();
