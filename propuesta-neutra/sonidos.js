/* Un solo sonido para todos los libros: un «pin» de campanita, sintetizado en el navegador (sin archivos ni derechos de terceros).
   tocar() suena al abrir; tocar(true) es la versión suave al pasar el cursor. */
const Sonidos=(()=>{
  const pintar=(c,dest,t,vol)=>{
    const s=c.createGain();s.gain.value=vol;s.connect(dest);
    [[1046.5,1.1,.3],[2888,.5,.09],[5651,.22,.04]].forEach(([f,d,v])=>{
      const o=c.createOscillator(),g=c.createGain();o.frequency.value=f;
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);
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
  /* los navegadores no dejan sonar nada hasta el primer clic o toque */
  const despertar=()=>{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;if(!c){c=new A();sal=salida(c)}if(c.state!=='running')c.resume()};
  return{
    pintar,salida,despertar,callar,
    get mudo(){return mudo},
    silenciar(v){mudo=v;try{localStorage.setItem('mesita-mudo',v?'1':'0')}catch(e){}if(v)callar()},
    tocar(suave){
      if(mudo)return false;
      if(!suave)despertar();if(!c||(suave&&c.state!=='running'))return false;
      callar();act=pintar(c,sal,c.currentTime+.03,suave?.32:.75);return true}
  };
})();
