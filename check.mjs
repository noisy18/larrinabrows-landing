import {chromium} from 'playwright'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage()
p.on('pageerror',console.log);p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,170))})
const wait=n=>p.waitForTimeout(n)
for(const [width,height] of [[1512,945],[390,844]]){
await p.setViewportSize({width,height})
await p.goto('http://127.0.0.1:5184/')
await p.waitForSelector('.ready',{timeout:15000})
await p.evaluate(()=>document.fonts.ready)
await wait(2700)
const go=async i=>{await p.evaluate(i=>window.scrollTo(0,document.querySelectorAll('section')[i].offsetTop),i);await wait(1150)}
for(let i=0;i<6;i++){
await go(i)
await p.screenshot({path:'screens/'+width+'-'+i+'.jpg',quality:90})
}
for(let i=4;i>=0;i--)await go(i)
console.log(width,await p.evaluate(()=>document.documentElement.scrollWidth))
}
}finally{await browser.close()}

