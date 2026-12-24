import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1512,height:945},reducedMotion:'reduce'})
p.setDefaultTimeout(7500)
p.on('pageerror',console.error)
await p.goto('http://127.0.0.1:5184/preview.html')
const f=p.frameLocator('iframe')
await f.locator('.ready').waitFor()
for(const x of ['header .cta','.caption .cta','#booking article .cta']){
 await f.locator(x).click()
 assert.equal(await f.locator('dialog[open] .book-group a').count(),12)
 await f.locator('dialog[open] .close').click()
}
const urls=await f.locator('.book-group a').evaluateAll(a=>a.map(e=>e.href))
assert.equal(new Set(urls).size,12)
let n=0
for(const [g,count] of [8,4].entries()){
 await f.locator('.categories button').nth(g).click()
 assert.equal(await f.locator('.row').count(),count)
 for(const row of await f.locator('.row').all()){
  await row.locator('strong').click()
  await row.locator('.cta').click()
  assert.equal(await f.locator('.selection a').getAttribute('href'),urls[n++])
  assert.equal(await f.locator('.selection p').textContent(),await row.locator('.cost').textContent())
  await p.keyboard.press('Escape')
  await row.locator('strong').click()
 }
}
console.log('services OK')
const frame=p.frames()[1]
for(let i=0;i<3;i++){
 await frame.evaluate(i=>window.scrollTo(0,document.querySelector('#works').offsetTop+innerHeight*i/2),i)
 await p.waitForTimeout(450)
 await f.locator('.track button').nth(i).click()
 await f.locator('input').focus()
 await p.keyboard.press('ArrowRight')
 assert.equal(await f.locator('input').inputValue(),'51')
 await f.locator('.light button').last().click()
 await f.locator('.light button').nth(1).click()
 await f.locator('.light .close').click()
}
console.log('gallery OK')
await p.setViewportSize({width:390,height:844})
await p.goto('http://127.0.0.1:5184/')
await p.locator('.toggle').click()
await p.locator('header nav a').first().click()
await p.waitForTimeout(1400)
console.log('menu',await p.evaluate(()=>document.querySelector('#services').getBoundingClientRect().top))
}finally{await b.close()}
