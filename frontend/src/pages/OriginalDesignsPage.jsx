import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Search, Leaf } from 'lucide-react';
import { originalRoster, originalCreatures, originalMoves, originalAbilityLabels } from '@/content/originals';
import distribution from '@/content/originals/distribution.json';
import { buildMoveset } from '@/game/moves';
import { TypeBadge } from '@/components/TypeBadge';
import { TYPES } from '@/lib/types';
import './OriginalDesignsPage.css';
import OriginalSpriteGallery from '@/components/OriginalSpriteGallery';

const number = n => String(n).padStart(3,'0');
export default function OriginalDesignsPage() {
  const [query,setQuery]=useState('');
  const [type,setType]=useState('all');
  const [rarity,setRarity]=useState('all');
  const [role,setRole]=useState('all');
  const [selected,setSelected]=useState(100001);
  const filtered=useMemo(()=>originalRoster.filter(c=>
    (type==='all'||c.types.includes(type))&&(rarity==='all'||c.rarity===rarity)&&
    (role==='all'||c.role===role)&&`${c.displayName} ${c.animal} ${c.habitat} ${c.familyId} ${number(c.number)}`.toLowerCase().includes(query.toLowerCase().trim())
  ),[query,type,rarity,role]);
  const current=originalCreatures[selected];
  const family=originalRoster.filter(c=>c.familyId===current.familyId);
  const moves=buildMoveset(current,originalMoves);
  return <div className="design-page">
    <header className="design-header"><Link to="/" className="design-back"><ArrowLeft size={16}/> Arena Dex</Link><span className="design-edition">FIELD NOTES / VOL. 01</span></header>
    <main className="design-main">
      <section className="design-intro">
        <div><p className="design-kicker"><Leaf size={15}/> THE ORIGINAL COLLECTION</p><h1>A world of<br/><em>unfamiliar wildlife.</em></h1><p className="design-deck">150 creatures. Seventeen elements. From reed-bed foragers to the keepers of the deep — explore the first designs for a new Arena roster.</p></div>
        <aside className="design-note"><span className="design-dot"/> IN DEVELOPMENT<p>The first twelve creatures have front and rear animation sets. Inspect them below and try the exhibition arena. The remaining 138 and full campaign integration are still in production.</p><a href="#catalogue">Explore the catalogue <ArrowUpRight size={16}/></a></aside>
      </section>
      <OriginalSpriteGallery/>
      <section aria-labelledby="study-title" className="design-study"><div className="design-section-top"><div><p className="design-kicker">01 / VISUAL EXPLORATION</p><h2 id="study-title">First encounters</h2></div><span>12 designs · front & rear studies</span></div>
        <a href="/originals/design/representative-study-v1.png" target="_blank" rel="noreferrer" aria-label="Open full-size creature concept study"><img src="/originals/design/representative-study-v1.png" alt="Front and rear concept views of Reedlet, Thimblereed, Sedgewarden, Cindrick, Hearthorn, Rillip, Prismantis, Voltrivet, Breakerbill, Bastilimp, Drakarn and Bathyridge."/></a>
        <p className="design-caption">Concept study 01. These studies establish silhouettes and materials; they are not final battle sprites. Open the image to inspect the full study.</p>
      </section>
      <section id="catalogue" aria-labelledby="catalogue-title"><div className="design-section-top"><div><p className="design-kicker">02 / SPECIES INDEX</p><h2 id="catalogue-title">The field catalogue</h2></div><span aria-live="polite" data-testid="design-count">{filtered.length} / 150 species</span></div>
        <div className="design-filters"><label className="design-search"><Search size={17}/><span className="sr-only">Search designs</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Name, animal, habitat or number…"/></label>
          <label><span className="sr-only">Filter by type</span><select value={type} onChange={e=>setType(e.target.value)}><option value="all">All types</option>{TYPES.map(t=><option key={t} value={t}>{t}</option>)}</select></label>
          <label><span className="sr-only">Filter by rarity</span><select value={rarity} onChange={e=>setRarity(e.target.value)}><option value="all">All rarities</option>{['ordinary','legendary','mythical'].map(t=><option key={t} value={t}>{t}</option>)}</select></label>
          <label><span className="sr-only">Filter by role</span><select value={role} onChange={e=>setRole(e.target.value)}><option value="all">All roles</option>{['balanced','physical','special','defense','speed','utility'].map(t=><option key={t} value={t}>{t}</option>)}</select></label>
        </div>
        <div className="design-catalogue"><div className="design-list" aria-label="Creature designs">
          {filtered.map(c=><button key={c.id} className={`design-row ${selected===c.id?'selected':''}`} onClick={()=>setSelected(c.id)} aria-pressed={selected===c.id}><span className="design-num">{number(c.number)}</span><span className="design-row-name"><strong>{c.displayName}</strong><small>{c.animal}</small></span><span className="design-types">{c.types.map(t=><TypeBadge key={t} type={t}/>)}</span><ArrowUpRight size={15}/></button>)}
          {!filtered.length&&<p className="design-empty">No creatures match these filters. Try another animal, type or habitat.</p>}
        </div><article className="design-detail" aria-label="Selected creature details"><p className="design-kicker">SPECIMEN {number(current.number)} / {current.rarity.toUpperCase()}</p><h3 data-testid="design-selected">{current.displayName}</h3><div className="design-types">{current.types.map(t=><TypeBadge key={t} type={t} size="lg"/>)}</div><p className="design-brief">{current.visualBrief}</p>
          <dl className="design-facts"><div><dt>Habitat</dt><dd>{current.habitat}</dd></div><div><dt>Battle role</dt><dd>{current.role}</dd></div><div><dt>Evolution stage</dt><dd>{current.stage}</dd></div><div><dt>Artwork</dt><dd>{current.animFront?'Animation batch 01':'In production'}</dd></div></dl>
          <h4>Base stats <span>{current.bst} total</span></h4><div className="design-stats">{Object.entries(current.stats).map(([k,v])=><div key={k}><span>{k.toUpperCase()}</span><i style={{'--stat':`${Math.min(100,v/180*100)}%`}}/><b>{v}</b></div>)}</div>
          <h4>Abilities</h4>{current.abilities.map(a=><p className="design-ability" key={a}><strong>{originalAbilityLabels[a].name}</strong><span>{originalAbilityLabels[a].description}</span></p>)}
          <h4>Battle loadout</h4><ul className="design-moves">{moves.map(m=><li key={m.id}><strong>{originalMoves[m.id].displayName}</strong><span>{m.shape} · {m.power?`${m.power} power`:'utility'}</span></li>)}</ul>
          {family.length>1&&<><h4>Evolution family</h4><div className="design-family">{family.map(c=><button key={c.id} onClick={()=>setSelected(c.id)} aria-pressed={c.id===selected}>{c.displayName}{c.evolvesFrom&&<small>from {originalCreatures[c.evolvesFrom].displayName}</small>}</button>)}</div></>}
        </article></div>
      </section>
      <section className="design-distribution"><div className="design-section-top"><div><p className="design-kicker">03 / COLLECTION BALANCE</p><h2>Familiar proportions.<br/>New identities.</h2></div><p>139 ordinary · 8 legendary · 3 mythical<br/>71 starters · 82 single-type · 68 dual-type</p></div><div className="design-type-grid">{distribution.types.map(r=><div key={r.label}><TypeBadge type={r.label}/><strong>{r.actual}<small> / {r.target} target</small></strong></div>)}</div><p className="design-caption">Targets are the measured Gen IV roster scaled to 150. Dual-type creatures count in both types. Data validation does not establish final battle balance or artwork quality.</p></section>
      <footer className="design-footer"><span>ARENA DEX / ORIGINAL CREATURES</span><span>Design draft 01 · No progress is changed on this page.</span></footer>
    </main>
  </div>;
}
