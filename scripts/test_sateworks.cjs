const assert=require('node:assert/strict');
module.exports=async function(browser,origin){
for(const width of [390,1280]){
const context=await browser.newContext({viewport:{width,height:900}});try{
const page=await context.newPage();const errors=[];const writes=[];
page.on('pageerror',e=>errors.push(e.message));
await context.route('**/*',async route=>{const req=route.request(),u=new URL(req.url());if(!['GET','HEAD'].includes(req.method())){writes.push(req.method());return route.abort();}if(u.origin===origin)return route.continue();if(u.hostname==='cdn.jsdelivr.net')return route.fulfill({contentType:'application/javascript',body:'window.supabase={createClient:()=>({from:()=>({select(){return this},eq(){return this},limit:async()=>({data:[],error:null})})})};'});return route.fulfill({status:200,body:''});});
await page.goto(origin+'/sateworks/');
assert.equal(await page.locator('h1').textContent(),'Saté op jouw feest.');
assert.match(await page.locator('#estimate').textContent(),/350,00/);
await page.locator('#guests').fill('100');await page.locator('#arrangement').selectOption('deluxe');
assert.match(await page.locator('#estimate').textContent(),/795,00/);
await page.locator('#guests').fill('0');assert.match(await page.locator('#estimate').textContent(),/geldig/);
assert.equal(await page.locator('#sateRequest').evaluate(f=>f.checkValidity()),false);
assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontale overflow');
await page.evaluate(()=>{const c=JSON.parse(JSON.stringify(window.SATE_CONFIG));c.menu.broodje=750;c.catering.basic=800;c.text={headline:'Testconcept',intro:'Intro',menuTitle:'Menu',cateringTitle:'Catering',requestTitle:'Aanvraag'};c.heroImage='';sessionStorage.setItem('sateworks-preview',JSON.stringify(c));});
await page.goto(origin+'/sateworks/?preview=1');
assert.equal(await page.locator('h1').textContent(),'Testconcept');
assert.match(await page.locator('[data-price="menu.broodje"]').textContent(),/7,50/);
assert.match(await page.locator('#estimate').textContent(),/400,00/);
assert.equal(await page.locator('#sateRequest button[type=submit]').isDisabled(),true);
await page.goto(origin+'/sateworks/margin.html');
await page.locator('[name=unitCost]').fill('3.62');
await page.locator('#margin-form button').click();
assert.match(await page.locator('#margin-result').textContent(),/19,00/);
assert.match(await page.locator('#margin-result').textContent(),/29,75/);
await page.locator('[name=guests]').fill('100');
await page.locator('#margin-form button').click();
assert.match(await page.locator('#margin-result').textContent(),/163,00/);
assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Margecalculator horizontale overflow');
assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);
console.log('PASS: Saté Works menu, calculator, validatie, preview en layout '+width+'px');
}finally{await context.close();}}};
