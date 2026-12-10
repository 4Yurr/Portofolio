import { createElement, useState } from 'react'
import { useLang } from '../data/portfolioLang'
import { nodes, edges } from './tech-stack/constellation'
import './Constellation.css'

const lookup = new Map(nodes.map(node => [node.name, node]))

export default function TechStackConstellation() {
  const english = useLang() === 'EN'
  const [selected, select] = useState('React')
  const [hover, setHover] = useState(null)
  const [focus, setFocus] = useState(null)
  const active = hover || focus || selected
  const node = lookup.get(active)
  const neighbors = edges.filter(edge => edge.includes(active)).map(([a, b]) => a === active ? b : a)
  function pin(name) {
    select(name)
    setHover(null)
    setFocus(null)
  }
  return <div className="constellation" data-nav-content>
    <h2 data-nav-heading className="section-title">Tech <span>Stack</span></h2>
    <div className="sky-scroll">
      <div className="sky-map">
        <div className="sky-sectors" aria-hidden="true"><span>Frontend</span><span>Backend &amp; Data</span><span>AI / IoT &amp; Cloud</span></div>
        <svg className="sky-lines" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs><filter id="sky-glow" x="-30%" y="-30%" width="160%" height="160%" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation=".22" /><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
          {edges.map(([a,b]) => <line key={a+b} x1={lookup.get(a).x} y1={lookup.get(a).y} x2={lookup.get(b).x} y2={lookup.get(b).y} vectorEffect="non-scaling-stroke" className={a === active || b === active ? 'lit' : ''}/>)}
        </svg>
        {nodes.map(({name, x, y}) => <button key={name} type="button" className="sky-node" style={{left:x+'%', top:y+'%'}}
          data-state={name === active ? 'active' : neighbors.includes(name) ? 'neighbor' : 'dim'} aria-pressed={selected === name}
          onPointerEnter={e => e.pointerType === 'mouse' && setHover(name)} onPointerLeave={() => setHover(null)}
          onFocus={e => e.target.matches(':focus-visible') && setFocus(name)} onBlur={() => setFocus(null)} onClick={() => pin(name)}>
          {createElement(lookup.get(name).Icon, { "aria-hidden": true })}<span>{name}</span>
        </button>)}
      </div>
    </div>
    <div className="sky-panel">
      <node.Icon className="sky-emblem" aria-hidden="true"/>
      <div><h3>{active} <small>{!english && node.category === 'Tools' ? 'Alat' : node.category}</small></h3>
        <p>{english ? node.en : node.id}</p>
        <h4>{english ? 'Connected ecosystem' : 'Ekosistem terhubung'}</h4>
        <div className="sky-links" tabIndex={-1}>{neighbors.map(name => <button key={name} onClick={e => {pin(name); e.currentTarget.parentElement.focus()}}>{name}</button>)}</div>
      </div>
    </div>
  </div>
}
