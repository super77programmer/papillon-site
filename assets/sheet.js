window.makeSheet=async function(brief,art){
 const ar=document.documentElement.lang==='ar',t=(e,a)=>ar?a:e
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
 const w=canvas.width=1500,h=canvas.height=300+Math.ceil(brief.lines.length/3)*520
 const dye=studio.colours[brief.colour][0],dark='#250e17',gold='#cbad79',cream='#f5ede1'
 g.fillStyle=cream;g.fillRect(0,0,w,h)
 function text(label,x,y,n=30,c=dark,font='sans-serif',max=410){g.fillStyle=c;g.textAlign='center';g.font=n+'px '+font;g.fillText(label,x,y,max)}
 function box(x,y,width,height,r=8,c=dye){
  g.fillStyle=c;g.beginPath();g.roundRect(x,y,width,height,r);g.fill()
 }
 function face(x,y,width,height,r=10,c=dye){
  g.save();g.shadowBlur=28;g.shadowOffsetY=19;g.shadowOffsetX=10;g.shadowColor='#21070950';box(x,y,width,height,r,c);g.restore()
  const fill=g.createLinearGradient(x,y,x+width,y+height)
  fill.addColorStop(0,'#ffffff22');fill.addColorStop(.65,'#00000000');fill.addColorStop(1,'#13050829')
  box(x,y,width,height,r,fill)
 }
 const logo=art&&studio.tinted(art,brief.finish)
 function brand(x,y,width,height){
  if(!logo)return text('Papillon',x,y+7,Math.min(height,32),brief.colour==='ivory'?dark:gold,'serif',width)
  const k=Math.min(width/logo.width,height/logo.height)*Math.min(brief.size,130)/100
  g.drawImage(logo,x-logo.width*k/2,y-logo.height*k/2,logo.width*k,logo.height*k)
 }
 box(0,0,w,178,0,dark);text('Papillon',750,80,70,cream,'serif')
 text([brief.company||t('Design study','معاينة التصميم'),packLabel(brief),studio.finishes[brief.finish],studio.styleText(brief)].join('   ·   '),750,135,30,cream,'sans-serif',1350)
 const names=new Map(papillon.items.map(x=>[x.id,x.name]))
 let renderer
 const holder=document.createElement('div')
 holder.style.cssText='position:fixed;left:-2000px;top:0;width:480px;height:440px;pointer-events:none'
 document.body.append(holder)
 try{renderer=(await import('/assets/objects.js')).create(holder)}catch{}
 const supported=['charging-cable','notebook','boxed-pens','power-bank','award','ramadan-box','tote','corporate-chocolate-grid','executive-desk-kit']
 try{brief.lines.forEach((l,i)=>{
  const count=brief.lines.length===4?2:3,cols=Math.min(count,brief.lines.length-count*Math.floor(i/count))
  g.save();g.translate(750+(i%count-(cols-1)/2)*470,405+Math.floor(i/count)*520)
  g.save()
  if(renderer&&supported.includes(l.id)){
   const id=l.id==='executive-desk-kit'?'box':l.id
   renderer.show(id,dye,logo,brief.size,brief)
   renderer.move(-.28,['box','corporate-chocolate-grid'].includes(id)?1:0)
   g.drawImage(holder.querySelector('canvas'),-221,-199,442,405)
  }else{
  g.rotate(-.15)
  switch(l.id){
   case 'notebook':case 'portfolio':
    face(-118,-152,236,314,14);box(-107,-151,4,311,2,'#0003');box(82,-152,13,314,3,'#0004');box(-76,160,12,24,1,gold);brand(-6,0,128,90);break
   case 'boxed-pens':
    g.rotate(-.49);face(-180,-17,360,34,17);box(-156,-12,113,5,3,gold);box(-22,-17,5,34,1,gold);box(177,-6,26,12,6,gold);brand(70,0,122,18);break
   case 'charger':
    box(-57,69,18,85,9,'#95887e');box(39,69,18,85,9,'#95887e');face(-103,-119,206,212,26);brand(0,-12,125,85);break
   case 'power-bank':
    face(-92,-160,184,320,19);for(let j=0;j<4;j++)box(-65+j*13,-132,7,7,4,gold);brand(0,4,114,81);break
   case 'tote':
    g.strokeStyle=dye;g.lineWidth=16;g.beginPath();g.arc(0,-70,72,Math.PI,2*Math.PI);g.stroke();face(-134,-76,268,244,3);brand(0,38,140,101);break
   case 'charging-cable':
    g.strokeStyle=ink;g.lineWidth=7;g.beginPath();g.arc(0,-134,29,0,Math.PI*2);g.stroke()
    for(let j=-1.5;j<=2;j++){g.beginPath();g.moveTo(10*j,-14);g.lineTo(j*38,133);g.stroke();box(j*38-11,135,22,28,4,'#777')}
    face(-64,-110,128,126,62,ink);brand(0,-46,83,45);break
   case 'corporate-chocolate-grid':
    face(-88,-150,176,300);box(-88,-120,176,5,0,gold);box(-88,110,176,5,0,gold);brand(0,0,100,62);break
   default:
    face(-150,-104,300,235,6);box(-150,-104,300,25,0,gold);brand(0,14,172,87)
  }
  }
  g.restore()
  text(names.get(l.id)||t('Custom request','طلب خاص'),0,241,31)
  text(localNum(l.units)+(brief.quantity?' × '+localNum(brief.quantity)+' = '+localNum(l.units*brief.quantity):t(' per pack',' في العلبة')),0,284,25,'#761d37')
  g.restore()
 })}finally{renderer?.destroy();holder.remove()}
 text(t('Illustrative preview, not a production proof','معاينة توضيحية وليست عيّنة نهائية للإنتاج'),750,h-45,25,dark,'sans-serif',1400)
 return new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
}
window.downloadSheet=async(b,art,logos=[])=>{
 let result
 if(b.packs?.length){
  const rows=b.packs.map(describePack)
  if(b.lines.length)rows.push([packLabel(b),...b.lines.map(l=>l.units+' × '+papillon.items.find(x=>x.id===l.id)?.name)].join('\n'))
  const page=document.createElement('canvas'),ctx=page.getContext('2d'),rtl=b.lang==='ar'
  let y=210
  const blocks=rows.map(txt=>{
    const start=y,lines=[]
    for(const [j,line] of txt.split('\n').entries()){
     const font=(j?'32px':'44px')+' sans-serif'
     ctx.font=font
     let current=''
     for(const word of line.split(' ')){
      if(current&&ctx.measureText(current+' '+word).width>1050){lines.push({current,font,y,j});y+=50;current=''}
      current+=(current?' ':'')+word
     }
     lines.push({current,font,y,j});y+=52
    }
    y+=60
    return {start,lines}
  })
  const scale=Math.min(1,7600/y)
  page.width=1440*scale;page.height=y*scale;ctx.scale(scale,scale)
  ctx.fillStyle='#f5ede1';ctx.fillRect(0,0,1440,y)
  ctx.fillStyle='#250e17';ctx.fillRect(0,0,1440,136);ctx.fillStyle='#f5ede1';ctx.font='54px Georgia';ctx.fillText('Papillon',52,88)
  ctx.font='26px sans-serif';ctx.fillText(rtl?'ملخص طلب مبدئي':'Quote request summary · illustrative',790,82)
  ctx.font='22px sans-serif';ctx.fillText([papillon.tracks[b.track],b.company].filter(Boolean).join(' · '),52,121,1320)
  for(const [i,block] of blocks.entries()){
   ctx.direction=rtl?'rtl':'ltr';ctx.textAlign='start'
   for(const {current,font,y,j} of block.lines){ctx.fillStyle=j?'#250e17':'#761d37';ctx.font=font;ctx.fillText(current,rtl?1380:60,y,1050)}
   ctx.fillStyle='#d3c2b9';ctx.fillRect(60,block.start-61,1320,1)
   if(logos[i]){
    const img=new Image();img.src=logos[i];await img.decode()
    const ratio=Math.min(180/img.width,120/img.height),w=ratio*img.width,h=ratio*img.height,x=rtl?170:1270
    ctx.fillStyle='#beafa4';ctx.fillRect(x-110,block.start-28,220,160)
    ctx.drawImage(img,x-w/2,block.start+52-h/2,w,h)
   }
  }
  result=await new Promise(resolve=>page.toBlob(resolve))
 }else result=await makeSheet(b,art)
 const a=document.createElement('a');a.href=URL.createObjectURL(result);a.download='Papillon-design.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
