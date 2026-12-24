import {chromium} from 'playwright'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage()
p.on('pageerror',console.error)
await p.goto('http://127.0.0.1:5184/')
await p.waitForSelector('.ready')
await p.waitForTimeout(2100)
for(const width of [320,390,768,1024,1512]){
const height=({320:640,390:844,768:1024,1024:768,1512:945})[width]
await p.setViewportSize({width,height})
await p.waitForTimeout(250)
console.log(width,await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('.caption .cta').getBoundingClientRect().bottom+scrollY,document.querySelector('header').scrollWidth]))
for(const id of ['home','services','works','about','booking']){
await p.evaluate(id=>scrollTo(0,document.getElementById(id).offsetTop),id)
await p.waitForTimeout(650)
if(id==='services'){await p.locator('.row>button').first().click();await p.waitForTimeout(580)}
if(id==='works'){
for(let i=0;i<3;i++){
await p.locator('.track button').nth(i).evaluate(e=>e.click())
await p.waitForTimeout(420)
await p.locator('input').focus()
await p.keyboard.press('ArrowLeft')
await p.screenshot({path:'review/'+width+'-compare'+i+'.jpg'})
await p.keyboard.press('Escape')
}}
await p.screenshot({path:'review/'+width+'-'+id+'.jpg'})
if(id==='services'){await p.locator('.row>button').first().click();await p.waitForTimeout(600)}
}
}
}finally{await b.close()}
