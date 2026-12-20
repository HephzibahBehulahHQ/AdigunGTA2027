// One 160 × 208 facade bay. The paired tall lights, pale projecting fins and
// russet stone podium take their proportions from public/photos/spiegel.jpg.
export function drawOfficeBay(ctx,{column,row,glass}){
 const ground=row===0,entry=ground&&column===1;
 let seed=8731+row*79+column*313+(glass?701:0);
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function rect(x,y,w,h,paint){
  ctx.fillStyle=paint;
  ctx.fillRect(x,y,w,h);
 }
 function gradient(x,y,dx,dy,...colors){
  const g=ctx.createLinearGradient(x,y,x+dx,y+dy);
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
  return g;
 }
 function band(x,y,w,h,...colors){
  rect(x,y,w,h,gradient(x,y,0,h,...colors));
 }
 function strip(x,y,w,h,...colors){
  rect(x,y,w,h,gradient(x,y,w,0,...colors));
 }
 function polygon(color,...points){
  ctx.fillStyle=color;
  ctx.beginPath();
  ctx.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
  ctx.closePath();
  ctx.fill();
 }

 // Masonry joints, mineral flecks and runoff below the course above.
 function masonry(){
  const podium=ground&&glass;
  band(0,0,160,208,...(podium?['#654843','#956f63','#876458','#574441']:
   ['#a29e94','#dedacf','#e6e2d9','#d5d0c4']));
  const block=podium?17:ground?32:52;
  for(let y=0;y<208;y+=block){
   const seam=(Math.floor(y/block)%2?94:14)+(column%2)*18;
   rect(0,y,160,1,'#30252350');
   rect(0,y+1,160,1,'#fff9e854');
   rect(seam,y+1,1,block-1,'#30252338');
   rect(seam+1,y+1,1,block-1,'#fff9e84a');
   rect(0,y+2,seam,block-2,random()<.5?'#23161509':'#fffcee0e');
  }
  for(let i=0;i<1300;i++){
   rect(random()*160,random()*208,random()*(podium?7:2)+.5,.4+random(),
    random()<.45?'#3f35271c':'#fff7dd2b');
  }
  for(let i=0;i<22;i++){
   band(random()*160,0,1+random()*3,15+random()*65,'#52453724','#59453300');
  }
  if(ground){
   band(0,179,160,29,'#342c2c75','#221f1f45','#1618219e');
   rect(0,179,160,1,'#fff6dc7d');
  }
 }

 // Each light has its own indoor shade and a shared reflected horizon.
 function pane(x,y,w,h,blind){
  const bottom=y+h,horizon=y+h*(ground?.43:.66+.06*row);
  const lit=random()<.17;
  band(x,y,w,h,...(lit?['#766758','#bca884','#817861','#393b39']:
   ['#293e47','#455d65','#263a43','#15272c']));
  rect(x+2,y+h*.1,w*.6,1.7,lit?'#fff5cf':'#c8dacf73');
  strip(x+w*.65,y+3,4,h-4,'#0a161c44','#15212a99','#f1e9ce1a');
  if(blind>3){
   band(x+1,y,w-2,blind,'#625f55',lit?'#e1cca0':'#a6aba5');
   for(let b=3;b<blind;b+=3){
    rect(x+1,y+b,w-2,1,'#18262d59');
    rect(x+1,y+b+1,w-2,.7,'#fff9e782');
   }
   rect(x+1,y+blind,w-2,2,'#19231fa6');
  }
  band(x,y,w,horizon-y,'#8baebb43','#d2f3ff60','#b0d7e370');
  let edge=x;
  while(edge<x+w){
   const width=Math.min(w+x-edge,6+random()*20),top=horizon-3-random()*15;
   rect(edge,top,width,bottom-top,'#13293436');
   rect(edge+1,top+2,width*.64,1,'#d7eff434');
   edge+=width;
  }
  polygon('#eafdff14',x,y+h*.56,x+w,y+h*.28,x+w,y+h*.48,x,y+h*.76);
  strip(x,y,w,h,'#0717206e','#14212500','#ddffff11','#08222a44');
  band(x,y,w,13,'#030f19ac','#08131d00');
  rect(x,y,2,h,'#08151e68');
  rect(x+w-1,y,1,h,'#d4f1ff6e');
  rect(x,bottom-1,w,1,'#deece78f');
 }
 function bar(x,y,w,h){
  strip(x,y,w,h,'#162226','#98a8aa','#475357','#223034','#121b20');
 }
 function portal(){
  rect(12,21,136,187,'#24292a');
  strip(12,21,136,187,'#181b1e','#515b5c','#161919');
  for(const x of [19,82]){
   pane(x,28,59,32,0);
   pane(x,67,59,131,0);
   rect(x,139,59,4,'#dbedeb65');
   const pull=x===19?68:88;
   rect(pull+2,126,4,36,'#121b1ca0');
   strip(pull,124,3,36,'#62645f','#fcf8de','#797c78');
   for(const y of [125,156])rect(pull-1,y,5,2,'#aaa99d');
  }
  bar(78,26,4,176);
  band(17,60,126,7,'#151c1d','#778483','#273334');
  band(12,200,136,8,'#ede5d0','#72716b','#403e39');
  band(5,19,150,22,'#171a20ca','#12172000');
  band(3,10,154,10,'#eee8d8','#7d817e','#444c4f','#21282a');
  for(const x of [34,119])rect(x,21,7,1.8,'#ffe9b3');
 }

 if(!glass||ground)masonry();
 if(entry){portal();return;}
 if(glass&&!ground){
  band(0,0,160,208,'#9babb0','#e7edeb','#d8e1de','#aebdbd');
  band(0,0,160,6,'#424e50','#c0cac9','#f6f7ee');
  for(const x of [0,80]){
   rect(x+8,15,68,170,'#263436');
   pane(x+11,18,62,164,[0,18,56,112,148][Math.floor(random()*5)]);
   bar(x+46,17,4,166);
   strip(x,7,9,194,'#f1f5ef','#dce5df','#aabbb9','#657778');
   strip(x+9,15,9,170,'#17282d9e','#14263200');
   band(x+8,185,69,7,'#f7faf1','#b6c1bd','#576566');
   rect(x+8,192,69,3,'#33454345');
  }
  rect(0,203,160,2,'#68797c');
  return;
 }

 const x=ground?6:23,y=ground?22:26,w=160-2*x,bottom=ground?178:166;
 rect(x-5,y-6,w+10,bottom-y+10,'#847f75');
 strip(x-4,y-5,w+8,bottom-y+8,'#6a655b','#bcb7aa','#ede6d7');
 rect(x,y,w,bottom-y,'#283234');
 const half=w/2-7;
 for(const left of [x+4,83]){
  pane(left,y+4,half,31,0);
  pane(left,y+41,half,bottom-y-45,ground?0:Math.floor(random()*5)*19);
 }
 bar(77,y,6,bottom-y);
 band(x+2,y+35,w-4,6,'#151d1e','#a6afac','#3c4444','#111a1e');
 band(x-4,y-5,w+8,21,'#281e188f','#231c1300');
 for(let i=0;i<12;i++){
  band(x+random()*w,bottom,1+random()*2,8+random()*28,'#66593948','#67593c00');
 }
 band(x-6,bottom+7,w+12,10,'#2b241f73','#251c1300');
 band(x-8,bottom,w+16,8,'#faf6e9','#bdb8ae','#988f81','#655f55');
}
