import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { originalPreviewRoster } from '@/content/originals';
import { ensureSprite } from '@/game/render/sprites';

function SpritePair({ creature, playing, frame, scale }) {
  const canvas = useRef(null);
  const [entries,setEntries] = useState(null);
  const [error,setError] = useState('');
  useEffect(() => {
    let live = true;
    Promise.all(['front','back'].map(v => ensureSprite(creature,v)))
      .then(value => { if(live) setEntries(value); })
      .catch(err => { if(live) setError(err.message); });
    return () => { live = false; };
  },[creature]);
  useEffect(() => {
    if(!entries) return;
    const ctx = canvas.current.getContext('2d');
    let raf;
    const draw = now => {
      ctx.clearRect(0,0,192,96);
      entries.forEach((e,i) => ctx.drawImage(e.frames[playing ? Math.floor(now/140)%e.frames.length : frame%e.frames.length],i*96,0));
      if(playing) raf = requestAnimationFrame(draw);
    };
    draw(performance.now());
    return () => cancelAnimationFrame(raf);
  },[entries,playing,frame]);
  return <article className="sprite-card"><h3>{creature.displayName}</h3>
    <div className="sprite-scroll"><canvas ref={canvas} width="192" height="96" style={{width:192*scale,height:96*scale}} aria-label={`${creature.displayName} front and rear animation`}/></div>
    <p>FRONT / REAR · {creature.types.join(' / ')}</p>
    <small role="status">{error || (entries ? `${entries[0].frames.length} + ${entries[1].frames.length} decoded frames` : 'Decoding…')}</small>
  </article>;
}

export default function OriginalSpriteGallery() {
  const [playing,setPlaying] = useState(() => !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const [frame,setFrame] = useState(0);
  const [scale,setScale] = useState(1);
  return <section className="sprite-gallery" aria-labelledby="sprites-title">
    <div className="design-section-top"><div><p className="design-kicker">ANIMATION BATCH / 01</p><h2 id="sprites-title">Twelve creatures, brought to life.</h2></div><Link className="sprite-action" to="/designs/arena">Enter the preview arena →</Link></div>
    <p>Front and rear views, each with six drawn poses. Inspect the breathing, blinks and secondary motion, then watch them battle. This exhibition does not change your campaign progress.</p>
    <div className="sprite-toolbar"><button onClick={()=>setPlaying(!playing)}>{playing?'Pause animations':'Play animations'}</button><button onClick={()=>{setPlaying(false);setFrame((frame+1)%6);}}>Next frame</button><span>{playing?'Playing · 840 ms loop':`Frame ${frame+1} / 6`}</span><label>Display size <select value={scale} onChange={e=>setScale(Number(e.target.value))}>{[0.5,1,2,4].map(n=><option key={n} value={n}>{n}× · {96*n}px</option>)}</select></label></div>
    <div className="sprite-grid">{originalPreviewRoster.map(c=><SpritePair key={c.id} creature={c} playing={playing} frame={frame} scale={scale}/>)}</div>
  </section>;
}
