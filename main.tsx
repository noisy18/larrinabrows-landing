import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {brand,nav,ids,t,services,contacts} from './config'
import {Scene3D,motion,ScrollAnimations} from './scene'
import '@fontsource/cormorant-garamond/400.css'
import '@fontsource/cormorant-garamond/400-italic.css'
import '@fontsource-variable/manrope'
import 'lenis/dist/lenis.css'
import './style.css'

const arrow=<span aria-hidden="true">↗</span>
function Logo(){return <a className="logo" href="#home">larrina<i>brows</i></a>}
function Links(){return <nav>{ids.map((x,i)=><a key={x} href={'#'+x}>{nav[i]}</a>)}</nav>}
function CTA({label=t.book,index=-1}){return <button className="cta" onClick={()=>openBook(index)}>{label}{arrow}</button>}
function Header(){
 const [open,set]=useState(false)
 return <header className={open?'open':''} onKeyDown={e=>e.key==='Escape'&&set(false)} onClick={e=>{if((e.target as Element).closest('a, .cta'))set(false)}}><Logo/><button className="toggle" aria-expanded={open} onClick={()=>set(!open)}>{open?t.close:t.menu}</button><Links/><CTA/></header>
}
function Stroke(){return <svg viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d="M1 34 Q158 -7 398 13 Q198 0 1 36Z" fill="currentColor"/></svg>}
function Hero(){return <section id="home"><Header/><div className="tag">{t.tag}</div>
<h1 aria-label={brand}>{[...brand].map((c,i)=><span aria-hidden key={i} style={{animationDelay:i*.045+'s'}}>{c}</span>)}<Stroke/></h1>
<div className="caption"><h2>{t.headline}</h2><p>{t.intro}</p><CTA/></div>
<a className="scroll" href="#philosophy"><b>↓</b>{t.scroll}</a><div className="counter">01 <u/> 06</div></section>}
function Photo({i}:{i:number|string}){return <div className={'photo p'+i}><img src={'/'+i+'.webp'} alt={+i===3?t.process:t.alt}/></div>}
function Philosophy(){return <section id="philosophy" className="spread"><Photo i={0}/><article><small>02　/　{t.ph}</small><h2>{t.words.slice(0,2).map(x=><div key={x}>{x}</div>)}<i id="ink">{t.words[2]}<em/></i></h2><p>{t.story}</p></article></section>}
function Services(){
 const [active,set]=useState(-1),[hover,show]=useState(0)
 function preview(i:number){show(i);motion.hover=i}
 return <section id="services"><small>03　/　{nav[0]}</small><h2>{t.art[0]} <i>{t.art[1]}</i></h2>
 <div className="list"><Photo key={hover} i={services[hover].image}/><div>{services.map((s,i)=><div className="row" key={i} onMouseEnter={()=>preview(i)} onFocus={()=>preview(i)}>
 <button aria-expanded={active===i} onClick={()=>{preview(i);set(active===i?-1:i)}}><small>0{i+1}</small><strong>{s.title}</strong>{active===i?'−':arrow}</button>
 {active===i&&<aside><p>{s.desc}</p><p>{s.duration||t.duration} · {s.price||t.price}</p><CTA index={i}/></aside>}</div>)}</div></div></section>}
function Portfolio(){
 const [idx,select]=useState(0),[split,change]=useState(50),dialog=useRef<HTMLDialogElement>(null)
 function pick(i:number){select((i+3)%3);change(50);dialog.current?.showModal()}
 return <section id="works"><div className="sticky"><small>04　/　{nav[1]}</small><h2>{t.gallery[0]} <i>{t.gallery[1]}</i></h2><p>{t.demo}</p>
 <div className="track">{[0,1,2].map(i=><button key={i} aria-label={t.compare+' '+(i+1)} onClick={()=>pick(i)} onFocus={e=>{if(e.target.matches(':focus-visible'))window.scrollTo(0,document.querySelector<HTMLElement>('#works')!.offsetTop+innerHeight*i/2)}}><Photo i={i}/><small>0{i+1}　/　{t.compare}　↗</small></button>)}</div></div>
 <dialog ref={dialog} className="light" data-lenis-prevent onKeyDown={e=>{if(e.target===dialog.current&&e.key==='ArrowRight')pick(idx+1)}}><Close/><p>{t.demo}</p>
 <div className="compare"><Photo i={idx}/><div style={{clipPath:'inset(0 '+(100-split)+'% 0 0)'}}><Photo i={idx}/></div><b style={{left:split+'%'}}/><input aria-label={t.compare} type="range" value={split} onChange={e=>change(+e.target.value)}/><small>{t.before}</small><small>{t.after}</small></div>
 <button aria-label={t.prev} onClick={()=>pick(idx-1)}>←</button>　0{idx+1} / 03　<button aria-label={t.next} onClick={()=>pick(idx+1)}>→</button></dialog></section>}
function Close(){return <button className="close" aria-label={t.close} onClick={e=>e.currentTarget.closest('dialog')?.close()}>×</button>}
function About(){return <section className="spread" id="about"><article><small>05　/　{nav[2]}</small><h2>{t.master[0]} <i>{t.master[1]}</i></h2>{t.bio.map(p=><p key={p}>{p}</p>)}</article><Photo i={3}/></section>}
function ContactList(){return <div className="contacts">{Object.values(contacts).some(Boolean)?Object.entries(contacts).map(([k,v],i)=>v&&(i===4||i===5?<span key={k}>{k} · {v}</span>:<a key={k} href={i===3?'tel:'+v:v}>{i===3?v:k} ↗</a>)):t.pending}</div>}
function Footer(){return <footer><Logo/><Links/><ContactList/>© {brand}</footer>}
let openBook:(i:number)=>void
function Booking(){
 const [index,set]=useState(-1),dialog=useRef<HTMLDialogElement>(null)
 openBook=i=>{set(i);dialog.current?.showModal()}
 return <section id="booking"><small>06　/　{nav[3]}</small><div className="ghost">{brand}<Stroke/></div><article><h2>{t.end[0]} <i>{t.end[1]}</i></h2><p>{t.sub}</p><CTA label={t.cta}/></article><Footer/>
 <dialog data-lenis-prevent ref={dialog}><Close/><h2>{t.book}</h2><select aria-label={t.choose} value={index} onChange={e=>set(+e.target.value)}><option value="-1">{t.choose}</option>{services.map((s,i)=><option key={i} value={i}>{s.title}</option>)}</select>
 {index>=0&&<p>{services[index].price||t.price} · {services[index].duration||t.duration}</p>}
 {!Object.values(contacts)[0]&&<p>{t.offline}</p>}<ContactList/></dialog></section>}
function Preloader(){return <div id="loader" role="status" aria-label={t.loading}>{brand}<u/></div>}
function CustomCursor(){return <div id="cursor"/>}
function App(){return <><Preloader/><main><Hero/><Philosophy/><Services/><Portfolio/><About/><Booking/></main><Scene3D/><ScrollAnimations/><CustomCursor/></>}
createRoot(document.getElementById('root')!).render(<App/>)
