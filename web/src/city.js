import * as THREE from 'three';

// Context geometry only. No extra simulation loads or fabricated city energy telemetry.
export function buildCity({m,box,group,rod,material,district,reflection}){
 const root=group('city_infrastructure');
 const white=material(0xe0e3df,.77),concrete=material(0xb7b4a9,.92),dark=material(0x354249,.73),stone=material(0x9d9685,.92),tan=material(0xbba084,.85);
 const brick=material(0x936c53,.91),charcoal=material(0x384044,.78),green=material(0x637541,.95);
 const asphaltLine=material(0xd9dcd0,.86),yellow=material(0xe7b763,.81),court=material(0x46776b,.90),courtRed=material(0x996750,.94);
 const glass=material(0x6c8c99,.19,{metalness:.38,envMap:reflection,envMapIntensity:1.1});
 const paneDark=material(0x405d6a,.20,{metalness:.46,envMap:reflection,envMapIntensity:.9});
 const paneLit=material(0x7a8b8a,.25,{metalness:.25,envMap:reflection,envMapIntensity:.8,emissive:0xe5ba82,emissiveIntensity:.05});
 const trees=[],plants=[];
 const infrastructureCount={residential:6,business:6,apartments:2,energyBuildings:2,serviceBuildings:3};
 let seed=3277;
 const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 // Explicit segment network joins the prior neighborhood with new outer blocks.
 const hRoad=(xa,xb,z,w=5.5)=>road(xa,xb,z,w,true);
 const vRoad=(za,zb,x,w=5.5)=>road(za,zb,x,w,false);
 function road(a,b,c,width,horizontal){
   const length=b-a,mid=(a+b)/2,dx=horizontal?length:width,dz=horizontal?width:length;
   box(root,m.asphalt,horizontal?mid:c,.15,horizontal?c:mid,dx,.16,dz);
   for(let t=a+1.8;t<b-1.5;t+=4.6)box(root,asphaltLine,horizontal?t:c,.242,horizontal?c:t,horizontal?2.2:.085,.014,horizontal?.085:2.2);
   for(const k of [-1,1]){
    box(root,concrete,horizontal?mid:c+k*(width/2+.10),.255,horizontal?c+k*(width/2+.10):mid,horizontal?length:.20,.16,horizontal?.20:length);
    box(root,m.paving,horizontal?mid:c+k*(width/2+.96),.215,horizontal?c+k*(width/2+.96):mid,horizontal?length:1.53,.16,horizontal?1.53:length);
   }
 }
 for(const z of [-14.5,12.5]){hRoad(-83,-40.5,z);hRoad(40.5,83,z);}
 for(const z of [-38.0,38.0]){
   // Larger collector streets, connected to the north–south traffic grid.
   hRoad(-84,84,z,6.3);
   for(const x of [-75,-49,-26,-4,23,50,75]){
    box(root,yellow,x,.243,z-.22,2.15,.011,.055);
    district.lamp(x,z-4.5,1);district.lamp(x,z+4.5,-1);
   }
 }
 // North-south route pieces stop at junction mouths to keep intersection surfaces flat.
 for(const x of [-79,-38,38,79]){
  for(const [a,b] of [[-66,-41.2],[-34.8,-17.25],[15.25,34.8],[41.2,66]])vRoad(a,b,x,4.9);
  if(Math.abs(x)>60)vRoad(-11.75,9.75,x,4.9);
 }
 // Flush junction asphalt fill and marked pedestrian crossings.
 for(const x of [-79,-38,38,79])for(const z of [-38,-14.5,12.5,38]){
  box(root,m.asphalt,x,.15,z,4.88,.16,z===38||z===-38?6.3:5.5);
  for(let j=0;j<8;j++)box(root,asphaltLine,x-2.18+j*.58,.24,z+1.93,.33,.012,1.05);
 }
 for(const x of [-61,-19,18,60])for(const z of [-38,38])for(let j=0;j<9;j++)box(root,asphaltLine,x,.244,z-2.65+j*.64,2.45,.014,.34);
 // Traffic islands and roadside utility details.
 for(const z of [-38,38])for(const x of [-60,-18,21,58]){
  box(root,m.concrete,x,.29,z-4.9,4.4,.25,.7,.06);box(root,green,x,.44,z-4.9,4,.09,.54);
  plants.push([x-1.4,z-4.9,.42,.4],[x+.15,z-4.9,.42,.4],[x+1.7,z-4.9,.42,.4]);
 }
 const drain=material(0x394449,.87);
 for(const z of [-38,38,-14.5,12.5])for(const x of [-70,-53,48,69]){
  box(root,drain,x,.244,z+2.55,.52,.016,.31);
  for(let j=0;j<5;j++)box(root,m.metal,x-.18+j*.09,.255,z+2.55,.014,.011,.28);
 }
 // Six individual villas west of the original district, using the detailed architectural kit.
 [[-52,-25,0,0],[-69,-25,0,1],[-52,-1,0,1],[-69,-1,0,2],[-52,25,Math.PI,2],[-69,25,Math.PI,0]].forEach(([x,z,rot,t],i)=>district.villa('outer_villa_'+i,x,z,rot,t));
 for(const z of [-30,-5,20,30])for(const x of [-61,-75,-46])trees.push([x,z,4.8+rand()*1.8]);
 // Street-facing plinth, awnings, shopfronts and detailed varied upper volumes.
 function midrise(name,x,z,w,d,floors,kind,turn=0){
  const b=group(name,x,0,z);b.rotation.y=turn;
  const facade=[white,tan,brick,concrete,charcoal,stone][kind%6];
  const baseH=3.4,story=2.64,total=baseH+floors*story;const hw=w/2,hd=d/2;
  box(b,m.paving,0,.165,0,w+4,.14,d+5.8);
  box(b,stone,0,.42,0,w+.35,.47,d+.35,.08);
  box(b,dark,0,baseH/2+.45,0,w,baseH,d,.045);
  // Lobby glazing wraps around the corner; each individual pane catches light.
  for(const s of [-1,1]){
   for(let xx=-hw+.7;xx<hw-.5;xx+=1.45){
    box(b,glass,xx,1.95,s*(hd+.028),1.30,2.37,.055);box(b,m.trim,xx-.68,1.95,s*(hd+.068),.075,2.55,.075);
   }
   for(let zz=-hd+.65;zz<hd-.5;zz+=1.51){box(b,glass,s*(hw+.028),1.95,zz,.055,2.35,1.35);box(b,m.trim,s*(hw+.07),1.95,zz-.7,.075,2.55,.06);}
  }
  box(b,white,0,baseH+.61,0,w+.38,.24,d+.38,.03);
  // Step the upper floors back in selected designs for a less repetitive skyline.
  const setback=kind===0||kind===4?1.18:.3;
  const tw=w-setback,td=d-.45,thw=tw/2,thd=td/2;
  box(b,facade,0,baseH+.7+(story*floors)/2,0,tw,story*floors,td);
  for(let f=0;f<floors;f++){
   const yy=baseH+.7+f*story+story/2;
   // Balcony slabs, thin aluminium mullions, varied office or apartment modules.
   for(const side of [-1,1]){
    for(let xx=-thw+.78;xx<thw-.55;xx+=1.6){
     const pm=rand()>.64?paneLit:paneDark;
     const sx=xx+(.02*(f%2));
     box(b,pm,sx,yy,side*(thd+.029),kind===2?1.05:1.38,1.79,.065);
     box(b,m.trim,sx-.69,yy,side*(thd+.066),.055,1.93,.075);
     if(kind===2||kind===3){box(b,white,sx,yy-.96,side*(thd+.095),1.29,.105,.23);}
    }
    for(let zz=-thd+.74;zz<thd-.55;zz+=1.6){
     box(b,rand()>.70?paneLit:glass,side*(thw+.029),yy,zz,.065,1.81,kind===4?1.42:1.16);
     box(b,m.trim,side*(thw+.064),yy,zz-.67,.075,1.91,.058);
    }
   }
   if(kind===0||kind===4){
    // Curtain-wall horizontal reveals plus side fins.
    box(b,m.metal,0,yy+story/2-.11,thd+.06,tw+.08,.11,.13);
    box(b,m.metal,0,yy+story/2-.11,-thd-.06,tw+.08,.11,.13);
   }else if(kind!==1){
    const slabY=yy-1.02;
    box(b,white,0,slabY,thd+.45,tw+.25,.16,1.08);
    box(b,glass,0,slabY+.52,thd+.96,tw+.18,.72,.045);
    for(let xx=-thw+.25;xx<thw;xx+=2.6)box(b,m.trim,xx,slabY+.5,thd+.98,.045,.83,.045);
   }
  }
  const roofY=total+.75;
  box(b,white,0,roofY,0,tw+.48,.29,td+.47,.04);
  box(b,m.roof,0,roofY+.17,0,tw+.19,.11,td+.19);
  for(const s of [-1,1]){box(b,facade,s*(thw+.10),roofY+.49,0,.19,.72,td+.27);box(b,facade,0,roofY+.49,s*(thd+.12),tw+.3,.72,.19);}
  // Mechanical penthouse, ventilation fins, rooftop seating and planting.
  box(b,concrete,-tw*.24,roofY+.78,-td*.24,2.65,1.24,2.2,.07);
  for(let j=0;j<7;j++)box(b,m.metal,-tw*.24-1.12+j*.35,roofY+1.43,-td*.24,.07,.05,1.82);
  if(kind===0||kind===4){box(b,glass,tw*.24,roofY+1.2,-.6,3.4,2.04,4.2);box(b,white,tw*.24,roofY+2.3,-.6,3.7,.24,4.52,.035);}
  else {box(b,green,tw*.20,roofY+.30,td*.18,3.65,.17,3.55,.04);box(b,m.wood,tw*.2,roofY+.75,td*.18,3.6,.11,.34);}
  // Canopy, entry column group, store signs, benches, and planter boxes.
  box(b,white,0,3.38,hd+.94,w*.62,.19,2.0,.04);
  for(const xx of [-w*.31,w*.31])box(b,m.trim,xx,1.98,hd+1.59,.1,2.78,.1);
  for(const xx of [-w*.36,w*.36]){box(b,m.stone,xx,.46,hd+1.9,2.6,.54,.70,.04);box(b,green,xx,.76,hd+1.9,2.42,.10,.57);}
  if(kind===1||kind===3){
    box(b,m.wood,0,3.05,hd+.11,w*.56,.37,.14);
    for(let j=0;j<5;j++)box(b,m.metal,-w*.3+j*w*.15,3.22,hd+.68,.06,.06,1.36);
  }
  return {height:roofY+2.4};
 }
 // North skyline: six different heights and facade schemes, connected by a landscaped collector.
 const north=[
 [-65,-53,15.0,14.0,3,1],[-40,-53,18.0,14.6,5,0],[-15,-53,16.3,13.6,4,2],
 [10,-53,19.0,15.2,7,4],[37,-53,16.4,13.8,5,3],[63,-53,16.8,13.5,3,5]
 ];
 north.forEach(([x,z,w,d,n,k],i)=>midrise('business_'+i,x,z,w,d,n,k));
 for(const x of [-74,-52,-28,-4,23,49,74]){trees.push([x,-44.0,4.7+rand()*1.0],[x,-64.8,5.4+rand()*1.4]);}
 // East residential mid-rise cluster and ground-floor shops.
 midrise('east_apartment_0',58,-1,18.0,15.0,3,2,0);
 midrise('east_apartment_1',64,24,17.2,13.7,4,3,Math.PI);
 for(const [x,z] of [[47,-8],[72,-8],[47,5],[73,7],[48,29],[75,29],[49,18]])trees.push([x,z,4.8+rand()*1.5]);
 // Context energy campus: fenced modern control/maintenance buildings, solar canopy, battery containers.
 const energy=group('energy_campus',60,0,-26);
 box(energy,m.paving,0,.18,0,33.5,.16,15.9,.06);
 function service(parent,x,z,w,d,h,kind=0){
  box(parent,kind?tan:white,x,h/2+.33,z,w,h,d);
  box(parent,charcoal,x,h+.37,z,w+.35,.22,d+.33,.045);
  for(const side of [-1,1])for(let i=-w/2+.82;i<w/2-.5;i+=1.75)box(parent,glass,x+i,h*.57+.32,z+side*(d/2+.035),1.45,h*.55,.06);
  for(let zz=-d/2+.7;zz<d/2-.4;zz+=1.52)box(parent,paneDark,x+w/2+.03,h*.56+.32,z+zz,.06,h*.53,1.30);
  box(parent,m.metal,x,h*.37+.32,z+d/2+.08,w*.38,h*.67,.13);
  box(parent,m.concrete,x,h+.55,z-1.2,2,.24,1.33);
 }
 service(energy,-10.4,-.7,8.7,8.2,4.4,0);
 service(energy,-1.5,-4.6,7.2,4.8,3.0,1);
 // Fixed-mount illustrative PV field, 24 modules in two rows. No invented production values.
 const rack=group('context_solar_rack',67,0,-26);
 for(let row=0;row<2;row++){
  const r=new THREE.Group();rack.add(r);r.position.set(0,1.82,(-1+row*2.7));r.rotation.x=.20;
  for(let col=0;col<8;col++){let xx=-5.25+col*1.5;box(r,m.metal,xx,0,0,1.47,.07,2.55);box(r,m.solar,xx,.052,0,1.39,.028,2.46);}
  for(const xx of [-5.8,0,5.8])rod(rack,[xx,.22,(-1+row*2.7)],[xx,1.62,(-1+row*2.7)],.055,m.metal,.05);
 }
 for(let i=0;i<3;i++){const x=-5.0+i*2.4,z=4.3;box(energy,m.white,x,1.14,z,1.95,1.91,3.0,.075);box(energy,m.dark,x,1.1,z+1.51,1.64,1.65,.065);for(let j=0;j<6;j++)box(energy,m.metal,x-.7+j*.28,1.48,z+1.56,.075,.6,.055);}
 // Fence rails, screening plants, security gate and paved parking bay.
 for(const z of [-8,7.9]){for(let x=-16.5;x<17;x+=1.10)box(energy,m.fence,x,.88,z,.055,1.48,.055);box(energy,m.fence,0,1.42,z,33.1,.05,.05);box(energy,m.fence,0,.38,z,33.1,.05,.05);}
 for(const x of [-16.5,16.5]){for(let z=-8;z<8;z+=1.1)box(energy,m.fence,x,.86,z,.055,1.48,.055);box(energy,m.fence,x,1.42,0,.05,.05,16.1);box(energy,m.fence,x,.38,0,.05,.05,16.1);}
 for(const x of [44,78])trees.push([x,-34.0,4.6],[x,-18.6,4.6]);
 // South civic/retail district. Three low-to-mid-rise buildings, not simulated.
 midrise('south_market',-63,53,20,14.8,2,1,Math.PI);
 midrise('south_library',-39,53,16.5,14.2,2,5,Math.PI);
 const sportHall=group('sports_hall',64,0,54);
 box(sportHall,m.paving,0,.17,0,28,.14,20);
 service(sportHall,0,3.7,17,9.0,4.2,0);
 for(const x of [-4.7,4.7]){box(sportHall,m.wood,x,2.5,-.95,4.0,3.0,.18);for(let j=0;j<9;j++)box(sportHall,m.trim,x-1.75+j*.42,2.5,-1.08,.065,3.05,.09);}
 // Public sports court in front of the hall, explicitly decorative.
 box(sportHall,m.concrete,0,.24,-6.0,17.9,.14,7.1);
 box(sportHall,court,0,.33,-6.0,17.2,.04,6.5);
 for(const z of [-9.2,-2.8])box(sportHall,asphaltLine,0,.358,z,17.2,.012,.07);
 for(const x of [-8.55,8.55,0])box(sportHall,asphaltLine,x,.358,-6.0,.07,.012,6.4);
 for(const x of [-6,6]){box(sportHall,m.metal,x,1.65,-6.0,.10,2.8,.10);box(sportHall,white,x,3.04,-6.0,.08,.64,1.08);}
 // Central park: elliptical reflecting pond, landscaped lawn, meandering footpaths and pavilion.
 const park=group('city_park',4,0,54);
 box(park,m.paving,0,.17,0,51.7,.16,22.4,.06);
 box(park,m.grass,0,.25,0,49.9,.08,20.5,.045);
 // Orthogonal promenade with planted islands/benches.
 box(park,m.paving,0,.32,0,50.0,.05,2.1);
 box(park,m.paving,-9,.32,0,2.2,.05,20.4);box(park,m.paving,13,.32,0,2.2,.05,20.4);
 const pondWater=new THREE.MeshPhysicalMaterial({color:0x368d99,roughness:.20,metalness:.12,clearcoat:1,clearcoatRoughness:.09,envMap:reflection,envMapIntensity:1.25});
 function ellipse(mat,rx,rz,y,h){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(1,1,h,48),mat);mesh.scale.set(rx,1,rz);mesh.position.set(2,y,-5.8);mesh.castShadow=false;mesh.receiveShadow=true;park.add(mesh);}
 ellipse(m.stone,9.0,3.65,.52,.38);ellipse(pondWater,8.68,3.35,.716,.025);
 const fountain=material(0x9dccd2,.22,{metalness:.22,envMap:reflection});
 for(let i=0;i<9;i++){const a=i*Math.PI*2/9;rod(park,[2+Math.cos(a)*1.25,.75,-5.8+Math.sin(a)*.62],[2+Math.cos(a)*.55,1.55,-5.8+Math.sin(a)*.3],.025,fountain,.018);}
 // Gazebo and lawn, planter walls, subtle planting details.
 box(park,m.wood,2,.34,6.1,7.5,.17,4.9,.04);
 for(const x of [-1.4,5.4])for(const z of [4.0,8.2])box(park,m.metal,x,1.78,z,.11,2.80,.11);
 for(let j=0;j<12;j++)box(park,m.wood,-1.55+j*.64,3.19,6.1,.14,.15,5.0);
 for(const [x,z] of [[-20,-4],[-14,5],[17,-3],[20,6],[-3,2],[10,2]]){
  box(park,m.concrete,x,.45,z,3.4,.4,1.25,.06);box(park,green,x,.69,z,3.15,.11,1.05);
  plants.push([4+x-1,z+54,.55,.55],[4+x,z+54,.55,.55],[4+x+1,z+54,.55,.55]);
 }
 for(const [x,z] of [[-18,2],[-14,-1],[20,2],[11,1],[-6,4],[15,4],[-20,-8]]){
  box(park,m.trim,x,.53,z,1.85,.46,.45);box(park,m.wood,x,.83,z,1.94,.12,.48);box(park,m.wood,x,1.10,z+.24,1.94,.38,.10);
 }
 for(const [x,z] of [[-18,46],[-19,61],[-10,59],[-12,45],[15,46],[21,62],[26,50],[25,58],[3,64],[-4,64],[33,47],[-30,44],[-77,45],[-53,62],[-36,63],[76,63],[50,45]])trees.push([x,z,4.8+rand()*2.0]);
 // Street furniture / parked cars in the outer districts, set apart from flow simulation.
 [[-70,14.6,Math.PI/2],[-50,14.6,Math.PI/2],[-71,-12.65,Math.PI/2],[-58,-12.65,Math.PI/2],
  [44,-40.2,Math.PI/2],[19,-40.2,Math.PI/2],[-30,-40.2,Math.PI/2],[-57,-35.6,Math.PI/2],
  [47,35.6,Math.PI/2],[70,35.6,Math.PI/2],[-56,35.6,Math.PI/2],[-35,40.2,Math.PI/2],
  [52,10.2,Math.PI/2],[68,10.2,Math.PI/2],[58,-16.6,Math.PI/2]].forEach(([x,z,rot],i)=>district.car(x,z,rot,50+i));
 // Trees in ordinary urban verges and low planters.
 for(const [x,z] of [[-70,34],[-55,34],[-47,-33],[48,-34],[62,33],[72,34],[-74,8],[72,-12],[-48,-9]])trees.push([x,z,4.7+rand()*1.1]);
 return {trees,plants,paneLit,glass,paneDark,infrastructureCount};
}
