import * as THREE from 'three';

// Architecture around the monitored home is illustrative (not additional RL loads).
export function buildDistrict({m,box,group,rod,windowPanel,material}){
 const site=group('district');
 const white=material(0xe5e0d4,.75),charcoal=material(0x303a3c,.65),sand=material(0xbca98c,.83),greenRoof=material(0x61714b,.98);
 const curb=material(0xaaa9a1,.88),stripe=material(0xe8e3c8,.72);
 const poolMat=new THREE.MeshPhysicalMaterial({color:0x328b99,roughness:.19,metalness:.2,clearcoat:1,clearcoatRoughness:.13,transparent:true,opacity:.90});
 const lightMat=material(0xffd2a0,.64,{emissive:0xffb75c,emissiveIntensity:1.5});
 const accents=[material(0x726957,.8),material(0xc4b9a6,.83),material(0x5b686c,.75)];
 const districtTrees=[];
 // Two streets, perimeter walks and well-defined parcels. The original main street is extended.
 function walk(x,z,w,d){box(site,m.paving,x,.202,z,w,.14,d);}
 function road(x,z,w,d){
   box(site,m.asphalt,x,.15,z,w,.16,d);
   const horizontal=w>d;
   const span=(horizontal?w:d)/2-1;
   for(let i=-span;i<span;i+=4.4)box(site,stripe,x+(horizontal?i:0),.245,z+(horizontal?0:i),horizontal?2.35:.09,.012,horizontal?.09:2.35);
   for(const k of [-1,1]){
     if(horizontal){box(site,curb,x,.26,z+k*(d/2+.18),w,.15,.23);walk(x,z+k*(d/2+1.1),w,1.6);}
     else {box(site,curb,x+k*(w/2+.18),.26,z,.23,.15,d);walk(x+k*(w/2+1.1),z,1.6,d);}
   }
 }
 // Main road and north collector are continuous; no overlapping stripe intersections.
 // Exclude the previous 43m core, extending the avenue from its edges.
 road(-30.75,12.5,18.5,5.5);road(30.75,12.5,18.5,5.5);
 road(0,-14.5,80,5.1);
 // Garden-facing side streets connect both horizontal streets between landscaped blocks.
 for(const x of [-38,38])road(x,-1,4.6,22);
 // South pedestrian promenade.
 walk(0,17,79,1.5);
 // Crosswalks with small tactile paving islands, clear zebra markings.
 for(const x of [-32.8,32.8])for(let z=10.3;z<14.9;z+=.61)box(site,stripe,x,.244,z,2.4,.015,.32);
 for(const x of [-20,18])for(let z=-16.6;z<-12.2;z+=.61)box(site,stripe,x,.244,z,2.6,.015,.33);
 // Modern individual house designs; all are separate geometry, no energy state.
 function villa(name,x,z,rot,variant){
  const g=group(name,x,0,z);g.rotation.y=rot;
  const width=variant===2?11.2:10.2,depth=variant===1?9:8.2,half=width/2;
  box(g,m.paving,0,.16,0,width+3,.15,depth+5.8);
  box(g,m.concrete,0,.37,0,width+.25,.4,depth+.25,.06);
  box(g,variant===1?sand:white,0,1.80,0,width,2.65,depth);
  // Cantilevered upper floor with offset core, contrasting cladding, deep glazing.
  const second=variant!==2;
  if(second){
   box(g,variant===1?charcoal:m.wood,-.65,4.45,-.28,width-1.6,2.65,depth-.65);
   box(g,white,-.65,5.92,-.28,width-1.10,.28,depth-.12,.045);
   box(g,white,-.65,3.03,-.28,width-1.08,.28,depth+.05,.045);
   box(g,m.concrete,-.5,3.23,depth/2-.12,width-1.4,.19,1.60);
   box(g,m.glass,-.5,3.76,depth/2+.65,width-1.46,.85,.05);
   for(let i=-1;i<=1;i++)box(g,m.trim,-.5+i*(width-2)/3,3.76,depth/2+.66,.06,.90,.06);
   for(const xf of [-2.6,.55,2.55])windowPanel(g,xf-.65,4.45,depth/2-.52,xf===2.55?1.4:2.28,1.95,0,true,true);
   windowPanel(g,-half+.76,4.45,-.6,2.85,1.9,-Math.PI/2,false,true);
   windowPanel(g,half-1.96,4.45,-1.0,2.5,1.9,Math.PI/2,false,true);
  }
  const roofY=second?6.12:3.3;
  box(g,m.roof,second?-.65:0,roofY,second?-.28:0,second?width-1.42:width+.44,.12,second?depth-.38:depth+.44);
  // Low parapets and an integrated landscaped roof terrace.
  const rw=second?width-1.2:width+.35,rd=second?depth-.18:depth+.35,rx=second?-.65:0,rz=second?-.28:0;
  for(const s of [-1,1]){box(g,white,rx+s*rw/2,roofY+.21,rz,.18,.47,rd);box(g,white,rx,roofY+.21,rz+s*rd/2,rw,.47,.18);}
  // Stepped roof and clerestory signature on single-storey residences.
  if(variant===2){
   const pitch=.16;
   const sloped=box(g,charcoal,-1.45,roofY+.71,-.48,5.8,.15,5.36/Math.cos(pitch),.025);sloped.rotation.x=pitch;
   box(g,charcoal,-1.45,roofY+.38,-.48,5.7,.49,5.2);
   box(g,m.glass,-1.45,roofY+.61,-3.02,5.35,.36,.07);
   for(let j=0;j<11;j++){const seam=box(g,m.metal,-4.15+j*.54,roofY+.81,-.48,.033,.038,5.27);seam.rotation.x=pitch;}
  }
   if(variant===0||variant===2){
   box(g,greenRoof,rx-1.3,roofY+.13,rz-.6,3.1,.13,3.9);
   box(g,m.dark,rx+2.38,roofY+.35,rz-.8,1.2,.45,.85,.10);
   for(let i=0;i<5;i++)box(g,m.metal,rx+1.95+i*.2,roofY+.60,rz-.8,.07,.03,.62);
  }else{
   box(g,accents[1],rx,roofY+.15,rz-1.3,4.3,.15,2.2);
   for(const a of [-2,2])for(const b of [-2.35,-.25])box(g,m.trim,rx+a,roofY+.83,rz+b,.085,1.26,.085);
   for(let j=0;j<10;j++)box(g,m.wood,rx-2+j*.44,roofY+1.46,rz-1.30,.11,.09,2.55);
  }
  // Glazed great room, recessed entry and garage.
  const front=depth/2+.018;
  windowPanel(g,-2.3,1.83,front,3.9,2.27,0,true,true);
  windowPanel(g,1.03,1.80,front,1.55,2.32,0,true,true);
  box(g,m.wood,3.55,1.63,front,2.5,2.26,.14);
  for(let j=0;j<9;j++)box(g,m.trim,3.55,.63+j*.22,front+.089,2.5,.026,.025);
  windowPanel(g,-half-.02,1.84,-.7,3.0,2.26,-Math.PI/2,true,true);
  windowPanel(g,half+.02,1.83,.4,3.2,2.12,Math.PI/2,true,true);
  box(g,variant===1?charcoal:white,0,3.08,front+.72,width+.4,.22,2.04,.035);
  for(const a of [-half+.2,half-.2])box(g,m.trim,a,1.64,front+1.48,.12,2.68,.12);
  // Timber louver at the entry; individual shadows create depth.
  for(let i=0;i<11;i++)box(g,m.wood,2.0+i*.18,1.92,front+.28,.095,2.48,.17);
  box(g,m.concrete,0,.29,front+.93,width+.25,.16,2.05);
  for(const a of [-3.9,3.9]){box(g,m.stone,a,.45,front+2.0,1.1,.60,.56);box(g,greenRoof,a,.77,front+2.0,.95,.10,.42);}
  box(g,lightMat,1.9,2.92,front+.23,.72,.035,.09);
  // Side garden privacy walls are lower than the building.
  for(const s of [-1,1]){box(g,m.concrete,s*(half+1.20),.48,-.1,.16,.66,depth+2.5);}
  // Walkway from parking to street; white gravel lines and patio.
  box(g,m.paving,-1.5,.19,front+3.0,2.5,.11,3.8);
  box(g,m.concrete,3.2,.19,front+2.8,3.0,.11,3.8);
  if(name!=='villa_southwest'){districtTrees.push([x+(-half-1.8)*Math.cos(rot),z+(-half-1.8)*-Math.sin(rot)-1,4.4+(variant*.65)]);}
  return g;
 }
 // Six surrounding residential lots. Keep the foreground open for the monitored site.
 villa('villa_west',-28,-1,0,1);
 villa('villa_east',28,-2,0,0);
 villa('villa_northwest',-26,-25,0,0);
 villa('villa_northcentral',-6,-25,0,2);
 villa('villa_northeast',18,-25,0,1);
 villa('villa_southwest',-27,25,Math.PI,2);
 // Civic garden pavilion, open-sided with timber canopy and plaza.
 const pavilion=group('community_pavilion',-6,0,24);
 box(pavilion,m.paving,0,.18,0,17.2,.14,12.1);
 box(pavilion,m.concrete,0,.31,-2.3,8.3,.22,4.7,.04);
 for(const x of [-3.8,3.8])for(const z of [-4.3,-.3])box(pavilion,m.metal,x,1.89,z,.13,2.96,.13);
 box(pavilion,white,0,3.47,-2.3,8.5,.24,4.9,.055);
 box(pavilion,m.wood,0,3.27,-2.3,8.3,.12,4.6,.035);
 for(let x=-3.7;x<4;x+=.47)box(pavilion,m.wood,x,1.85,-4.4,.09,2.79,.13);
 box(pavilion,m.concrete,0,.57,-3.95,6.8,.48,.55);box(pavilion,m.wood,0,.84,-3.95,6.8,.10,.62);
 for(const x of [-5,5]){box(pavilion,m.stone,x,.39,2.5,3.8,.35,2.6,.07);box(pavilion,greenRoof,x,.59,2.5,3.6,.10,2.4,.05);}
 // Walking approach and a geometric plaza with planter squares.
 for(const x of [-2.6,0,2.6])for(let z=.2;z<5;z+=1.25)box(pavilion,m.concrete,x,.267,z,1.15,.05,.88,.02);
 districtTrees.push([-13,21,5.4],[-13,29,5.5],[1,27,5.4],[0,21,4.5],[-17,23,4.4]);
  // Landscaped park on the south-east corner, ornamental paths and water.
 const park=group('park',22,0,24);
 box(park,m.paving,0,.16,0,20,.14,12);
 box(park,m.grass,0,.25,0,18,.10,10,.07);
 box(park,m.paving,0,.34,0,17.5,.06,2.3,.05);
 box(park,m.stone,4,.44,-3.3,6.0,.34,2.7,.1);
 box(park,poolMat,4,.62,-3.3,5.68,.03,2.38,.09);
 for(const x of [-6,-2,2,6]){box(park,m.wood,x,.69,1.7,1.7,.12,.43);box(park,m.trim,x,.4,1.7,1.35,.43,.26);box(park,m.wood,x,.95,1.9,1.7,.3,.08);}
 for(const [x,z] of [[14,20],[29,20],[14,28],[29,28],[35,26]])districtTrees.push([x,z,4.2+(x%3)*.45]);
 // Additional landscape composition: separated hedge beds, footpaths and stone planters.
 for(const [x,z,w,d] of [[-27,7.1,12.4,.75],[28,7.1,12.4,.75],[-26,-19.2,12,.75],[-6,-19.2,12,.75],[18,-19.2,12,.75],[-27,18.7,11,.75],[33,-6,1.2,5.0],[-33,-7,1.23,5.5]]){
   box(site,m.soil,x,.18,z,w,.11,d,.04);box(site,m.stone,x,.24,z,w+.16,.15,.12);box(site,m.stone,x,.24,z+d,w+.16,.15,.12);
 }
  // Street lamps, planter beds, bollards, parked cars.
 function lamp(x,z,against=1){
   rod(site,[x,.12,z],[x,4.2,z],.065,m.metal,.045);
   box(site,m.metal,x,.36,z,.24,.41,.24,.04);
   box(site,m.metal,x,4.17,z+against*.48,.09,.095,1.02,.03);
   box(site,lightMat,x,4.10,z+against*.88,.36,.09,.27,.045);
 }
 for(const x of [-34,-22,-11,4,16,29,34]){lamp(x,16.6,-1);lamp(x,-18.1,1);}
 for(const x of [-35,-20,17,34])lamp(x,-10.9,-1);
 const carColors=[0x858d92,0xd1d0c7,0x465b65,0x9c8f7d,0x424b50].map(c=>material(c,.27,{metalness:.45}));
 const tires=material(0x22282b,.97),hub=material(0xb1b9ba,.28,{metalness:.7});
 const autoGlass=material(0x39505e,.16,{metalness:.48});
 const head=material(0xe9eff0,.38,{emissive:0xe8efff,emissiveIntensity:.18}),tail=material(0x902a26,.48,{emissive:0xb63d2b,emissiveIntensity:.25});
 function car(x,z,yaw,idx){
  const g=group('parked_car_'+idx,x,.12,z);g.rotation.y=yaw;
  box(g,carColors[idx%carColors.length],0,.62,0,1.9,.73,4.4,.25);
  box(g,autoGlass,0,1.12,-.30,1.68,.67,2.15,.24);
  box(g,carColors[idx%carColors.length],0,1.45,-.28,1.48,.1,1.72,.05);
  for(const s of [-1,1]){box(g,head,s*.58,.68,2.12,.51,.18,.16,.05);box(g,tail,s*.60,.70,-2.17,.48,.16,.12,.04);box(g,m.metal,s*.92,.95,.95,.16,.14,.31,.03);
    for(const e of [-1,1]){const tire=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.27,16),tires);tire.rotation.z=Math.PI/2;tire.position.set(s*.92,.39,e*1.36);tire.castShadow=true;g.add(tire);
    const disc=new THREE.Mesh(new THREE.CylinderGeometry(.23,.23,.04,12),hub);disc.rotation.z=Math.PI/2;disc.position.set(s*1.066,.39,e*1.36);g.add(disc);}}
  }
 [[-27,15.0,Math.PI/2],[-14,15,Math.PI/2],[26,15,Math.PI/2],[10,-16.3,Math.PI/2],[-22,-16.3,Math.PI/2]].forEach((a,i)=>car(...a,i));
 return {districtTrees,lightMat,villa,car,lamp};
}
