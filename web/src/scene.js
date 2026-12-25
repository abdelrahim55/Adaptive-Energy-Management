import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {buildDistrict} from './district.js';
import {buildCity} from './city.js';
import {buildMetro} from './metro.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const rnd = (()=>{let n=1327;return()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;}})();
function tex(draw, size=512, repeat=[1,1]) {
 const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');draw(x,size);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...repeat);t.anisotropy=8;return t;
}
function noise(ctx,s,base,amplitude=18){const img=ctx.createImageData(s,s);for(let i=0;i<img.data.length;i+=4){const r=(rnd()-.5)*amplitude;img.data[i]=base[0]+r;img.data[i+1]=base[1]+r;img.data[i+2]=base[2]+r;img.data[i+3]=255;}ctx.putImageData(img,0,0);}
const material=(color,roughness=.8,extra={})=>new THREE.MeshStandardMaterial({color,roughness,...extra});
function mats(){
 const wood=tex((c,s)=>{noise(c,s,[133,96,66],22);for(let i=0;i<32;i++){let x=i*s/32;c.fillStyle=i%3===0?'#634730':'#8c6948';c.fillRect(x,0,1.5,s);c.fillStyle='rgba(200,163,114,.22)';c.fillRect(x+3,0,2,s);for(let j=0;j<13;j++){c.strokeStyle='rgba(70,42,24,.10)';c.beginPath();c.moveTo(x+rnd()*12,0);c.lineTo(x+rnd()*12,s);c.stroke();}}},512,[1,1]);
 const roof=tex((c,s)=>{noise(c,s,[55,59,62],20);for(let r=0;r<24;r++){let y=r*s/24;for(let k=-1;k<16;k++){let x=k*s/15+(r%2)*s/30;let v=39+Math.floor(rnd()*23);c.fillStyle='rgb('+v+','+(v+4)+','+(v+7)+')';c.fillRect(x+1,y+1,s/15-2,s/24-2);c.fillStyle='#20252a';c.fillRect(x,y+s/24-3,s/15,3);c.fillStyle='rgba(204,209,210,.12)';c.fillRect(x+1,y+2,s/15-2,1);}}},512,[2,1]);
 const stone=tex((c,s)=>{noise(c,s,[83,86,80],13);for(let r=0;r<14;r++){let y=r*s/14;let x=-30-r%2*20;while(x<s){let w=25+rnd()*82;let v=95+Math.floor(rnd()*65);c.fillStyle='rgb('+(v+6)+','+v+','+(v-10)+')';c.fillRect(x+2,y+2,w-3,s/14-4);for(let k=0;k<30;k++){c.fillStyle='rgba(255,255,255,.07)';c.fillRect(x+rnd()*w,y+rnd()*33,3,2);}x+=w;}}},512,[3,1]);
 const plaster=tex((c,s)=>noise(c,s,[202,194,177],20),256,[3,3]);
 const grass=tex((c,s)=>{noise(c,s,[76,92,47],50);for(let i=0;i<11000;i++){c.strokeStyle=['#506f39','#344923','#7f8d3e','#8ca059'][Math.floor(rnd()*4)];let x=rnd()*s,y=rnd()*s;c.beginPath();c.moveTo(x,y);c.lineTo(x+(rnd()-.5)*5,y-rnd()*8-1);c.stroke();}},512,[8,7]);
 const asphalt=tex((c,s)=>{noise(c,s,[64,65,65],35);for(let i=0;i<1600;i++){c.fillStyle='rgba(178,180,178,.18)';c.fillRect(rnd()*s,rnd()*s,rnd()*2+1,1);}},512,[10,2]);
 const paving=tex((c,s)=>{noise(c,s,[142,138,126],24);c.strokeStyle='#77786f';c.lineWidth=3;for(let y=0;y<s;y+=64){c.beginPath();c.moveTo(0,y);c.lineTo(s,y);c.stroke();for(let x=-64;x<s;x+=128)c.strokeRect(x+(y%128),y,128,64);}},512,[4,1]);
 const solar=tex((c,s)=>{c.fillStyle='#101d32';c.fillRect(0,0,s,s);for(let y=0;y<10;y++)for(let x=0;x<6;x++){let a=x*s/6,b=y*s/10,w=s/6-4,h=s/10-4,g=c.createLinearGradient(a,b,a+w,b+h);g.addColorStop(0,'#223c66');g.addColorStop(.45,'#365687');g.addColorStop(1,'#132642');c.fillStyle=g;c.fillRect(a+2,b+2,w,h);c.strokeStyle='rgba(187,209,235,.45)';c.lineWidth=.6;for(let j=1;j<5;j++){c.beginPath();c.moveTo(a+j*w/5,b+3);c.lineTo(a+j*w/5,b+h);c.stroke();}}},512);
 return {wood:material(0xffffff,.83,{map:wood}),roof:material(0xffffff,.72,{map:roof}),stone:material(0xffffff,.92,{map:stone}),plaster:material(0xffffff,.88,{map:plaster}),grass:material(0xffffff,.96,{map:grass}),asphalt:material(0xffffff,.9,{map:asphalt}),paving:material(0xffffff,.9,{map:paving}),solar:material(0xffffff,.25,{map:solar,metalness:.5}),metal:material(0x35414a,.43,{metalness:.65}),dark:material(0x272e31,.65),cream:material(0xc8c5b7,.72),concrete:material(0xaaa89c,.95),glass:material(0x5e8793,.16,{metalness:.35,transparent:true,opacity:.32,depthWrite:false}),inside:material(0x8d6d45,.68,{emissive:0xf6b76b,emissiveIntensity:.35}),trim:material(0x303637,.54,{metalness:.35}),soil:material(0x504238,1),white:material(0xd5dcd9,.46),bark:material(0x5d4734,.99),black:material(0x1d2529,.7),fence:material(0x6e7676,.8,{metalness:.5})};
}
export function createScene(host,onSelect,onError){
 let renderer;
 try{renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});}catch(e){onError('WebGL is unavailable on this browser.');return null;}
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;host.appendChild(renderer.domElement);renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();onError('Graphics context lost. Refresh the page to retry.');});
 const scene=new THREE.Scene();scene.background=new THREE.Color('#536878');scene.fog=new THREE.FogExp2('#536878',.00055);
 const camera=new THREE.PerspectiveCamera(42,1,.1,1750);camera.position.set(395,410,450);
 const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,3,0);controls.enableDamping=true;controls.minDistance=9;controls.maxDistance=1100;controls.maxPolarAngle=Math.PI*.49;controls.update();
 const m=mats(); const objects={},selectables=[];const baseBox=new THREE.BoxGeometry(1,1,1);
 // Physical surface variation and an environment reflection texture generated locally.
 const reflectCanvas=document.createElement('canvas');reflectCanvas.width=1024;reflectCanvas.height=512;
 const rx=reflectCanvas.getContext('2d'),rgrad=rx.createLinearGradient(0,0,0,512);
 rgrad.addColorStop(0,'#6d9db6');rgrad.addColorStop(.41,'#d4e5ef');rgrad.addColorStop(.50,'#f1dbc0');rgrad.addColorStop(.55,'#a5a596');rgrad.addColorStop(1,'#293236');rx.fillStyle=rgrad;rx.fillRect(0,0,1024,512);
 for(let i=0;i<35;i++){const cx=rnd()*1024,cy=55+rnd()*155,rad=24+rnd()*95;const g=rx.createRadialGradient(cx,cy,0,cx,cy,rad);g.addColorStop(0,'rgba(241,247,250,.35)');g.addColorStop(1,'rgba(240,245,250,0)');rx.fillStyle=g;rx.fillRect(cx-rad,cy-rad,rad*2,rad*2);}
 const reflection=new THREE.CanvasTexture(reflectCanvas);reflection.mapping=THREE.EquirectangularReflectionMapping;reflection.colorSpace=THREE.SRGBColorSpace;
 m.glass.color.set(0x93afbd);m.glass.opacity=.53;m.glass.roughness=.14;m.glass.metalness=.30;m.glass.envMap=reflection;m.glass.envMapIntensity=.9;
 m.solar.envMap=reflection;m.solar.envMapIntensity=.55;m.metal.envMap=reflection;m.metal.envMapIntensity=.3;
 for(const [k,depth] of [['wood',.035],['stone',.07],['plaster',.022],['asphalt',.022],['paving',.035],['grass',.024]]){m[k].bumpMap=m[k].map;m[k].bumpScale=depth;}
 const hemi=new THREE.HemisphereLight(0xb8d8f2,0x9b785b,2.3);scene.add(hemi);
 const sun=new THREE.DirectionalLight(0xffd49a,3.2);sun.position.set(-108,147,78);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);Object.assign(sun.shadow.camera,{left:-126,right:126,top:126,bottom:-126,near:.5,far:410});sun.shadow.bias=-.0005;sun.shadow.normalBias=.035;scene.add(sun);scene.add(sun.target);
 const fill=new THREE.DirectionalLight(0xabcfff,.5);fill.position.set(20,12,-15);scene.add(fill);
 function box(parent,mat,x,y,z,w,h,d,round=0){const o=new THREE.Mesh(round?new RoundedBoxGeometry(w,h,d,3,round):baseBox,mat);if(!round)o.scale.set(w,h,d);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
 function group(id,x=0,y=0,z=0){const g=new THREE.Group();g.name=id;g.position.set(x,y,z);scene.add(g);objects[id]=g;return g;}
 function tube(parent,points,r,mat){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const o=new THREE.Mesh(new THREE.TubeGeometry(curve,32,r,7,false),mat);parent.add(o);o.castShadow=true;return o;}
 function rod(parent,a,b,r,mat,r2=r){const v=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(v);const o=new THREE.Mesh(new THREE.CylinderGeometry(r2,r,delta.length(),7),mat);o.position.copy(v.add(end).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());parent.add(o);o.castShadow=true;return o;}
 function selectable(g,id){g.traverse(o=>{if(o.isMesh){o.userData.node=id;selectables.push(o);}});}
 const land=group('terrain');box(land,m.soil,0,-.42,0,500,.8,420,.15);const groundGrass=m.grass.clone();groundGrass.map=m.grass.map.clone();groundGrass.map.repeat.set(99,84);groundGrass.bumpMap=groundGrass.map;box(land,groundGrass,0,.02,0,500,.16,420,.08);
 const surrounding=new THREE.Mesh(new THREE.PlaneGeometry(2800,2800),material(0x384e37));surrounding.rotation.x=-Math.PI/2;surrounding.position.y=-.88;scene.add(surrounding);surrounding.receiveShadow=true;
 box(land,m.asphalt,0,.15,12.5,43,.16,5.5);box(land,m.paving,0,.22,8.9,43,.2,1.55);
 box(land,m.concrete,0,.28,9.75,43,.18,.18);box(land,m.concrete,0,.25,15.3,43,.12,.18);
 for(let x=-20;x<21;x+=4.2)box(land,m.cream,x,.24,12.5,2.4,.012,.09);
 box(land,m.paving,-1,.17,6.8,3.0,.15,4.1);box(land,m.paving,1,.2,-.5,17,.18,12.2);
 // Monitored residence: contemporary two-storey villa, cantilevered upper volume.
 const house=group('home',-4,0,-2);
 const renderWhite=material(0xe0dfd7,.72),darkFacade=material(0x3b474a,.64);
 const pitch=.13;
 box(house,m.stone,0,.43,0,12.8,.68,8.9);
 box(house,renderWhite,0,1.85,0,12.15,2.94,8.25);
 box(house,m.wood,-.8,4.65,-.25,9.96,2.60,7.72);
 box(house,darkFacade,4.35,4.65,-.25,2.0,2.60,7.74);
 box(house,renderWhite,-.2,3.22,-.04,12.75,.28,8.63,.04);
 box(house,renderWhite,-.20,6.04,-.02,12.98,.32,8.72,.045);
 box(house,m.concrete,-.2,6.23,-.02,12.66,.10,8.42);
 // Flat roof parapets and an offset roof pavilion with architectural railing.
 for(const z of [-4.17,4.15])box(house,renderWhite,-.2,6.47,z,12.8,.47,.17);
 for(const x of [-6.53,6.12])box(house,renderWhite,x,6.47,-.02,.18,.47,8.41);
 box(house,m.dark,-3.9,6.40,-1.65,3.75,.16,3.10);
 box(house,m.wood,-3.9,6.52,-1.65,3.48,.10,2.84);
 for(let j=0;j<7;j++){box(house,m.metal,-5.41+j*.51,6.91,-2.98,.06,.74,.07);box(house,m.metal,-5.41+j*.51,6.91,-.34,.06,.74,.07);}
 box(house,m.trim,-3.9,7.27,-2.98,3.68,.07,.07);box(house,m.trim,-3.9,7.27,-.34,3.68,.07,.07);
 box(house,m.dark,4.7,6.57,-1.9,1.3,.57,1.08,.08);
 for(let j=0;j<6;j++)box(house,m.metal,4.19+j*.2,6.87,-1.9,.08,.04,.85);
 // Entry feature wall, vertical timber fins, and wide sheltered patio.
 box(house,m.stone,5.1,1.86,4.19,1.74,2.91,.22);
 for(let j=0;j<11;j++)box(house,m.wood,2.8+j*.18,4.63,3.84,.093,2.49,.23);
 box(house,m.trim,-3.6,3.19,5.08,5.1,.17,2.10);
 for(const x of [-5.95,-1.32])box(house,m.metal,x,1.72,5.95,.13,2.96,.13);
 const curtain=material(0xc6ba9e,.96,{emissive:0x8c6d4a,emissiveIntensity:.10});
  function windowPanel(parent,x,y,z,w,h,side=0,door=false,modern=false){
  const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=side;parent.add(g);
  box(g,m.trim,0,0,0,w+.16,h+.16,.14);
  box(g,m.inside,0,0,.079,w-.08,h-.08,.025);
  box(g,m.glass,0,0,.115,w-.05,h-.05,.02);
  const n=w>3?3:2;for(let i=0;i<=n;i++)box(g,m.trim,-w/2+i*w/n,0,.145,.075,h+.11,.12);
  for(const e of [-1,1])box(g,m.trim,0,e*h/2,.145,w+.12,.11,.12);
  if(!door)box(g,m.trim,0,.1*h,.15,w,.07,.09);
  box(g,m.concrete,0,-h/2-.09,.16,w+.28,.11,.29);
  // Curtains set behind glass, alternating openings
  
  if(w>1.1)for(let i=0;i<5;i++)box(g,curtain,-w/2+.11+.045*i,0,.104,.042,h-.16,.022);
 }
 for(const [x,w] of [[-3.72,3.9],[.28,3.72],[3.55,2.03]])windowPanel(house,x,1.85,4.17,w,2.43,0,true,true);
 for(const [x,w] of [[-3.6,3.5],[-.25,2.6]])windowPanel(house,x,4.61,3.64,w,2.26,0,true,true);
 for(const z of [-2.55,.2,2.6]){windowPanel(house,5.37,4.63,z,1.40,2.1,Math.PI/2,true,true);windowPanel(house,6.12,1.77,z,1.62,2.22,Math.PI/2,true,true);}
 for(const z of [-2,1.6])windowPanel(house,-5.79,4.58,z,2.38,2.06,-Math.PI/2,true,true);
 for(const x of [-3,0,3.6])windowPanel(house,x,4.6,-4.14,1.8,2.1,Math.PI,true,true);
 // Wide balcony, glass railing, and recessed living room glazing.
 box(house,m.concrete,-1.1,3.34,4.48,8.8,.21,1.65,.025);
 box(house,renderWhite,-1.1,3.29,5.29,8.8,.19,.17);
 for(const x of [-5.48,-2.56,.52,3.22])box(house,m.trim,x,3.94,5.27,.055,.96,.055);
 box(house,m.glass,-1.1,3.94,5.27,8.78,.88,.045);box(house,m.trim,-1.1,4.41,5.27,8.80,.07,.07);
 box(house,m.concrete,-2.8,.31,5.17,6.7,.26,2.28);
 box(house,m.wood,2.0,.22,5.2,4.5,.16,2.12);
 // Ground-level linear planters and warm concealed fixture details.
 for(const x of [-5.4,4.75]){box(house,m.stone,x,.47,6.0,1.18,.56,.65);box(house,m.soil,x,.76,6.0,1.05,.1,.55);}
 const strip=material(0xffd2a0,.55,{emissive:0xffbf7f,emissiveIntensity:1.4});
 box(house,strip,-3.5,3.08,4.98,4.5,.035,.05);
  // garden furniture
 const table=box(house,m.wood,2.3,.95,5.55,1.55,.12,.75,.04);
 for(const x of [1.67,2.93])for(const z of [5.28,5.82])box(house,m.metal,x,.61,z,.055,.63,.055);
 for(const x of [1.2,3.4]){box(house,m.cream,x,.6,5.55,.55,.09,.62,.03);box(house,m.cream,x,.97,5.88,.55,.58,.1,.03);}
 selectable(house,'home');
 // solar panels mounted at actual roof plane, 2x6
 const pv=group('solar',-4,0,-2),pvTilt=new THREE.Group();pv.add(pvTilt);pvTilt.position.set(.15,6.94,1.25);pvTilt.rotation.x=pitch;
 for(let row=0;row<2;row++)for(let col=0;col<6;col++){
  let x=(col-2.5)*1.28,z=(row-.5)*1.88;
  box(pvTilt,m.metal,x,0,z,1.25,.07,1.83,.025);box(pvTilt,m.solar,x,.048,z,1.17,.024,1.75,.012);
 }
 selectable(pv,'solar');
 // Residential battery and inverter on an accessible wall-side pad
 const storage=group('battery',3.25,0,1.6);
 box(storage,m.concrete,0,.23,0,2.1,.22,1.15,.05);
 box(storage,m.white,-.2,1.2,0,1.0,1.73,.43,.075);box(storage,m.dark,-.2,1.25,.231,.74,1.4,.035,.04);
 const battDisplay=box(storage,material(0x274e4c,.4,{emissive:0x34e3ba,emissiveIntensity:1}),-.2,1.45,.262,.5,.12,.025,.015);
 box(storage,m.white,.68,1.43,0,.5,.82,.39,.05);
 for(let j=0;j<6;j++)box(storage,m.dark,.68,1.15+j*.07,.21,.34,.022,.022);
 tube(storage,[[.68,1,.02],[.68,.55,.25],[0,.55,.26],[-.2,.45,.25]],.04,m.metal);
 selectable(storage,'battery');
 // Local grid connection, fenced transformer, insulators, overhead pole
 const grid=group('grid',12.5,0,-1.5);
 box(grid,m.concrete,0,.22,0,5.4,.22,4.4,.06);
 box(grid,m.metal,0,1.14,0,2.4,1.68,1.9,.07);
 for(let a=0;a<17;a++){let x=-1.12+a*.14;box(grid,m.dark,x,1.1,1.08,.055,1.38,.23);box(grid,m.dark,x,1.1,-1.08,.055,1.38,.23);}
 box(grid,m.cream,0,2,0,2.5,.17,2.05,.05);
 for(const x of [-.78,0,.78]){rod(grid,[x,2.08,0],[x,2.92,0],.08,m.dark);for(let i=0;i<6;i++){let s=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.065,12),m.cream);s.position.set(x,2.14+i*.115,0);grid.add(s);}}
 box(grid,m.cream,1.68,1.15,.2,.75,1.5,.68,.05);
 for(const x of [-2.55,2.55])for(let z=-2;z<2.1;z+=.67)box(grid,m.fence,x,.93,z,.045,1.48,.045);
 for(const z of [-2,2])for(let x=-2.55;x<2.56;x+=.67)box(grid,m.fence,x,.93,z,.045,1.48,.045);
 for(const z of [-2,2])for(const y of [.25,.92,1.63])box(grid,m.fence,0,y,z,5.12,.034,.034);
 for(const x of [-2.55,2.55])for(const y of [.25,.92,1.63])box(grid,m.fence,x,y,0,.034,.034,4);
 for(const z of [-2,2])for(let x=-2.5;x<2.5;x+=.16)box(grid,m.fence,x,.94,z,.012,1.38,.012);
 for(const x of [-2.55,2.55])for(let z=-2;z<2;z+=.16)box(grid,m.fence,x,.94,z,.012,1.38,.012);
 for(const [x,z] of [[4,-1.8],[6,-7]]){rod(grid,[x,0,z],[x,8.4,z],.17,m.bark,.12);box(grid,m.dark,x,7.9,z,2.6,.13,.13);for(const off of [-1,0,1])rod(grid,[x+off,7.9,z],[x+off,8.22,z],.06,m.cream);}
 for(let k=-1;k<=1;k++)tube(grid,[[4+k,8.25,-1.8],[5+k,7.5,-4.3],[6+k,8.25,-7],[8+k,7.5,-13]],.022,m.black);
 for(let k=-1;k<=1;k++)tube(grid,[[4+k,8.23,-1.8],[2+k,5.3,-.5],[k*.78,2.92,0]],.035,m.black);
 selectable(grid,'grid');
 const porchLight=new THREE.PointLight(0xffca88,12,6,2);porchLight.position.set(-7.2,2.72,3.8);scene.add(porchLight);
 const equipmentLight=new THREE.PointLight(0xbae1e4,4,4,2);equipmentLight.position.set(3.6,2.1,2.2);scene.add(equipmentLight);
  const district=buildDistrict({m,box,group,rod,windowPanel,material});
 const city=buildCity({m,box,group,rod,material,district,reflection});
 const metro=buildMetro({scene,m,reflection,material});
 console.info('City context counts',JSON.stringify(metro.counts));
  // Landscape vegetation: many stylized but irregular individual leaves, not primitive spheres.
 const vegetation=group('vegetation'); const leafGeo=new THREE.PlaneGeometry(.16,.36,1,2);
 const lp=leafGeo.attributes.position;for(let i=0;i<lp.count;i++){const y=lp.getY(i);if(Math.abs(y)>.15)lp.setX(i,lp.getX(i)*.32);lp.setZ(i,(1-Math.abs(y)/.18)*.036);}leafGeo.computeVertexNormals();
 const leafMat=material(0xffffff,1,{side:THREE.DoubleSide});const leafList=[];const grassList=[];
 function leafCloud(cx,cy,cz,rx,ry,rz,n,base,scale=1){for(let i=0;i<n;i++){let a=rnd()*6.283,h=rnd()*2-1,rr=Math.cbrt(rnd()),s=Math.sqrt(1-h*h);let px=cx+Math.cos(a)*s*rr*rx,py=cy+h*rr*ry,pz=cz+Math.sin(a)*s*rr*rz;leafList.push([px,py,pz,rnd()*6.28,rnd()*6.28,rnd()*6.28,.55*scale+rnd()*1.2*scale,base]);}}
 function tree(x,z,height,base=0x556e32){const outer=Math.abs(x)>41||Math.abs(z)>34,detail=outer?.40:1,leafScale=outer?1.40:1;const h=height,trunk=[x,.13,z],leanX=(rnd()-.5)*.55,leanZ=(rnd()-.5)*.55;
   const mid=[x+leanX*.64,h*.58,z+leanZ*.64],tip=[x+leanX,h*.98,z+leanZ];
   rod(vegetation,trunk,[x+leanX*.28,h*.34,z+leanZ*.28],.20*h/6,m.bark,.13*h/6);
   rod(vegetation,[x+leanX*.28,h*.34,z+leanZ*.28],mid,.13*h/6,m.bark,.078*h/6);rod(vegetation,mid,tip,.082*h/6,m.bark,.017);
   const count=outer?7:9,phase=rnd()*Math.PI*2;for(let i=0;i<count;i++){let a=phase+i*2.399,y=h*(.39+i*.048),r=h*(.15+rnd()*.14),end=[x+Math.cos(a)*r+leanX*.7,y+h*(.14+rnd()*.08),z+Math.sin(a)*r+leanZ*.7];
    const basePt=[x+leanX*.5,y,z+leanZ*.5],branchMid=[(basePt[0]+end[0])*.5,y+h*.08,(basePt[2]+end[2])*.5];rod(vegetation,basePt,branchMid,h*.016,m.bark,h*.011);rod(vegetation,branchMid,end,h*.011,m.bark,h*.0035);
    for(let q=0;q<2;q++){let b=a+(q?1:-1)*(.4+rnd()*.5),l=[end[0]+Math.cos(b)*h*.06,end[1]+h*.08,end[2]+Math.sin(b)*h*.06];rod(vegetation,branchMid,l,h*.006,m.bark,.008);leafCloud(...l,h*.108,h*.095,h*.113,Math.ceil(135*detail),base,leafScale);}
    leafCloud(...end,h*.12,h*.12,h*.14,Math.ceil(220*detail),base,leafScale);
   }leafCloud(tip[0],h*.88,tip[2],h*.16,h*.17,h*.15,Math.ceil(950*detail),base,leafScale);}
 for(const [x,z,h] of [[-15,-6,6.8],[-15,4,5.6],[-12,-10,6.1],[-2,-10,6.4],[7,-10,5.9],[15,-10,6.3],[19,-5,6.2],[-18,-10,6.2],[18,6,4.5],[-17,7,4.9], ...district.districtTrees,...city.trees,[-34,-29,5.6],[-14,-31,5.4],[5,-31,5.1],[30,-29,6.4],[-35,22,4.7],[-15,24,4.5],[-12,29,6.0],[37,3,5.0],[-37,5,5.3]])tree(x,z,h,rnd()>.6?0x6b833b:0x476b35);
  for(let i=0;i<15;i++){let x=-19+i*2.6;leafCloud(x,.7,7.7,1.4,.65,.45,340,0x365428);}
 for(let i=0;i<15;i++){let x=-15+rnd()*25,z=-7+rnd()*13;if(x>-11&&x<3&&z>-7&&z<5)continue;leafCloud(x,.48,z,.65,.55,.6,440,0x738b40);}
 for(const [x,z,w] of [[-27,7.1,12.0],[28,7.1,12.0],[-26,-19.2,11.5],[-6,-19.2,11.5],[18,-19.2,11.5],[-27,18.7,10.5]])for(let j=0;j<Math.ceil(w/.7);j++)leafCloud(x-w/2+j*.7,.54,z,.49,.56,.40,125,0x486a35);
 for(const [x,z] of [[-28,5],[28,4],[-25,-20],[-6,-19],[18,-20],[-27,20],[14,21],[30,26]])for(let j=0;j<3;j++)leafCloud(x-1.0+j*.9,.48,z,.5,.46,.42,230,0x64813d);
 for(const [x,z,w,h] of city.plants)leafCloud(x,h*.65,z,w,h,w,155,0x557335,1.1);
 for(const [x,z,w] of [[-52,-18.5,11.7],[-69,-18.5,11.7],[-52,6.7,11.7],[-69,6.7,11.7],[-52,18.8,11.7],[-69,18.8,11.7]]){
  for(let j=0;j<16;j++)leafCloud(x-w/2+j*w/15,.52,z,.46,.46,.36,90,0x4c7037,1.25);
 }
 const o=new THREE.Object3D(),color=new THREE.Color(),leafBins=new Map();
 // Local foliage batches cull whole neighborhoods when the user zooms to one site.
 for(const a of leafList){let key=Math.floor(a[0]/24)+'|'+Math.floor(a[2]/24);if(!leafBins.has(key))leafBins.set(key,[]);leafBins.get(key).push(a);}
 for(const list of leafBins.values()){const leaves=new THREE.InstancedMesh(leafGeo,leafMat,list.length);
 list.forEach((a,i)=>{o.position.set(...a.slice(0,3));o.rotation.set(...a.slice(3,6));o.scale.setScalar(a[6]);o.updateMatrix();leaves.setMatrixAt(i,o.matrix);color.setHex(a[7]).multiplyScalar(.69+rnd()*.67);leaves.setColorAt(i,color);});leaves.castShadow=true;leaves.receiveShadow=true;leaves.computeBoundingSphere();vegetation.add(leaves);}

 const blade=new THREE.BufferGeometry();blade.setAttribute('position',new THREE.Float32BufferAttribute([-.025,0,0,.025,0,0,.012,.3,.055],3));blade.computeVertexNormals();const grassMat=material(0xffffff,1,{side:THREE.DoubleSide});for(let j=0;j<18000;j++){let x=(rnd()-.5)*41,z=(rnd()-.5)*20;if(x>-12&&x<4&&z>-8&&z<6||x>9&&x<16&&z>-4&&z<1||z>5&&x>-7&&x<1)continue;grassList.push([x,.12,z]);}
 const grasses=new THREE.InstancedMesh(blade,grassMat,grassList.length);grassList.forEach((p,i)=>{o.position.set(...p);o.rotation.set(0,rnd()*6.28,0);o.scale.set(.5+rnd(),.3+rnd(),.5+rnd());o.updateMatrix();grasses.setMatrixAt(i,o.matrix);grasses.setColorAt(i,color.setHSL(.22+rnd()*.07,.32+rnd()*.28,.16+rnd()*.21));});grasses.receiveShadow=true;vegetation.add(grasses);
 // path lights
 const lightMat=material(0xffc783,.55,{emissive:0xffba57,emissiveIntensity:1.5});
 for(let x=-15;x<15;x+=5.75){box(land,m.dark,x,.46,8,.13,.7,.15);box(land,lightMat,x,.82,8,.16,.20,.17,.02);}
 // physically meaningful separate lines. Dim conduits stay visible; only active flows pulse.
 const routes=group('flow');
 const P={pv:[-4,7.4,1.8],home:[-.9,.38,3.15],bat:[3.05,.55,1.75],grid:[12.5,.46,.8]};
 function path(a,b,way){return [P[a],...way,P[b]];}
 const specs=[
  ['pv_to_load_kwh','solar','#55e5f5',path('pv','home',[[-1.9,6.6,2.78],[-.85,4.5,2.8],[-.85,.4,2.8]])],
  ['pv_to_battery_kwh','solar','#55e5f5',path('pv','bat',[[-1.5,6.6,2.82],[-.45,4.5,2.9],[-.45,.38,2.85],[2.9,.38,2.85]])],
  ['pv_to_grid_kwh','solar','#55e5f5',path('pv','grid',[[-1.1,6.6,2.96],[.05,.4,3.2],[.05,.4,5.0],[10,.4,5.0],[12.5,.4,2.0]])],
  ['battery_to_load_kwh','battery','#64e4a5',path('bat','home',[[2.8,.4,2.25],[.4,.4,2.25],[.4,.4,3.15]])],
  ['battery_to_grid_kwh','battery','#64e4a5',path('bat','grid',[[3.4,.4,3.8],[11.8,.4,3.8],[12.5,.4,2.1]])],
  ['grid_to_load_kwh','grid','#ffbd71',path('grid','home',[[12.5,.4,5.45],[.5,.4,5.45],[.5,.4,3.15]])],
  ['grid_to_battery_kwh','grid','#ffbd71',path('grid','bat',[[12,.4,4.4],[3.7,.4,4.4],[3.4,.4,1.9]])],
 ];
 const flows=specs.map(([key,source,c,points])=>{
   const curve=new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v)),false,'centripetal');
   const dim=new THREE.Mesh(new THREE.TubeGeometry(curve,80,.045,6,false),material(0x485a5d,.88));routes.add(dim);
   const mat=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.9,fog:false});const line=new THREE.Mesh(new THREE.TubeGeometry(curve,100,.091,9,false),mat);routes.add(line);
   const glow=new THREE.Mesh(new THREE.TubeGeometry(curve,100,.21,8,false),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.12,fog:false,depthWrite:false,blending:THREE.AdditiveBlending}));routes.add(glow);
   const dots=Array.from({length:13},()=>{const p=new THREE.Mesh(new THREE.SphereGeometry(.135,8,6),new THREE.MeshBasicMaterial({color:0xffffff,fog:false}));routes.add(p);return p;});
   return {key,curve,line,glow,dots,v:0,length:curve.getLength()};
 });
 // Budget-aware static batching: combine shared box geometry/materials while preserving asset click IDs.
 scene.updateMatrixWorld(true);
 const bins=new Map();
 scene.traverse(mesh=>{if(mesh.isMesh&&mesh.geometry===baseBox&&!mesh.material.transparent&&!mesh.isInstancedMesh){
  const node=mesh.userData.node||'',tile=node?'asset':Math.floor(mesh.matrixWorld.elements[12]/34)+':'+Math.floor(mesh.matrixWorld.elements[14]/34),key=mesh.material.uuid+'|'+node+'|'+tile+'|'+mesh.castShadow+'|'+mesh.receiveShadow;
  if(!bins.has(key))bins.set(key,{meshes:[],node,mat:mesh.material,cast:mesh.castShadow,receive:mesh.receiveShadow});
  bins.get(key).meshes.push(mesh);
 }});
 for(const b of bins.values()){if(b.meshes.length<3)continue;const inst=new THREE.InstancedMesh(baseBox,b.mat,b.meshes.length);b.meshes.forEach((obj,i)=>{inst.setMatrixAt(i,obj.matrixWorld);obj.removeFromParent();const index=selectables.indexOf(obj);if(index>=0)selectables.splice(index,1);});inst.castShadow=b.cast;inst.receiveShadow=b.receive;inst.computeBoundingSphere();scene.add(inst);if(b.node){inst.userData.node=b.node;selectables.push(inst);}}
  // Merge varied but static opaque meshes (especially hundreds of tree branches).
 // Keep animated flows, glass and instanced foliage separate.
 scene.updateMatrixWorld(true);
 const staticBins=new Map();
 scene.traverse(mesh=>{
  if(!mesh.isMesh||mesh.isInstancedMesh||mesh.geometry===baseBox||mesh.material.transparent||mesh.parent===routes||!mesh.geometry.attributes.uv||!mesh.geometry.attributes.normal)return;
  const node=mesh.userData.node||'',tile=node?'asset':Math.floor(mesh.matrixWorld.elements[12]/34)+':'+Math.floor(mesh.matrixWorld.elements[14]/34),key=mesh.material.uuid+'|'+node+'|'+tile+'|'+mesh.castShadow+'|'+mesh.receiveShadow;
  if(!staticBins.has(key))staticBins.set(key,{meshes:[],node,mat:mesh.material,cast:mesh.castShadow,receive:mesh.receiveShadow});
  staticBins.get(key).meshes.push(mesh);
 });
 for(const b of staticBins.values()){
  if(b.meshes.length<3)continue;
  const geos=b.meshes.map(o=>(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld));
  const combined=mergeGeometries(geos,false);geos.forEach(g=>g.dispose());if(!combined)continue;
  const out=new THREE.Mesh(combined,b.mat);out.castShadow=b.cast;out.receiveShadow=b.receive;scene.add(out);
  if(b.node){out.userData.node=b.node;selectables.push(out);}
  for(const obj of b.meshes){obj.removeFromParent();const index=selectables.indexOf(obj);if(index>=0)selectables.splice(index,1);obj.geometry.dispose();}
 }
  const ray=new THREE.Raycaster(),mouse=new THREE.Vector2();let down;
 const el=renderer.domElement;
 el.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);el.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;const r=el.getBoundingClientRect();mouse.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(mouse,camera);const hit=ray.intersectObjects(selectables,false)[0];if(hit)onSelect(hit.object.userData.node);});
 const labels={home:new THREE.Vector3(-4,4.5,2.5),solar:new THREE.Vector3(-4,7.45,-.1),battery:new THREE.Vector3(3.3,2.4,1.6),grid:new THREE.Vector3(12.5,3.2,-1.5)};
 let active=true,last=performance.now(),t=0,raf,step=null,lighting='Dusk',desired=null,viewMode='city',needsFrame=true,frameId=0;
 controls.addEventListener('change',()=>{needsFrame=true;});
 const resize=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();needsFrame=true;};const ro=new ResizeObserver(resize);ro.observe(host);resize();
 function update(row){step=row;needsFrame=true;for(const f of flows){f.v=Number(row?.[f.key]||0);f.line.visible=f.glow.visible=f.v>1e-8;f.dots.forEach(d=>d.visible=f.v>1e-8);f.line.material.opacity=Math.min(1,.87+f.v*.035);f.glow.material.opacity=Math.min(.32,.18+f.v*.035);}battDisplay.material.emissive.set(row?.battery_power_applied_kw<0?0x52e5ac:0x6bc9f4);battDisplay.material.emissiveIntensity=row?1+row.soc_after:0;}
 function setLighting(mode){lighting=mode;needsFrame=true;const night=mode==='Night'||(mode==='Auto'&&step&&Number(step.timestamp_local.slice(11,13))<6)||(mode==='Auto'&&step&&Number(step.timestamp_local.slice(11,13))>=19);const daylight=mode==='Day'||(mode==='Auto'&&!night);scene.background.set(night?'#142633':daylight?'#7194a6':'#233b49');scene.fog.color.copy(scene.background);surrounding.material.color.set(night?0x172630:daylight?0x33494b:0x25343b);sun.intensity=night?.23:daylight?3.2:2.35;sun.color.set(night?0x8aa7ff:daylight?0xffedd1:0xffb470);hemi.intensity=night?1.0:daylight?1.55:1.35;m.inside.emissiveIntensity=night?2.4:daylight?.22:1.35;district.lightMat.emissiveIntensity=night?2.8:daylight?.12:1.3;m.glass.envMapIntensity=night?.24:daylight?1.05:.62;city.paneLit.emissiveIntensity=night?1.4:daylight?.045:.52;city.glass.envMapIntensity=night?.30:daylight?1.1:.66;city.paneDark.envMapIntensity=night?.25:daylight?.9:.55;porchLight.intensity=night?15:daylight?0:8;equipmentLight.intensity=night?6:daylight?0:3;renderer.toneMappingExposure=night?1.25:1.13;metro.lighting(night,daylight);renderer.shadowMap.needsUpdate=true;}
 const zones={residential:new THREE.Vector3(-60,9,0),business:new THREE.Vector3(4,27,-52),campus:new THREE.Vector3(61,7,-26),park:new THREE.Vector3(4,5,53),skyline:new THREE.Vector3(0,65,-161),suburbs:new THREE.Vector3(-163,11,-14),industry:new THREE.Vector3(207,12,-23),solarpark:new THREE.Vector3(164,8,78),waterfront:new THREE.Vector3(10,18,156)};
 function view(name){
  const v={city:[[395,410,450],[0,5,-5]],district:[[126,130,148],[0,1,0]],overview:[[60,59,73],[0,1,0]],site:[[24,21,26],[0,2,0]],
   residential:[[-26,36,42],[-61,2,1]],business:[[39,46,6],[0,10,-51]],
   campus:[[94,28,9],[60,2,-26]],park:[[33,38,99],[0,2,53]],
   skyline:[[128,94,-26],[0,23,-150]],suburbs:[[-91,54,79],[-171,3,-13]],industry:[[151,53,58],[208,4,-24]],solarpark:[[115,46,145],[165,2,78]],waterfront:[[125,88,235],[0,4,148]],home:[[13,13,22],[-4,3.2,-2]],solar:[[6,19,11],[-4,6.8,-2]],battery:[[9,5.8,8],[3.25,1.35,1.6]],grid:[[21,10,9],[12.5,2,-1.5]],top:[[0,760,.2],[0,0,0]]}[name];
  if(v){viewMode=name;needsFrame=true;desired={camera:new THREE.Vector3(...v[0]),target:new THREE.Vector3(...v[1])};
   const distance=desired.camera.distanceTo(desired.target),range=Math.min(330,Math.max(25,distance*.83));
   const focus=desired.target.clone();focus.y=0;sun.target.position.copy(focus);sun.position.copy(focus).add(new THREE.Vector3(-260,370,187));
   Object.assign(sun.shadow.camera,{left:-range,right:range,top:range,bottom:-range,near:1,far:1100});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=range>100?.065:.027;renderer.shadowMap.needsUpdate=true;
  }
 }
 function animate(now){if(!active)return;raf=requestAnimationFrame(animate);let elapsed=Math.min((now-last)/1000,.65),dt=Math.min(elapsed,.10);last=now;t+=dt;if(desired){let ease=1-Math.exp(-elapsed*6);camera.position.lerp(desired.camera,ease);controls.target.lerp(desired.target,ease);if(camera.position.distanceTo(desired.camera)<.08)desired=null;}controls.update();const nearFlow=controls.getDistance()<80&&flows.some(f=>f.v>1e-8);if(!needsFrame&&!desired&&!nearFlow)return;needsFrame=false;for(const f of flows)if(f.v>1e-8){f.dots.forEach((d,i)=>{d.visible=i<Math.min(13,Math.max(2,Math.ceil(f.length*.7)));const p=(i/13+t* (.42+Math.min(f.v,5)*.24)/Math.max(f.length,1))%1;d.position.copy(f.curve.getPointAt(p));});}renderer.render(scene,camera);renderer.domElement.dataset.frame=String(++frameId);
 const w=host.clientWidth,h=host.clientHeight,distance=controls.getDistance(),cityWide=distance>145;
 for(const [id,p] of Object.entries(labels)){
  const l=host.querySelector('[data-anchor="'+id+'"]');if(!l)continue;
  const v=p.clone().project(camera),wide=distance>68;
  const offset=wide&&!cityWide?({home:[-48,27],solar:[-12,-25],battery:[52,48],grid:[42,-6]}[id]):[0,0];
  l.style.left=((v.x+1)*w/2+offset[0])+'px';l.style.top=((-v.y+1)*h/2+offset[1])+'px';
  const visible=v.z>0&&v.z<1&&Math.abs(v.x)<.95&&Math.abs(v.y)<.95&&(['city','top','district','overview','site','home','solar','battery','grid'].includes(viewMode))&&(!cityWide||id==='home');
  l.style.visibility=visible?'visible':'hidden';
 }
 for(const [id,p] of Object.entries(zones)){
  const l=host.querySelector('[data-zone="'+id+'"]');if(!l)continue;const v=p.clone().project(camera);
  l.style.left=((v.x+1)*w/2)+'px';l.style.top=((-v.y+1)*h/2)+'px';
  l.style.visibility=(cityWide&&['city','top','district'].includes(viewMode)&&((viewMode==='district')?['residential','business','campus','park'].includes(id):!['residential','business','campus','park'].includes(id))&&v.z>0&&v.z<1&&Math.abs(v.x)<.94&&Math.abs(v.y)<.88)?'visible':'hidden';
 }}
 view('city');setLighting('Day');update(null);raf=requestAnimationFrame(animate);
 return {update(row){update(row);if(lighting==='Auto')setLighting('Auto');},view,setLighting,dispose(){active=false;cancelAnimationFrame(raf);ro.disconnect();controls.dispose();scene.traverse(o=>{if(o.isMesh&&o.geometry!==baseBox)o.geometry.dispose();});renderer.dispose();el.remove();}};
}
