import React,{useEffect,useMemo,useRef,Suspense} from 'react'
import {Canvas,useFrame,useLoader,useThree} from '@react-three/fiber'
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import Lenis from 'lenis'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)
const el=(s:string)=>document.querySelector<HTMLElement>(s)!
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp=(v:number)=>Math.max(0,Math.min(1,v))
export const motion={hover:0,x:0,y:0,a:0,b:0,c:0,d:0,e:0,ink:0,line:0,top:0}
export function ScrollAnimations(){
 useEffect(()=>{
 const lenis=new Lenis({autoRaf:true,anchors:true,smoothWheel:!reduce,lerp:.115,prevent:()=>!!document.querySelector('dialog[open]')})
 lenis.on('scroll',ScrollTrigger.update)
 const track=el('.track'),ink=el('#ink'),line=el('#ink em')
 function update(){
 const h=innerHeight,w=innerWidth
 const at=(s:string)=>1-el(s).getBoundingClientRect().top/h
 const a=at('#philosophy'),b=at('#services'),c=at('#works'),d=at('#about'),e=at('#booking')
 const box=line.getBoundingClientRect(),p=clamp((a-.68)*3.3)
 Object.assign(motion,{a,b,c,d,e,line:box.left+p*line.offsetWidth,top:box.top-Number(gsap.getProperty(el("#philosophy h2"),"y")),ink:p})
 line.style.transform='scaleX('+(reduce?1:p)+')'
 const slide=clamp(c-1)
 track.style.transform='translate3d('+(-slide*(track.scrollWidth-track.clientWidth))+'px,0,0)'
 track.style.clipPath=reduce||c>=.97?'none':'inset(0 '+100*(1-clamp((c-.36)/.61))+'% 0 0)'
 track.querySelectorAll('img').forEach((img,i)=>img.style.translate=(reduce?0:(slide-i/2)*5)+'% 0')
 for(const [id,v] of [['#philosophy',a],['#about',d]] as const)el(id+' .photo').style.clipPath='inset('+ (reduce?0:100*(1-clamp((v-.1)*1.3)))+'% 0 0)'
 }
 function move(e:PointerEvent){
 motion.x=e.clientX/innerWidth-.5;motion.y=e.clientY/innerHeight-.5
 const target=(e.target as Element).closest('button,a')
 gsap.to('#cursor',{x:e.clientX,y:e.clientY,scale:target?3:1,duration:.19,overwrite:true})
 if(target?.matches('.cta')&&!reduce){const r=target.getBoundingClientRect();gsap.to(target,{x:(e.clientX-r.left-r.width/2)*.09,y:(e.clientY-r.top-r.height/2)*.13,overwrite:true});(target as HTMLElement).onpointerleave=()=>{gsap.to(target,{x:0,y:0})}}
 }
 if(!reduce)gsap.utils.toArray<HTMLElement>('.spread article, #services, .sticky, #booking article').forEach(node=>gsap.from(node.querySelectorAll(':scope > small,:scope > h2,:scope > p'),{opacity:0,y:24,duration:.8,stagger:.09,scrollTrigger:{trigger:node,start:'top 88%'}}))
 update();document.fonts.ready.then(update)
 addEventListener('scroll',update);addEventListener('resize',update);addEventListener('pointermove',move)
 return ()=>{lenis.destroy();removeEventListener('scroll',update);removeEventListener('resize',update);removeEventListener('pointermove',move)}
 },[])
 return null
}
function Model({sp=false}){
 const {scene}=useLoader(GLTFLoader,'/models/brow-'+(sp?'spoolie':'brush')+'.glb')
 return <primitive object={scene} position-y={sp?-8.21:-6.61}/>
}
function BrushModel(){return <Model/>}
function SpoolieModel(){return <Model sp/>}
function Studio(){
 const l=useRef<T.Group>(null!),r=useRef<T.Group>(null!),light=useRef<T.DirectionalLight>(null!)
 const {gl,scene}=useThree()
 useEffect(()=>{
 const pm=new T.PMREMGenerator(gl),room=new RoomEnvironment(),env=pm.fromScene(room,.03)
 scene.environment=env.texture;scene.environmentIntensity=1.18
 room.dispose();pm.dispose()
 document.body.classList.add('ready')
 return ()=>{env.dispose();scene.environment=null}
 },[])
 const start=useRef(performance.now())
 useFrame(({camera,size,clock},delta)=>{
 const {width:w,height:h}=size, mobile=w<760,m=motion
 const time=reduce?0:performance.now()/1000
 const intro=reduce?0:Math.pow(1-clamp(((performance.now()-start.current)/1000-.35)/1.45),3)
 const cam=camera as T.PerspectiveCamera
 cam.position.z=1300+80*Math.sin(m.a);cam.fov=2*Math.atan(h/2/cam.position.z)*180/Math.PI;cam.updateProjectionMatrix()
 light.current.position.x=4*Math.sin(time*.6);light.current.intensity=2+.6*Math.sin(m.a)
 for(const [i,o] of [l.current,r.current].entries()){
 const sign=i?1:-1, wave=Math.sin(time*1.1+i*3)
 let x=w*(i?.71:.32),y=h*(mobile?(i?.44:.30):(i?.49:.355)),z=i?2.23:-.79
 let scale=Math.min(w*.045,h*.079)*(mobile?1.39:1),spin=0
 function to(progress:number,X:number,Y:number,Z:number,S:number,U=0){
 const p=clamp(progress),k=p*p*(3-2*p)
 x+=(X-x)*k;y+=(Y-y)*k;z+=(Z-z)*k;scale+=(S-scale)*k;spin+=(U-spin)*k
 }
 if(reduce){y-=m.a*h}else{
 to(m.a/.68,i?w*1.2:m.line,i?-100:m.top,i?3:1.55,i?30:Math.min(45,w*.045),i?4:0)
 to((m.a-1.01)*5,i?w*.98:w*.02,h*(i?.3:.55),i?3.42:-.34,Math.min(w*.028,39),2)
 to(m.b,i?w*(.966-.003*m.hover):w*.034,h*(i?.37:.64),i?3.52+m.hover*.1:-.42-m.hover*.09,Math.min(43,w*.03),3+m.hover)
 if(i){
 to(m.c/.36,-.14*w,h*.5,3.2,45,6)
 to((m.c-.36)/.61,w*1.45,h*.45,3.15,Math.min(58,w*.06),14)
 }else to(m.c*2,-w*.22,h,.7,24,4)
 to(m.d,i?w*.984:.016*w,h*.49,i?3.5:-.35,Math.min(32,w*.03),5)
 to(m.e,w*(i?.565:.435),h*.115,i?-.72:.72,Math.min(h*.031,w*.046),6.29)
 }
 if(!reduce){
 const arc=(v:number)=>Math.sin(Math.PI*clamp(v))
 const sweep=arc(m.b)*.42+arc(m.d)*.5+arc(m.e)*.21
 x-=sign*w*sweep
 y+=sign*h*(sweep*.39+arc(m.c)*.09)
 z+=sign*(sweep*1.65+arc(m.a/.68)*.38)
 spin+=sweep*2
 }
 if(!reduce){
   y-=h*Math.max(0,m.e-1)
   if(mobile){
    x+=sign*w*.25*(clamp((m.b-1)*4)*(1-clamp(m.c*4))+clamp((m.d-.8)*4)*(1-clamp(m.e*4)))
   }
 }
 const float=reduce?0:1-clamp(m.a*2)
 x+=sign*intro*w+float*(m.x*20+wave*4);y+=float*(wave*7+m.y*16)
 const ease=reduce?1:1-Math.exp(-delta*19)
 o.position.lerp(new T.Vector3(x-w/2,h/2-y,0),!i&&m.a>=.68&&m.a<=1.01?1:ease)
 o.rotation.order='ZXY';o.rotation.z+=(z+sign*intro*.76+float*(wave*.019+m.x*.034)-o.rotation.z)*ease
 o.rotation.x=float*(.06*wave+m.y*.13);o.rotation.y+=(spin+float*(m.x*.32+wave*.16)-o.rotation.y)*ease
 o.scale.setScalar(scale)
 }
 })
 return <><directionalLight ref={light} position={[3,5,4]}/><group ref={l}><BrushModel/></group><group ref={r}><SpoolieModel/></group></>
}
export function Scene3D(){return <div id="stage"><Canvas dpr={[1,innerWidth<760?1.35:1.75]} gl={{alpha:true,antialias:true}} camera={{position:[0,0,1300],far:4000}}><Suspense fallback={null}><Studio/></Suspense></Canvas></div>}




