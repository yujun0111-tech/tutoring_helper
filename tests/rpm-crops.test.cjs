const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs/promises'),{existsSync}=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');

test('RPM keeps inset condition boxes and excludes short pastel page-edge tabs', {timeout:60000},async t=>{
 const executablePath=process.env.CHROMIUM_PATH||(existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined),b=await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:['--no-sandbox','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding']});t.after(()=>b.close());const p=await b.newPage();await p.setContent(await fs.readFile(process.env.APP_HTML||path.join(__dirname,'..','index.html'),'utf8'));await p.waitForFunction(()=>!state.busy&&state.plans?.length);
 const rows=await p.evaluate(async()=>{
  const results=[];
  for(const kind of ['condition box','short question','inset figure']){
   const c=canvas(850,1168),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,850,1168);g.fillStyle='#d1ecec';g.fillRect(0,5,850,25);
   const headers=[{number:'0487',left:80,y:80,end:100,height:20},{number:'0622',left:460,y:80,end:100,height:20},{number:'0615',left:460,y:850,end:870,height:20}];
   g.fillStyle='#222';g.font='bold 20px serif';g.fillText('0487',80,100);g.fillText('0622',460,100);g.fillText('0615',460,870);g.font='18px serif';g.fillText('A = {x | x > 1}. Find n(A).',80,140);g.fillText('Find the value of x.',460,140);g.fillText('A union B = U. Find x.',460,910);
   if(kind==='condition box'){g.strokeStyle='#69ba9c';g.lineWidth=2;g.strokeRect(464,170,350,220);g.fillStyle='#222';g.fillText('(a) A and B have 82 members.',478,210);g.fillText('(b) Conditions for x.',478,260);g.fillText('1) 5   2) 6   3) 7   4) 8',460,430)}
   if(kind==='inset figure'){g.fillStyle='#bbdca7';g.beginPath();g.ellipse(765,300,30,35,0,0,Math.PI*2);g.fill();g.strokeStyle='#dedede';g.lineWidth=1;g.strokeRect(470.5,170.5,340,220)}
   g.fillStyle='#c8deb8';g.beginPath();g.ellipse(855,650,25,35,0,0,Math.PI*2);g.fill();g.beginPath();g.ellipse(855,1030,25,35,0,0,Math.PI*2);g.fill();
   const parts=await segment(c,'auto',{book:'rpm',nativeHeaders:headers}),q=parts.find(a=>a.number==='0622'),short=parts.find(a=>a.number==='0615'),block=newBlock({...q});await freezeBlock(block,c,q.referenceWidth);const raw=await cropCanvas(block,false),copy=canvas(raw.width,raw.height);copy.getContext('2d').drawImage(raw,0,0);const expected=g.getImageData(Math.floor(q.rect.x),Math.floor(q.rect.y),block.width,block.height).data,actual=copy.getContext('2d').getImageData(0,0,copy.width,copy.height).data;
   results.push({kind,numbers:parts.map(a=>a.number),rect:q.rect,short:short.rect,pixelsSame:expected.every((v,i)=>v===actual[i])});
  }return results;
 });
 for(const r of rows){assert.deepEqual(r.numbers,['0487','0622','0615']);assert(r.pixelsSame);assert(r.short.h<100,'a short pastel tab must not stretch the short question');assert(r.short.x+r.short.w<828,'no outside green sliver');if(r.kind==='condition box')assert(r.rect.x+r.rect.w>815,'the real box right border is clipped');if(r.kind==='short question')assert(r.rect.h<100,'a tab below the problem pushes the solution space down');if(r.kind==='inset figure')assert(r.rect.y+r.rect.h>=390&&r.rect.x+r.rect.w>=811,'pale frame or green figure clipped')}
 await t.test('a raised fraction belongs to its shared stem, not the previous question',async()=>{
  const r=await p.evaluate(async()=>{
   const c=canvas(850,1168),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,850,1168);g.fillStyle='#222';g.font='bold 20px serif';g.fillText('0939',80,100);g.fillText('0940',80,490);g.fillText('0941',80,620);g.fillText('0900',460,100);g.fillRect(80,130,300,20);g.fillRect(220,342,8,12);g.font='16px serif';g.fillText('[0940 ~ 0941] Find the following values.',80,375);g.fillRect(210,452,7,12);g.fillRect(130,500,170,15);g.fillRect(130,640,170,15);g.fillRect(460,130,200,20);
   const nativeHeaders=[{number:'0939',left:80,y:80,end:100,height:20},{number:'0940',left:80,y:470,end:490,height:20},{number:'0941',left:80,y:600,end:620,height:20},{number:'0900',left:460,y:80,end:100,height:20}],nativeItems=[{text:'[0940 ~ 0941]',x:80,y:360,w:140,h:16},{text:'k',x:220,y:340,w:10,h:16},{text:'1',x:210,y:450,w:10,h:16}],parts=await segment(c,'auto',{book:'rpm',nativeHeaders,nativeItems});
   const a=parts.find(a=>a.number==='0939'),b=parts.find(a=>a.number==='0940'),d=parts.find(a=>a.number==='0941');return{previousBottom:a.rect.y+a.rect.h,bodyTop:b.rect.y,stem:b.sharedRect,lastStem:d.sharedRect};
  });
  assert(r.previousBottom<200);assert(r.bodyTop<=452);assert(r.stem.y<=342&&r.stem.y+r.stem.h>=375);assert.deepEqual(r.stem,r.lastStem);
 });
 await t.test('native-resolution bounds retain a tiny detached math mark lost by downsampling',async()=>{
  const r=await p.evaluate(async()=>{const c=canvas(2550,3504),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.fillStyle='#222';g.font='bold 60px serif';g.fillText('0018',240,300);g.fillText('0019',1380,300);g.fillRect(240,390,400,40);g.fillRect(1380,390,400,40);g.fillStyle='#646464';g.fillRect(665,410,1,2);const parts=await segment(c,'auto',{book:'rpm',nativeHeaders:[{number:'0018',left:240,y:240,end:300,height:60},{number:'0019',left:1380,y:240,end:300,height:60}]}),a=parts.find(a=>a.number==='0018');return a.rect});
  assert(r.x+r.w>665);assert(r.y<=410&&r.y+r.h>=412);
 });

});
