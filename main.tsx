import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {brand,nav,ids,t,services,contacts,studio,categories} from './config'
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
function ServiceDetails({open,children}:{open:boolean,children:React.ReactNode}){
 const ref=useRef<HTMLDivElement>(null)
 React.useLayoutEffect(()=>{
  const panel=ref.current!
  const content=panel.firstElementChild as HTMLElement
  const measure=()=>{panel.style.height=open?content.offsetHeight+'px':'0px'}
  measure()
  const observer=new ResizeObserver(measure)
  observer.observe(content)
  return ()=>observer.disconnect()
 },[open])
 return <div ref={ref} className="drawer" inert={!open}><div>{children}</div></div>
}
function Services(){
 const [active,set]=useState(-1),[hover,show]=useState(0)
 const [group,changeGroup]=useState(0)
 function preview(i:number){show(i);motion.hover=i%4}
 function switchGroup(g:number){
  if(g===group)return
  changeGroup(g);set(-1);preview(services.findIndex(s=>s.group===g))
 }
 return <section id="services"><small>03　/　{nav[0]}</small><h2>{t.art[0]} <i>{t.art[1]}</i></h2>
 <div className="categories" role="group" aria-label="Категории услуг">{categories.map((name,g)=>
  <button key={name} aria-pressed={group===g} onClick={()=>switchGroup(g)}>{name}</button>)}</div>
 <div className="list" key={group}><Photo key={hover} i={services[hover].image}/><div>{services.map((s,i)=>s.group===group&&<div className="row" key={i} onMouseEnter={()=>preview(i)} onFocus={()=>preview(i)}>
 <button aria-expanded={active===i} onClick={()=>{preview(i);set(active===i?-1:i)}}><small>0{i-services.findIndex(item=>item.group===group)+1}</small><strong>{s.title}</strong><span className="cost">{s.price}</span>{active===i?<span>−</span>:arrow}</button>
 <ServiceDetails open={active===i}><aside><p>{s.desc}</p><CTA index={i}/></aside></ServiceDetails></div>)}</div></div></section>}
function Portfolio(){
 const [idx,select]=useState(0),[split,change]=useState(50),dialog=useRef<HTMLDialogElement>(null)
 function pick(i:number){select((i+3)%3);change(50);dialog.current?.showModal()}
 return <section id="works"><div className="sticky"><small>04　/　{nav[1]}</small><h2>{t.gallery[0]} <i>{t.gallery[1]}</i></h2><p>{t.demo}</p>
 <div className="track">{[0,1,2].map(i=><button key={i} aria-label={t.compare+' '+(i+1)} onClick={()=>pick(i)} onFocus={e=>{if(e.target.matches(':focus-visible'))window.scrollTo(0,document.querySelector<HTMLElement>('#works')!.offsetTop+innerHeight*i/2)}}><Photo i={i}/><small>0{i+1}　/　{t.compare}　↗</small></button>)}</div></div>
 <dialog ref={dialog} className="light" data-lenis-prevent onKeyDown={e=>{if(e.target===dialog.current&&e.key==='ArrowRight')pick(idx+1)}}><Close/><p>{t.demo}</p>
 <div className="compare"><Photo i={idx}/><div style={{clipPath:'inset(0 '+(100-split)+'% 0 0)'}}><Photo i={idx}/></div><b style={{left:split+'%'}}/><input aria-label={t.compare} type="range" value={split} onChange={e=>change(+e.target.value)}/><small>{t.before}</small><small>{t.after}</small></div>
 <button aria-label={t.prev} onClick={()=>pick(idx-1)}>←</button><span style={{padding:"0 1em"}}>0{idx+1} / 03</span><button aria-label={t.next} onClick={()=>pick(idx+1)}>→</button></dialog></section>}
function Close(){return <button className="close" aria-label={t.close} onClick={e=>e.currentTarget.closest('dialog')?.close()}>×</button>}
function About(){return <section className="spread" id="about"><article><small>05　/　{nav[2]}</small><h2>{t.master[0]} <i>{t.master[1]}</i></h2>{t.bio.map(p=><p key={p}>{p}</p>)}</article><div className="photo portrait"><img src="/master.png" alt="Мастер larrinabrows с букетом тюльпанов"/></div></section>}
function ContactList(){

 const max=<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fillRule="evenodd" d="M12 1C5 1 1 6 1 12c0 3 2 6 1 10 2 1 4 0 5-1 8 4 16-2 16-9C23 6 18 1 12 1ZM6 12a6 6 0 1 1 6 6c-1 0-2 0-3-1l-2 1c.3-2-1-4-1-6Z"/></svg>
 const tg=<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2 10 21 3q2-1 1 3l-3 15q-.3 1-2 0l-7-5q-1-1 1-2l7-7-10 7-6-2q-2-1 0-2"/></svg>
 return <div className="contacts">{Object.values(contacts).some(Boolean)?Object.entries(contacts).map(([k,v],i)=>k==='MAX'&&!v?<button key={k} title="Скопировать номер для поиска в MAX" onClick={async()=>{try{await navigator.clipboard.writeText(contacts.Телефон)}catch{window.prompt('Номер для MAX',contacts.Телефон)}}}>{max}MAX</button>:v&&(k==='Адрес'||k==='Режим работы'?<span key={k}>{k} · {v}</span>:<a key={k} href={k==='Телефон'?'tel:'+v.replaceAll(' ',''):v}>{k==='Telegram'?tg:k==='MAX'?max:null}{k==='Телефон'?v:k}</a>)):t.pending}</div>}
function Footer(){return <footer><Logo/><Links/><ContactList/>© {brand}</footer>}
let openBook:(i:number)=>void
function Booking(){
 const [index,set]=useState(-1),dialog=useRef<HTMLDialogElement>(null)
 openBook=i=>{set(i);dialog.current?.showModal();dialog.current?.scrollTo(0,0)}
 return <section id="booking"><small>06　/　{nav[3]}</small><div className="ghost">{brand}<Stroke/></div><article><h2>{t.end[0]} <i>{t.end[1]}</i></h2><p>{t.sub}</p><CTA label={t.cta}/></article>
 <dialog className="book-dialog" data-lenis-prevent ref={dialog} aria-label={t.book}><Close/><h2>{t.book}</h2>
 {index>=0?<div className="selection">
  <h3>{services[index].title}</h3>
  <p>{services[index].price}</p>
  <a className="cta" target="_blank" rel="noopener noreferrer" href={services[index].url}>Выбрать время {arrow}</a>
  <button className="all-services" onClick={()=>set(-1)}>Все услуги</button>
 </div>:categories.map((name,g)=><div className="book-group" key={name}>
  <h3>{name}</h3>
  {services.filter(s=>s.group===g).map(s=><a href={s.url} key={s.url} target="_blank" rel="noopener noreferrer">
   <span>{s.title}</span><b>{s.price}</b>{arrow}
  </a>)}
 </div>)}
 <ContactList/></dialog></section>}
function Preloader(){return <div id="loader" role="status" aria-label={t.loading}>{brand}<u/></div>}
function CustomCursor(){return <div id="cursor"/>}
function StudioMap(){
 const [interactive,enable]=useState(false)
 const frame=useRef<HTMLDivElement>(null)
 const [size,resize]=useState('')
 useEffect(()=>{
  let timer=0
  const observer=new ResizeObserver(([entry])=>{
   const {width,height}=entry.contentRect
   clearTimeout(timer)
   timer=window.setTimeout(()=>resize(Math.round(width)+'x'+Math.round(height)),180)
  })
  observer.observe(frame.current!)
  return ()=>{clearTimeout(timer);observer.disconnect()}
 },[])
 const point=studio.coordinates
 return <section id="map" aria-label={studio.address}>
  <a href={studio.url} target="_blank" rel="noopener noreferrer">{studio.address}</a>
  <div className="map-frame" ref={frame}>
   {size&&<iframe key={size} loading="lazy" title={studio.address} tabIndex={interactive?0:-1}
    src={'https://yandex.ru/map-widget/v1/?ll='+point+'&z=16&l=map'+(interactive?'&mode=search&oid=15345121609&ol=biz':'')}/>}
   {!interactive&&<button aria-label="Управлять картой" onClick={()=>enable(true)}>
    <img src="/icon-lak.svg" alt="LAK"/>
   </button>}
  </div>
  <a className="map-link" href={studio.url} target="_blank" rel="noopener noreferrer">Открыть в Яндекс Картах</a>
 </section>
}
function App(){return <><Preloader/><main><Hero/><Philosophy/><Services/><Portfolio/><About/><Booking/><StudioMap/></main><Footer/><Scene3D/><ScrollAnimations/><CustomCursor/></>}
createRoot(document.getElementById('root')!).render(<App/>)
