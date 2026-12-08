const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:960,height:650}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://tiles.openfreemap.org/**',route=>route.abort());
 await page.goto('http://127.0.0.1:3000');await page.waitForFunction(()=>texture!==null);
 const rect=locator=>page.locator(locator).evaluate(e=>e.getBoundingClientRect().toJSON());
 const origin=await rect('#globe'),row=await rect('.row');
 // Coordinates taken from the supplied 960 × 650 visual reference.
 for(const [actual,expected] of [[origin.x,322],[origin.y,148],[origin.width,316],[row.x,222.5],[row.y,533],[row.width,515],[row.height,48]])assert(Math.abs(actual-expected)<1);
 await page.screenshot({path:path.join(__dirname,'reference-960x650.png')});
 await page.locator('#globe').focus();await page.keyboard.press('Enter');
 await page.waitForFunction(()=>document.querySelector('#world').getAnimations().length>0);
 await page.evaluate(()=>{for(const el of [world,$('pins')])for(const a of el.getAnimations()){a.pause();a.currentTime=0;}});
 const first=await rect('#world');assert(Math.abs(first.x-origin.x)<1&&Math.abs(first.y-origin.y)<1&&Math.abs(first.width-origin.width)<1);
 await page.evaluate(()=>{for(const el of [world,$('pins')])for(const a of el.getAnimations())a.currentTime=310;});
 const middle=await rect('#world');assert(middle.width>origin.width);
 await page.evaluate(()=>{for(const el of [world,$('pins')])for(const a of el.getAnimations())a.finish();});
 const last=await rect('#world');assert(last.width>middle.width);
 await page.waitForTimeout(300);await page.screenshot({path:path.join(__dirname,'reference-exploration.png')});
 await page.locator('#exit').click();await page.waitForFunction(()=>getComputedStyle($('title')).opacity==='1');
 // Dragging the initial sphere must open exploration and rotate it in one gesture.
 const before=await page.evaluate(()=>center[0]);await page.mouse.move(origin.x+origin.width/2,origin.y+origin.height/2);await page.mouse.down();await page.mouse.move(origin.x+origin.width/2+60,origin.y+origin.height/2,{steps:5});await page.mouse.up();assert.notEqual(await page.evaluate(()=>center[0]),before);
 assert.equal(await page.evaluate(()=>pointers.size),0);assert.deepEqual(errors,[]);
 await browser.close();console.log('Reference geometry, sphere growth continuity and direct drag: passed');
})().catch(e=>{console.error(e);process.exit(1)});
