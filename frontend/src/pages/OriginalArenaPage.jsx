import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { originalPreviewRoster } from '@/content/originals';
import { prepareBattle } from '@/game/prebattle';
import { BattleCanvas, makeSnapshot } from '@/components/battle/BattleCanvas';
import './OriginalDesignsPage.css';

export default function OriginalArenaPage() {
  const [lead,setLead]=useState(0), [terrain,setTerrain]=useState('pitch');
  const [snap,setSnap]=useState(null), [error,setError]=useState(''), [busy,setBusy]=useState(false);
  const [paused,setPausedState]=useState(false), [speed,setSpeedState]=useState(1);
  const stateRef=useRef(null), speedRef=useRef(1), pausedRef=useRef(false), rendererRef=useRef(null), request=useRef(0);
  const setPaused=useCallback(value=>{pausedRef.current=value;setPausedState(value);},[]);
  const setSpeed=value=>{speedRef.current=value;setSpeedState(value);};
  useEffect(()=>()=>{request.current++;},[]);
  async function start() {
    const token=++request.current;
    setBusy(true);setError('');setPaused(true);
    try {
      if(originalPreviewRoster.length!==12) throw new Error('The twelve-species artwork batch is incomplete.');
      const ordered=Array.from({length:12},(_,i)=>originalPreviewRoster[(lead+i)%12]);
      const state=await prepareBattle({creatures:Object.fromEntries(ordered.map(c=>[c.id,c])),unlockedIds:new Set(ordered.map(c=>c.id)),playerIds:ordered.slice(0,6).map(c=>c.id),npcIds:ordered.slice(6).map(c=>c.id),terrainId:terrain,seed:12001,autoPick:true,archetypeId:'tactician',slot:3,artPreview:true});
      if(token!==request.current) return;
      stateRef.current=state;setSnap(makeSnapshot(state,0));setPaused(false);
    } catch(err) { if(token===request.current) setError(err.message); }
    finally { if(token===request.current) setBusy(false); }
  }
  return <main className="original-arena">
    <header><Link to="/designs">← Creature studio</Link><h1>Preview arena</h1><p>Twelve original creatures · six against six · seed 12001. Exhibition only, including Bathyridge; no unlocks, rewards or save changes.</p></header>
    <div className="sprite-toolbar"><label>Lead creature <select value={lead} onChange={e=>setLead(Number(e.target.value))}>{originalPreviewRoster.map((c,i)=><option key={c.id} value={i}>{c.displayName}</option>)}</select></label><label>Terrain <select value={terrain} onChange={e=>setTerrain(e.target.value)}>{['pitch','shoreline','cavern','snowfield'].map(t=><option key={t}>{t}</option>)}</select></label><button onClick={start} disabled={busy}>{busy?'Preparing…':snap?'Restart battle':'Start battle'}</button></div>
    {error&&<p role="alert">{error}</p>}
    <div className="original-battle-stage">
      {snap ? <><BattleCanvas stateRef={stateRef} speedRef={speedRef} pausedRef={pausedRef} rendererRef={rendererRef} onSnapshot={setSnap} onForcePause={setPaused}/>
        <div className="original-battle-status"><strong>Rival · {snap.npc.name}</strong><span>{snap.npc.hp} / {snap.npc.maxHp} HP</span><span>{snap.npc.bench.filter(u=>u.hp>0).length} remaining</span></div>
        <div className="original-battle-bottom"><div className="original-battle-status"><strong>You · {snap.player.name}</strong><span>{snap.player.hp} / {snap.player.maxHp} HP</span><span>{snap.player.bench.filter(u=>u.hp>0).length} remaining</span></div><div className="sprite-toolbar"><button onClick={()=>setPaused(!paused)}>{paused?'Resume battle':'Pause battle'}</button>{[1,2,4].map(n=><button key={n} aria-pressed={speed===n} onClick={()=>setSpeed(n)}>{n}×</button>)}<output>{snap.phase==='ended'?`${snap.winner==='player'?'Your team':'Rival team'} wins`:`Tick ${snap.tick}`}</output></div></div></> : <p className="original-arena-empty">Choose a lead creature and start a battle.<br/>Your team uses rear sprites; the rival uses front sprites.</p>}
    </div>
    {snap&&<p className="original-decode-report" role="status">{stateRef.current.meta.spriteStats.decoded.length} sprite decodes this match · {stateRef.current.meta.spriteStats.fallbacks.length} fallbacks · automatic team selection after fainting</p>}
  </main>;
}
