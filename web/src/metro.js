import * as THREE from 'three';

// An illustrative city extension. Only the original residence has simulation telemetry.
export function buildMetro({scene,m,reflection,material}){
 let seed=83141;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const pick=a=>a[Math.floor(random()*a.length)];
 const cube=new THREE.BoxGeometry(1,1,1),crown=new THREE.IcosahedronGeometry(1,2),trunk=new THREE.CylinderGeometry(.58,1,1,7);
 const dummy=new THREE.Object3D(),bins=new Map(),counts={buildings:0,trees:0,vehicles:0,bridges:0};
 function emit(mat,x,y,z,w,h,d,ry=0,geo=cube,shadow=true,color=null,rx=0){
  const k=[mat.uuid,geo.uuid,Math.floor(x/64),Math.floor(z/64),shadow].join('|');
  if(!bins.has(k))bins.set(k,{mat,geo,shadow,items:[]});
  dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,0);dummy.scale.set(w,h,d);dummy.updateMatrix();
  bins.get(k).items.push([dummy.matrix.clone(),color]);
 }
 function texture(paint,size=512){
  const c=document.createElement('canvas');c.width=c.height=size;paint(c.getContext('2d'),size);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
 }
 function surface(base,kind){
  const map=texture((ctx,s)=>{
   ctx.fillStyle=base;ctx.fillRect(0,0,s,s);
   for(let i=0;i<12000;i++){ctx.fillStyle=random()>.5?'rgba(255,255,255,.055)':'rgba(0,0,0,.065)';ctx.fillRect(random()*s,random()*s,1+random()*3,1+random()*3);}
   if(kind==='stone')for(let y=0;y<s;y+=34){ctx.fillStyle='rgba(30,31,27,.23)';ctx.fillRect(0,y,s,1);for(let x=0;x<s;x+=88)ctx.fillRect(x+(y%68===0?0:44),y,1,34);}
  });
  return material(0xffffff,.83,{map,bumpMap:map,bumpScale:.032});
 }
 const slab=surface('#aba99d','stone'),wall=surface('#d4d1c7','stone'),brick=surface('#9c7666','stone'),roof=surface('#444b50'),trim=material(0x4a555c,.61),mulch=surface('#605343'),grass=surface('#789051');
 const asphalt=m.asphalt,curb=material(0xc4c2b8,.95),mark=material(0xece5d5,.86),gold=material(0xc4a24b,.8),dark=material(0x27343a,.65),metal=material(0x64717a,.36,{metalness:.68,envMap:reflection});
 const amber=material(0xe3b974,.52,{emissive:0xffb966,emissiveIntensity:.03});
 const facadeMats=[],glowMats=[];
 const palette=[['#61747a','#49758e','#a8b7be'],['#d5d0c3','#4d7086','#bfc4c2'],['#a88972','#355967','#b8a692'],['#5c6e77','#38586e','#a9bcc7'],['#b1b8b0','#557681','#d6ded7'],['#b99482','#527278','#c9ada0']];
 // Separate facade and emissive atlases: shallow recesses, sills, curtains, reflected sky and open bays.
 for(let type=0;type<palette.length;type++){
  const [base,glass,frame]=palette[type],litGrid=Array.from({length:24},()=>random()<.37);
  const map=texture((c,s)=>{
   c.fillStyle=base;c.fillRect(0,0,s,s);
   const cols=6,rows=4,cw=s/cols,ch=s/rows;
   for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
    const ox=x*cw,oy=y*ch,wx=ox+(type===0||type===3?5:10),wy=oy+14,ww=cw-(type===0||type===3?10:20),wh=ch-29;
    c.fillStyle='rgba(0,0,0,.27)';c.fillRect(wx-4,wy-4,ww+8,wh+9);
    c.fillStyle=frame;c.fillRect(wx-2,wy-2,ww+4,wh+4);
    const g=c.createLinearGradient(wx,wy,wx+ww*.55,wy+wh);g.addColorStop(0,'#a4c5d5');g.addColorStop(.19,glass);g.addColorStop(.62,'#213b49');g.addColorStop(1,'#486a78');c.fillStyle=g;c.fillRect(wx,wy,ww,wh);
    c.fillStyle='rgba(227,237,239,.14)';c.fillRect(wx+1,wy+1,ww*.34,wh*.30);
    if(random()<.33){c.fillStyle='rgba(202,190,158,.66)';c.fillRect(wx+1,wy+1,ww-2,wh*(.28+random()*.45));}
    c.fillStyle='#2b3d45';c.fillRect(wx+ww*.52,wy,2,wh);c.fillRect(wx,wy+wh*.77,ww,2);
    c.fillStyle='rgba(255,255,255,.29)';c.fillRect(wx-3,wy+wh+2,ww+6,2);
    c.fillStyle='rgba(0,0,0,.18)';c.fillRect(ox,oy+ch-5,cw,3);
   }
   for(let i=0;i<10000;i++){c.fillStyle=random()<.5?'rgba(255,255,255,.026)':'rgba(0,0,0,.035)';c.fillRect(random()*s,random()*s,2,2);}
  });
  const emission=texture((c,s)=>{
   c.fillStyle='#000';c.fillRect(0,0,s,s);
   for(let j=0;j<24;j++)if(litGrid[j]){const x=j%6*s/6,y=Math.floor(j/6)*s/4;c.fillStyle=pick(['#fdc57a','#e6d1a1','#afddeb']);c.fillRect(x+12,y+16,s/6-24,s/4-33);c.fillStyle='#221f1a';c.fillRect(x+s/12,y+16,2,s/4-33);}
  });
  const mat=material(0xffffff,.35,{map,emissive:0xffffff,emissiveMap:emission,emissiveIntensity:0,envMap:reflection,envMapIntensity:.50,metalness:.18});
  facadeMats.push(mat);glowMats.push(mat);
 }
 const leafTex=texture((c,s)=>{
  c.fillStyle='#647b43';c.fillRect(0,0,s,s);
  for(let i=0;i<4600;i++){
   const x=random()*s,y=random()*s,w=4+random()*13,h=2+random()*6;c.save();c.translate(x,y);c.rotate(random()*Math.PI*2);c.fillStyle=pick(['#344e25','#57753b','#75974e','#a2b561','#456738','#8aa85a']);c.beginPath();c.ellipse(0,0,w,h,0,0,2*Math.PI);c.fill();c.strokeStyle='rgba(223,233,163,.16)';c.lineWidth=.8;c.beginPath();c.moveTo(-w*.7,0);c.lineTo(w*.7,0);c.stroke();c.restore();
  }
 });
 const leaves=material(0xffffff,.93,{map:leafTex,bumpMap:leafTex,bumpScale:.075});
 const bark=material(0x67513a,.94);
 const tintColors=[0xdde7ca,0xc5d4a1,0xd6e6b4,0xaec894,0xd8dcae];
 function tree(x,z,h=6){
  counts.trees++;
  emit(bark,x,h*.35,z,.18*h/5,h*.7,.18*h/5,0,trunk);
  const radius=h*.29,tint=pick(tintColors);
  for(let i=0;i<7;i++){let a=i*2.4,reach=i===0?0:radius*.66;emit(leaves,x+Math.cos(a)*reach,h*(.68+random()*.25),z+Math.sin(a)*reach,radius*(.65+random()*.28),h*.22,radius*(.66+random()*.3),random()*6.28,crown,true,tint);}
 }
 function road(a,b,c,horizontal,width=8,raised=.15){
  const mid=(a+b)/2,len=b-a;
  const x=horizontal?mid:c,z=horizontal?c:mid;
  emit(asphalt,x,raised,z,horizontal?len:width,.16,horizontal?width:len,0,cube,false);
  for(let q=a+2;q<b-1;q+=6)emit(mark,horizontal?q:c,raised+.088,horizontal?c:q,horizontal?3:.11,.014,horizontal?.11:3,0,cube,false);
  for(const s of [-1,1]){
   const shift=s*(width/2+1.58);
   emit(slab,horizontal?mid:c+shift,raised+.07,horizontal?c+shift:mid,horizontal?len:2.8,.18,horizontal?2.8:len,0,cube,false);
   emit(curb,horizontal?mid:c+s*(width/2+.12),raised+.13,horizontal?c+s*(width/2+.12):mid,horizontal?len:.23,.17,horizontal?.23:len,0,cube,false);
  }
 }
 function lamp(x,z){
  emit(metal,x,3.3,z,.08,6.2,.08);emit(metal,x+.65,6.43,z,1.45,.09,.12);emit(amber,x+1.24,6.36,z,.43,.13,.25);
 }
 function car(x,z,vertical=false){
  counts.vehicles++;const angle=vertical?Math.PI/2:0,col=pick(carMats);
  emit(dark,x,.47,z,4.1,.51,1.77,angle);
  emit(col,x,.76,z,4.2,.61,1.81,angle);
  emit(metal,x,.79,z,3.95,.2,1.84,angle);
  emit(glazing,x-.13*(vertical?0:1),1.17,z+.13*(vertical?1:0),2.04,.39,1.59,angle);
  emit(col,x,1.40,z,1.67,.10,1.45,angle);
  for(const a of [-1.35,1.35])for(const b of [-.91,.91])emit(dark,x+(vertical?b:a),.45,z+(vertical?a:b),.62,.62,.20,angle);
 }
 const carMats=[0xa0adb7,0x6a777f,0x9b554e,0xdad5c4,0x2c485b].map(c=>material(c,.28,{metalness:.36,envMap:reflection}));
 const glazing=material(0x4a6e83,.16,{metalness:.56,envMap:reflection,envMapIntensity:1.15});
 // Roads extend from the earlier neighborhood, leave the river open except at explicit bridge crossings.
 const xs=[-228,-174,-111,-55,0,55,111,174,228], sideXs=[-228,-174,-111,111,174,228];
 for(const z of [-194,-139,-78,111,166,203])road(-238,238,z,true,z===-78?10:8);
 for(const x of xs){
  road(-203,-73,x,false,8);
  if(Math.abs(x)>=111)road(-73,116,x,false,8);
  if(x%55===0||Math.abs(x)>=111)road(162,207,x,false,8);
 }
 for(const z of [-38,-14.5,12.5,38,78]){
  road(-238,-87,z,true,7);road(87,238,z,true,7);
 }
 for(const x of [-79,-38,38,79]){road(-73,-66,x,false,5);road(66,111,x,false,5);}
 // Full river trench surface masks old land; bridges and embankments.
 const ripple=texture((c,s)=>{c.fillStyle='#3c8291';c.fillRect(0,0,s,s);for(let i=0;i<3000;i++){const y=random()*s,x=random()*s;c.strokeStyle=random()<.5?'rgba(184,225,229,.15)':'rgba(16,65,79,.18)';c.lineWidth=.8+random()*2;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+random()*30,y+4,x+30,y-3,x+45,y+2);c.stroke();}});
 ripple.wrapS=ripple.wrapT=THREE.RepeatWrapping;ripple.repeat.set(12,2);
 const water=new THREE.MeshPhysicalMaterial({color:0x9ac6cc,map:ripple,bumpMap:ripple,bumpScale:.17,roughness:.34,metalness:.40,clearcoat:.65,envMap:reflection,envMapIntensity:1.05});
 emit(water,0,.12,138,497,.12,43,0,cube,false);
 for(const z of [116.6,159.4]){
  emit(slab,0,.33,z,492,.54,2.6,0,cube,false);
  emit(trim,0,.88,z,492,.08,.09);
  for(let x=-238;x<239;x+=7){emit(trim,x,.56,z,.07,.65,.07);if(x%14===0)lamp(x,z+(z<138?-2:2));}
 }
 for(const x of [-174,-79,0,79,174]){
  counts.bridges++;road(112,165,x,false,9,.48);
  for(const dx of [-5.6,5.6]){emit(slab,x+dx,.43,138,1,.69,52);emit(metal,x+dx,1.25,138,.13,.18,51);for(let z=114;z<163;z+=2.75)emit(metal,x+dx,.87,z,.09,.68,.09);}
  for(const z of [128,147])emit(slab,x,.03,z,12,.34,1.9);
  if(x===0){for(const dx of [-5.8,5.8]){emit(metal,x+dx,9,138,.5,17,.65);emit(metal,x+dx,16.9,138,.72,.5,2.9);for(let k=1;k<=5;k++){const offset=k*4.3,len=Math.hypot(offset,15.9),theta=Math.atan2(offset,15.9);for(const sign of [-1,1])emit(metal,x+dx,8.5,138+sign*offset/2,.063,len,.063,0,cube,true,null,sign*theta);}}emit(metal,0,16.7,138,11.9,.58,.65);}
 }
 // Medium-detail context structures: modular facade panels with rooftop details and varied massing.
 function building(x,z,w,d,stories,style=0){
  counts.buildings++; const podium=stories>7?4.5:3.4, facade=facadeMats[style%6],bodyHeight=stories*3.05;
  emit(slab,x,.20,z,w+4,.22,d+4,0,cube,false);
  emit(wall,x,podium/2+.32,z,w+.6,podium,d+.6);
  emit(glazing,x,1.94,z+d/2+.34,w-.8,2.8,.10);
  emit(glazing,x,1.94,z-d/2-.34,w-.8,2.8,.10);
  emit(glazing,x-w/2-.34,1.94,z,.10,2.8,d-.8);
  emit(glazing,x+w/2+.34,1.94,z,.10,2.8,d-.8);
  for(let k=-1;k<=1;k++)for(const side of [-1,1]){emit(trim,x+k*w/4,1.9,z+side*(d/2+.43),.13,3,.20);emit(trim,x+side*(w/2+.43),1.9,z+k*d/4,.20,3,.13);}
  emit(wall,x,podium+.38,z,w+1.1,.35,d+1.1);
  let y=podium+.55,left=stories;
  while(left>0){
   const fs=Math.min(4,left),h=fs*3.05,step=stories>=12&&left<=Math.ceil(stories*.44)?1.8:0;
   const tw=w-step,td=d-step;
   emit(facade,x,y+h/2,z,tw,h,td);emit(style===2?brick:wall,x,y+h+.02,z,tw+.24,.21,td+.24);
   if(style===1||style===4){for(const s of [-1,1])emit(slab,x,y+h*.49,z+s*(td/2+.40),tw-.5,.15,.90);}
   y+=h;left-=fs;
  }
  const step=stories>=12?1.8:0;emit(roof,x,y+.14,z,w-step+.35,.31,d-step+.35);
  for(const s of [-1,1]){emit(wall,x+s*(w-step)/2,y+.51,z,.18,.68,d-step+.3);emit(wall,x,y+.51,z+s*(d-step)/2,w-step+.3,.68,.18);}
  emit(slab,x+w*.17,y+.92,z-d*.20,w*.25,1.57,d*.27);
  emit(metal,x-w*.22,y+.57,z+d*.14,w*.20,.85,d*.23);
  for(let k=0;k<5;k++)emit(trim,x-w*.30+k*w*.035,y+1.02,z+d*.14,.075,.05,d*.22);
  if(stories>=15){emit(metal,x,y+3,z,.13,5.6,.13);emit(amber,x,y+5.8,z,.22,.24,.22);}
  if(stories<=6){emit(grass,x+w*.16,y+.34,z+d*.18,w*.35,.12,d*.31);}
 }
 function home(x,z,i){
  counts.buildings++;const w=10+random()*3,d=9+random()*2,levels=i%4===0?1:2,height=levels*3;
  emit(slab,x,.22,z,w+5,.20,d+5,0,cube,false);
  emit(i%3===0?brick:wall,x,.36+height/2,z,w,height,d);
  emit(glazing,x-2,.36+1.6,z+d/2+.10,4.8,2.3,.16);emit(glazing,x+w/2+.09,1.9,z,.16,2.28,4.4);
  emit(dark,x+w*.28,1.55,z+d/2+.08,2.5,2.5,.15);
  if(levels===2){emit(m.wood,x-1,4.8,z,w-1.2,2.6,d+.16);emit(glazing,x-1,4.65,z+d/2+.19,w-3.0,1.92,.13);emit(slab,x-1,3.35,z+d/2+.75,w-2,.18,1.72);}
  emit(roof,x,height+.5,z,w+.5,.27,d+.5);emit(wall,x,height+.62,z+d/2,w+.7,.48,.18);
  emit(slab,x+w*.25,height+.94,z-d*.19,1.35,.68,1.4);
  if(i%3===0){for(let j=0;j<4;j++)emit(m.solar,x-3+j*1.45,height+.8,z-1,1.38,.065,2.1,0,cube,true,null,.13);}
  emit(grass,x-w*.37,.31,z+d/2+2,2.0,.11,1.45,0,cube,false);
 }
 // Northern downtown, with plazas and tiered skyline. Multiple building types per block.
 let i=0;
 for(const z of [-166,-108])for(const x of [-208,-147,-82,-27,27,82,147,208]){
  const center=Math.abs(x)<90,tall=center&&z===-166;
  const h=tall?12+Math.floor(random()*11):center?8+Math.floor(random()*7):4+Math.floor(random()*4);
  building(x-10,z,17+random()*3,20+random()*4,h,i++%6);
  building(x+12,z+1,15+random()*3,17+random()*4,center?Math.max(6,h-4):4+Math.floor(random()*4),i++%6);
  for(const off of [-20,1,21])tree(x+off,z+17,6+random()*2);
  emit(slab,x,.3,z-18,36,.19,3.0,0,cube,false);
 }
 // Side residential neighborhoods. Blocks are each 30-46 m deep.
 for(const s of [-1,1])for(const x of [132,154,195,214])for(const z of [-59,-26,2,26,58,94]){
   if(s===1&&x>=195)continue;
   if(s===1&&z>=58)continue;
   home(x*s,z,i++);tree(x*s+7,z+8,5.0+random()*2.6);
   tree(x*s-7,z-7,4.8+random()*2.1);
 }
 // East-side energy and logistics campus, no extra RL readings.
 for(const z of [-58,-23,4]){
   const x=210;counts.buildings++;
   emit(slab,x,.21,z,29,.26,22,0,cube,false);emit(wall,x,3.1,z,23,5.6,15);
   emit(roof,x,6.12,z,23.8,.38,15.8);
   for(let k=0;k<10;k++)emit(glazing,x-10+k*2.2,4.55,z+7.58,1.85,1.03,.09);
   for(let k=0;k<4;k++){emit(metal,x-8+k*5.0,1.95,z-7.57,3.4,3.2,.12);emit(slab,x-8+k*5.0,.4,z-9.6,3.7,.28,3.6);}
   for(let r=0;r<3;r++)for(let c=0;c<8;c++)emit(m.solar,x-9.8+c*2.8,6.50,z-5+r*4.3,2.6,.08,3.6,0,cube,true,null,.12);
 }
 for(const x of [135,155,193,214])for(const z of [58,94]){
  if(x>=193&&z===58)continue;
  emit(slab,x,.19,z,19,.18,20,0,cube,false);
  for(let row=0;row<4;row++)for(let col=0;col<6;col++){
   const xx=x-7.5+col*3,zz=z-7+row*4;emit(metal,xx,.57,zz,.09,.9,.1);emit(m.solar,xx,1.23,zz,2.65,.11,3.05,0,cube,true,null,.19);
  }
  if(x===155||x===214){counts.buildings++;emit(wall,x,1.55,z+11,8,2.7,3.4);emit(roof,x,3.0,z+11,8.2,.22,3.6);}
 }
 // The northern river edge has a civic strip between the old district and the embankment.
 for(const x of [-60,-20,20,60]){
   building(x,84,18,13,3+Math.floor(random()*3),i++%6);
   building(x,100,17,10,2+Math.floor(random()*2),i++%6);
   tree(x-13,91,6.5+random()*1.1);tree(x+13,91,6+random()*1.8);
 }
 // Two landscaped river-edge recreational lots with detailed walkways and court markings.
 for(const x of [-95,95]){
   emit(slab,x,.22,89,20,.22,31,0,cube,false);
   emit(grass,x,.38,89,17,.12,27,0,cube,false);
   emit(slab,x,.44,89,2,.08,27,0,cube,false);
   for(const dx of [-6,6])for(const z of [78,89,102])tree(x+dx,z,6.8+random()*2);
   for(const z of [83,96]){emit(m.wood,x-2.3,.86,z,2,.15,.55);emit(trim,x-2.3,1.15,z+.27,2,.5,.07);}
 }
 // Riverfront mixed-use buildings and broad green promenade.
 for(const x of [-207,-146,-84,-30,30,84,146,207]){
   if(Math.abs(x)===30){for(let j=0;j<9;j++)tree(x-19+(j%3)*16,176+Math.floor(j/3)*7,6.0+random()*3);continue;}
   building(x-9,185,16,17,3+Math.floor(random()*5),i++%6);
   building(x+10,186,14,16,4+Math.floor(random()*3),i++%6);
   for(let j=-1;j<=1;j++)tree(x+j*15,157.5+5.5,5+random()*1.8);
 }
 // Waterfront civic garden, footways, gardens, fountain court and benches.
 emit(slab,0,.35,185,105,.2,34,0,cube,false);emit(grass,-29,.49,185,42,.10,28,0,cube,false);emit(grass,29,.49,185,42,.10,28,0,cube,false);
 emit(slab,0,.44,185,11,.15,32,0,cube,false);
 for(const x of [-45,-14,14,45])for(const z of [175,195]){
  tree(x,z,8+random()*2.5);emit(m.wood,x,.85,z+3,2.2,.16,.55);emit(trim,x,1.15,z+3.2,2.2,.55,.07);
 }
 for(const z of [170,198])for(let x=-47;x<49;x+=8){emit(mulch,x,.51,z,3.9,.14,1.2);for(let j=0;j<3;j++)emit(leaves,x-1.1+j*1.1,.83,z,.57,.55,.46,0,crown,true,0xc3d79a);}
 // Street lighting, individual parked vehicles and trees spaced along sidewalks.
 for(const z of [-194,-139,-78,111,166,203])for(let x=-217;x<220;x+=25){
  lamp(x,z-5.8);if((x+z)%3!==0)car(x+5,z+2.5);if(z!==111&&z!==166)tree(x-5,z+7.7,4.8+random()*2.6);
 }
 for(const x of [-228,-174,-111,111,174,228])for(let z=-67;z<105;z+=23){
  lamp(x+5.3,z);car(x-2.3,z+6,true);
 }
 // Batch by material, spatial cell and geometry; no per-window draw calls.
 for(const {mat,geo,shadow,items} of bins.values()){
  const mesh=new THREE.InstancedMesh(geo,mat,items.length);
  items.forEach(([matrix,color],n)=>{mesh.setMatrixAt(n,matrix);if(color!==null)mesh.setColorAt(n,new THREE.Color(color));});
  mesh.castShadow=shadow;mesh.receiveShadow=true;mesh.computeBoundingSphere();mesh.name='metro_context';scene.add(mesh);
 }
 return {counts,lighting(night,daylight){
  for(const mat of glowMats){mat.emissiveIntensity=night?1.16:daylight?0:.27;mat.envMapIntensity=night?.13:daylight?.72:.48;}
  amber.emissiveIntensity=night?2.7:daylight?.03:.85;
  glazing.envMapIntensity=night?.25:1.15;
  water.envMapIntensity=night?.38:1.1;
 }};
}
