// A bay is 2.4 m by 3.2 m. The warehouse vocabulary comes from the local
// museum photograph: dark segmental arches, slate sills and stacked hoist bays.
// The caller owns the tile transform, clipping and final atlas-wide grain.
export function drawBrickBay(ctx,{column,row,warehouse}){
 const ground=row===0,entry=ground&&column===1,hoist=warehouse&&column===1&&!ground;
 let seed=12749+column*683+row*881+(warehouse?107:0);
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 function rect(x,y,w,h,paint){ctx.fillStyle=paint;ctx.fillRect(x,y,w,h);}
 function gradient(x,y,u,v,...colors){
  const g=ctx.createLinearGradient(x,y,u,v);
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
  return g;
 }
 function vertical(y,h,...colors){return gradient(0,y,0,y+h,...colors);}
 function line(x,y,u,v,c,width=1){
  ctx.strokeStyle=c;ctx.lineWidth=width;
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
 }
 function brick(){
  const shade=Math.round(rnd()*33-15);
  const c=warehouse?[140,68,52]:[171,95,65];
  if(rnd()<.086){c[0]-=30;c[1]-=11;}
  return 'rgb('+(c[0]+shade)+','+(c[1]+shade)+','+(c[2]+shade)+')';
 }
 rect(0,0,160,208,warehouse?'#a58271':'#cab19b');
 // Stagger the perpends and vary the firing and mortar depth across courses.
 for(let j=0;j<40;j++){
  const y=j*5.2,step=warehouse&&j%6===2?8:16;
  for(let x=j%2?-step/2:0;x<160;x+=step){
   rect(x,y,step-.47,4.76,brick());
   rect(x,y,step-.4,.61,'#28141a66');
   rect(x+.33,y+4.19,step-.98,.4,'#ffd7af40');
   rect(x+1+rnd()*3,y+1.6,rnd()*(step-4),.8,'#2f181622');
  }
 }
 if(warehouse){
  // Corbelled lips under each floor and the recessed courses at the pier ends.
  for(const x of [0,140]){
   rect(x,0,20,208,'#45211c1a');
   rect(x,0,1.3,208,'#ffd3ab5c');
   rect(x+17,0,3,208,'#31151b6e');
   rect(x+20,0,6,208,gradient(x+20,0,x+26,0,'#1b0c145e','#26131900'));
   for(const y of [10,114,124])rect(x,y,19,1.7,'#3b1b1e91');
  }
  rect(0,0,160,10,vertical(0,10,'#351b1de0','#30162100'));
  rect(0,205,160,3,'#3e252584');
  for(const x of [26,132]){
   if(entry)break;
   rect(x,64,2,29,'#3d2824');
   for(const y of [68,83])rect(x-2,y,6,3,'#252629');
   rect(x,64,.72,29,'#82675a');
  }
 }else{
  rect(0,0,160,12,vertical(0,12,'#40292496','#432d2400'));
  rect(0,201,160,7,vertical(201,7,'#c8b9a2','#807463','#afa497'));
 }
 if(ground){
  rect(0,179,160,29,vertical(179,29,'#423639','#70645d','#594d48','#363334'));
  for(let i=0;i<160;i+=40)rect(i,179,1,29,'#18161987');
  rect(0,178,160,2,'#b3a08a');
 }
 const w=entry?131:hoist?95:warehouse?(ground?70:column===0?78:65):column===2?87:106;
 const x=80-w/2,r=x+w,top=entry?26:hoist?12:warehouse?36:32;
 const bottom=entry?202:hoist?182:ground?161:warehouse?159:167;
 const rise=!warehouse||hoist?0:entry?39:8;
 const spring=top+rise;
 // One elliptical path defines the masonry reveal, the transom and the glazing.
 function opening(pad){
  ctx.beginPath();ctx.moveTo(x-pad,bottom+pad);
  if(rise)ctx.ellipse(80,spring,w/2+pad,rise+pad,0,Math.PI,Math.PI*2);
  else{ctx.lineTo(x-pad,top-pad);ctx.lineTo(r+pad,top-pad);}
  ctx.lineTo(r+pad,bottom+pad);ctx.closePath();
 }
 if(rise){
  const bw=entry?12:10,n=entry?33:19;
  function onArch(i,offset){
   const a=Math.PI*(1+i/n);
   ctx.lineTo(80+Math.cos(a)*(w/2+offset),spring+Math.sin(a)*(rise+offset));
  }
  for(let i=0;i<n;i++){
   ctx.beginPath();onArch(i,0);onArch(i+.5,0);onArch(i+1,0);
   onArch(i+1,bw);onArch(i+.5,bw);onArch(i,bw);ctx.closePath();
   ctx.fillStyle=brick();ctx.fill();ctx.strokeStyle='#c3987b';ctx.lineWidth=.55;ctx.stroke();
  }
  ctx.beginPath();ctx.ellipse(80,spring,w/2+bw+1,rise+bw+1,0,Math.PI,2*Math.PI);
  ctx.strokeStyle='#542e2b';ctx.lineWidth=1.6;ctx.stroke();
 }else if(!hoist){
  for(let i=x-4;i<r+4;i+=5.2)rect(i,top-13,4.65,13,brick());
 }
 for(let i=0;i<8;i++){
  const dx=x+rnd()*w;
  rect(dx,bottom+7,.6+rnd()*4,31,vertical(bottom+7,31,'#381e1e62','#40252100'));
 }
 const frame=warehouse?'#181c24':'#414544';
 ctx.save();opening(0);ctx.clip();
 rect(x,top,w,bottom-top,frame);
 const inset=warehouse?6:5,l=x+inset,u=r-inset,b=bottom-inset;
 opening(-inset);ctx.clip();
 const warm=(column===2&&row===1)||(column===0&&row===3);
 const sky=warm?['#595352','#c8a378','#9d7355','#423534']:
  warehouse?['#1b2b42','#476282','#668098','#25344a']:['#405163','#7894a7','#a1b6bb','#42505c'];
 rect(x,top,w,bottom-top,vertical(top,bottom-top,...sky));
 // Reflected roofs, chimneys and receding rooflines visible through each pane.
 const ridge=top+(bottom-top)*(.36+.17*row+.16*rnd());
 ctx.save();ctx.globalAlpha=warm?.2:.5;
 for(let a=l-8;a<u;){
  const dw=23+Math.floor(39*rnd()),dy=ridge+19*rnd();
  rect(a+3,dy-12,3,16,'#27313e63');
  ctx.beginPath();ctx.moveTo(a,dy);ctx.lineTo(a+dw*.6,dy-dw*.29);
  ctx.lineTo(a+dw,dy-1);ctx.lineTo(a+dw,bottom);ctx.lineTo(a,bottom);
  ctx.fillStyle='#19263967';ctx.fill();
  for(let i=a+4;i<a+dw-3;i+=7)rect(i,dy+5,3,6,'#a8b8c139');
  a+=dw;
 }
 ctx.restore();
 if(warm||column===0){
  const curtain=warm?'#f6dab85c':'#d6e5f02c';
  for(const s of [-1,1])for(let i=0;i<5;i++){
   const dx=(s===1?l:u)+s*i*3;
   rect(dx,top,2.4*s,bottom-top,curtain);
  }
 }
 if(!warehouse&&!entry&&column!==2){
  const stop=top+16+Math.floor(rnd()*47);
  for(let y=top;y<stop;y+=3){
   rect(l,y,u-l,2,'#dfd5ba95');rect(l,y+2,u-l,1,'#34363870');
  }
 }
 rect(l,top,u-l,bottom-top,gradient(l,top,u,bottom,'#cedede27','#ddeefe02','#020a1a48'));
 line(u-1,top,l,b,'#d7f0ff16',7);
 rect(l,top,9,bottom-top,gradient(l,0,l+9,0,'#0c101ba3','#0e101c00'));
 rect(l,top,u-l,27,vertical(top,27,'#0b1119e0','#12162300'));
 function upright(dx,size){
  rect(dx-size/2,top,size,bottom-top,frame);
  rect(dx+size/2-.8,top,.8,bottom-top,'#8e928b99');
 }
 function bar(dy,size){
  rect(x,dy-size/2,w,size,frame);
  rect(x,dy-size/2,w,.8,'#dbd2b961');
  rect(x,dy+size/2,w,2,'#03050d42');
 }
 const lights=entry?4:hoist?4:warehouse&&column>1?4:2;
 for(let i=1;i<lights;i++)upright(l+(u-l)*i/lights,i===lights/2?4:2);
 if(entry){
  bar(88,8);bar(122,3);
  const shade=warehouse?'#132c34':'#414747';
  rect(x,top,w,76-top,shade);
  for(let i=x;i<r;i+=4)rect(i,top,1,76-top,'#77929a42');
  rect(x,74,w,9,'#171c23');
  for(const sign of [-1,1]){
   const dx=80+sign*7;
   rect(dx-1,137,3,33,'#171b22');rect(dx,137,1.5,31,'#c4c6bc');
   rect(80+sign*24-8,86,16,1.5,'#ffdea2');
  }
 }else if(hoist||warehouse&&column>1){
  for(let i=1;i<6;i++)bar(top+i*(bottom-top)/6,2.4);
 }else bar(top+35,5);
 ctx.restore();
 opening(0);ctx.strokeStyle='#130f169e';ctx.lineWidth=2;ctx.stroke();
 if(hoist){
  rect(x-3,146,w+6,37,'#090f1a86');
  for(let i=x+1;i<r;i+=4)rect(i,145,1.7,37,'#151927');
  for(const y of [143,177])rect(x-3,y,w+6,4,vertical(y,4,'#829197','#202530','#0e1520'));
  rect(x+19,144,w-38,1.5,'#77ace4');
  rect(x-5,181,w+10,23,vertical(181,23,'#8e8d89','#3d4658','#262b34','#131a23'));
 }else{
  const y=bottom+1,h=entry?6:warehouse?10:6;
  rect(x-5,y,w+10,h,vertical(y,h,...(warehouse?['#999291','#4c505e','#343541']:['#ded9c8','#a69b89','#7a746d'])));
  rect(x-4,y+h,w+10,7,vertical(y+h,7,'#1f131697','#20171900'));
 }
 if(column===3){
  // Narrow zinc rainwater pipe and clamps on the edge of every fourth bay.
  rect(145,0,10,208,'#180f183d');
  rect(144,0,5,208,gradient(144,0,149,0,'#292629','#777274','#423b3d','#232329'));
  for(const y of [27,155]){
   rect(142,y,9,3,'#29272a');rect(143,y,7,.8,'#b6aba0');
  }
 }
}
