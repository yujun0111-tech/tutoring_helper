// Independent content audit for the supplied 612pt-wide RPM edition. The
// printed body columns have a 258pt envelope (including space for frame/axis
// edges), ending before the gutter/chapter tabs. Audit actual source pixels,
// not the application's mask or chapter-tab classifier.
function auditRpmCrops(source,parts,nativeHeaders){
 const unit=source.width/612,data=source.getContext('2d').getImageData(0,0,source.width,source.height).data,W=source.width,H=source.height;
 const numbers=new Set(parts.map(p=>p.number)),headers=nativeHeaders.filter(h=>numbers.has(h.number)&&h.height>=12*unit&&h.height<=16*unit),anchors=[0,1].map(col=>Math.min(...headers.filter(h=>(h.left>=W/2?1:0)===col).map(h=>h.left)));
 const issues=[];
 for(const p of parts){
  const h=headers.find(h=>h.number===p.number);if(!h)continue;const col=h.left>=W/2?1:0,left=anchors[col],right=Math.min(W,left+258*unit),row=headers.filter(a=>(a.left>=W/2?1:0)===col&&Math.abs(a.y-h.y)<h.height*.4).sort((a,b)=>a.left-b.left),index=row.indexOf(h);
  const regions=[{rect:p.rect,lo:h.left-3*unit,hi:index+1<row.length?Math.min(right,row[index+1].left-3*unit):right,kind:'question'}];
  if(p.sharedRect)regions.push({rect:p.sharedRect,lo:left-3*unit,hi:right,kind:'shared stem'});
  for(const {rect,lo,hi,kind}of regions){
   const x0=Math.max(0,Math.floor(lo)),x1=Math.min(W,Math.ceil(hi)),y0=Math.max(0,Math.floor(rect.y)),y1=Math.min(H,Math.ceil(rect.y+rect.h)),rx0=Math.floor(rect.x),rx1=Math.ceil(rect.x+rect.w);let omitted=0,outer=0,last=-1;
   for(let y=y0;y<y1;y++)for(let x=Math.min(x0,rx0);x<Math.max(x1,rx1);x++){
    const k=(y*W+x)*4;if(Math.min(data[k],data[k+1],data[k+2])>=235)continue;
    if(x>=x0&&x<x1){last=y;if(x<rx0||x>=rx1)omitted++}
    else if(x>=rx0&&x<rx1&&x>=x1)outer++;
   }
   const tail=last<0?rect.h:y1-last-1;
   if(omitted>0||outer>0||tail>12*unit)issues.push({number:p.number,kind,omitted,outer,tail:Math.round(tail),rect});
  }
 }
 return issues;
}
