import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {OPEN_SECONDS,PAGE_COUNT,coverProgress,pageProgress} from '../lib/cookbook-motion';
import {dishOrbit,dishSize,coverHingeZ,BOOK_SAFE_X,BOOK_SAFE_Y} from '../lib/cookbook-stage';
import {leafHeight,leafContent} from '../lib/cookbook-pages';

export type CookbookScene={setOpen:(value:boolean)=>void;setPaused:(value:boolean)=>void;dispose:()=>void};
const W=2.55,H=3.5,DEPTH=.5;
const dishes=[
  {name:'香煎鸡胸与糙米',sub:'CHICKEN & BROWN RICE',ingredients:['鸡胸肉 · 糙米','西兰花 · 黑胡椒'],steps:['鸡胸擦干，调味后煎至熟透。','糙米煮熟，西兰花焯水。','切片装盘，按自己的份量搭配。']},
  {name:'三文鱼与芦笋',sub:'SALMON & ASPARAGUS',ingredients:['三文鱼 · 芦笋','红薯 · 柠檬'],steps:['红薯切块，烤至表面微焦。','三文鱼擦干，煎至熟透。','芦笋焯水，挤少许柠檬汁。']},
  {name:'牛肉藜麦餐',sub:'BEEF & QUINOA',ingredients:['牛肉 · 藜麦','彩椒 · 绿叶菜'],steps:['藜麦淘洗后加水煮熟。','牛肉与彩椒分别煎熟。','搭配绿叶菜，组合成一餐。']},
  {name:'蒜香虾仁饭',sub:'GARLIC SHRIMP & RICE',ingredients:['虾仁 · 米饭','时蔬 · 蒜末'],steps:['虾仁处理干净，沥去水分。','蒜末炒香，加入虾仁炒熟。','搭配米饭与熟蔬菜装盘。']},
  {name:'番茄炖牛肉',sub:'TOMATO & BEEF',ingredients:['牛肉 · 番茄'],steps:['牛肉切块。','番茄炒软。','炖至牛肉软烂。']},
  {name:'鸡肉蘑菇意面',sub:'CHICKEN & MUSHROOM',ingredients:['鸡肉 · 蘑菇 · 意面'],steps:['意面煮熟。','鸡肉蘑菇炒熟。','拌匀装盘。']},
];

/** A physical hardcover: hinged boards, rounded spine, sewn page block and curved two-sided leaves. */
export async function createCookbookScene(host:HTMLElement):Promise<CookbookScene>{
  const loader=new THREE.TextureLoader();
  const assets=await Promise.allSettled([loader.loadAsync('/images/cinematic-dishes.webp'),loader.loadAsync('/images/book-cloth.webp')]);
  if(assets.some(r=>r.status==='rejected')){assets.forEach(r=>{if(r.status==='fulfilled')r.value.dispose();});throw new Error('Book textures unavailable');}
  const textures=assets.map(r=>(r as PromiseFulfilledResult<THREE.Texture>).value);
  const [dishTexture,cloth]=textures;
  textures.forEach(t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;});
  let renderer:THREE.WebGLRenderer;
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});}catch(error){textures.forEach(t=>t.dispose());throw error;}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));
  renderer.setClearColor(0x000000,0);renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
  host.appendChild(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(36,1,.1,60);
  scene.add(new THREE.HemisphereLight(0xfff7e5,0x677353,1.1));
  const key=new THREE.DirectionalLight(0xffedd6,3.1);key.position.set(-3.5,7,6);key.castShadow=true;
  key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-7;key.shadow.camera.right=7;key.shadow.camera.top=7;key.shadow.camera.bottom=-7;key.shadow.normalBias=.018;key.shadow.bias=-.00015;key.shadow.radius=6;scene.add(key);
  const fill=new THREE.DirectionalLight(0xf0f6ea,.7);fill.position.set(5,2,3);scene.add(fill);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.ShadowMaterial({color:'#435239',opacity:.21,depthWrite:false}));floor.rotation.x=-Math.PI/2;floor.position.y=-1.85;floor.receiveShadow=true;scene.add(floor);
  const book=new THREE.Group();scene.add(book);
  function canvasTexture(draw:(c:CanvasRenderingContext2D)=>void,w=768,h=1056){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;draw(canvas.getContext('2d')!);
    const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;textures.push(tex);return tex;
  }
  const binding=new THREE.MeshStandardMaterial({map:cloth,bumpMap:cloth,bumpScale:.024,roughness:.9});
  const paper=new THREE.MeshStandardMaterial({color:'#eee4ce',roughness:1});
  const inner=new THREE.MeshStandardMaterial({color:'#e5dcc5',roughness:1});
  function block(w:number,h:number,d:number,mat:THREE.Material,x:number,y:number,z:number,parent:THREE.Object3D=book){
    const mesh=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(.028,d/4)),mat);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
  }
  block(W+.16,H+.18,.105,binding,W/2,0,-DEPTH/2-.07);
  const spine=new THREE.Mesh(new THREE.CylinderGeometry(.33,.33,H+.13,36),binding);spine.scale.x=.43;spine.position.set(0,0,-.015);spine.castShadow=true;book.add(spine);
  block(W-.04,H-.055,DEPTH,paper,W/2,0,0);
  const leftBlock=block(W-.04,H-.055,DEPTH,paper,-W/2,0,0);
  const leftLines=new THREE.Group(),rightLines=new THREE.Group();book.add(leftLines,rightLines);
  function pageEdges(parent:THREE.Group,side:number){
    const vertices:number[]=[];
    for(let i=0;i<92;i++){
      const z=-DEPTH/2+i*DEPTH/92;
      vertices.push(side*.03,-H/2+.026,z,side*(W-.022),-H/2+.026,z,side*(W-.022),-H/2+.026,z,side*(W-.022),H/2-.026,z,side*.03,H/2-.026,z,side*(W-.022),H/2-.026,z);
    }
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    parent.add(new THREE.LineSegments(geometry,new THREE.LineBasicMaterial({color:'#b0a082',transparent:true,opacity:.42})));
  }
  pageEdges(leftLines,-1);pageEdges(rightLines,1);
  const hinge=new THREE.Group();book.add(hinge);
  const leftAssembly=new THREE.Group();leftAssembly.rotation.y=Math.PI;leftAssembly.position.z=-DEPTH/2-.07;hinge.add(leftAssembly);
  leftAssembly.add(leftBlock,leftLines);
  block(W+.16,H+.18,.105,binding,W/2,0,0,hinge);
  const cover=canvasTexture(c=>{
    c.drawImage(cloth.image as HTMLImageElement,0,0,768,1056);
    c.strokeStyle='#e2d6af';c.lineWidth=2;c.strokeRect(39,39,690,978);
    c.fillStyle='#f6eed8';c.font='500 112px "SimSun",serif';c.textAlign='center';c.fillText('饭 点',384,207);
    c.font='25px Georgia';c.fillText('THE EVERYDAY COOKBOOK',384,267);
    c.fillStyle='#eae0c8';c.font='32px "SimSun",serif';c.fillText('好好吃饭',384,893);
    c.font='19px Georgia';c.fillText('FAN DIAN  /  RECIPES FOR EVERY DAY',384,946);
    const img=dishTexture.image as HTMLImageElement;c.drawImage(img,0,0,img.width/3,img.height/2,100,327,568,500);
  });
  const coverFace=new THREE.Mesh(new THREE.PlaneGeometry(W+.145,H+.165),new THREE.MeshStandardMaterial({map:cover,bumpMap:cloth,bumpScale:.024,roughness:.9}));coverFace.position.set(W/2,0,.054);hinge.add(coverFace);
  const endpaper=new THREE.Mesh(new THREE.PlaneGeometry(W+.1,H+.1),inner);endpaper.rotation.y=Math.PI;endpaper.position.set(W/2,0,-.054);hinge.add(endpaper);
  const ribbon=block(.13,.64,.012,new THREE.MeshStandardMaterial({color:'#b46037',roughness:.95}),W*.73,-H/2-.22,-DEPTH/2+.07);ribbon.rotation.z=-.07;

  function pageTexture(index:number,kind:'photo'|'recipe',reverse=false){
    const dish=dishes[index%dishes.length];
    const texture=canvasTexture(c=>{
      c.fillStyle='#f0e5cf';c.fillRect(0,0,768,1056);
      // Binding shading belongs to the printed leaf and follows it while it curls.
      const shade=c.createLinearGradient(0,0,80,0);shade.addColorStop(0,'#72664c27');shade.addColorStop(1,'#72664c00');c.fillStyle=shade;c.fillRect(0,0,80,1056);
      c.fillStyle='#42503e';c.font='22px Georgia';c.fillText('FAN DIAN   /   好好吃饭',56,69);
      c.strokeStyle='#c8bda5';c.beginPath();c.moveTo(56,92);c.lineTo(712,92);c.stroke();
      if(kind==='photo'){
        const img=dishTexture.image as HTMLImageElement,sw=img.width/3,sh=img.height/2;
        c.drawImage(img,(index%3)*sw,Math.floor(index%6/3)*sh,sw,sh,24,192,720,630);
        c.textAlign='center';c.font='40px "SimSun",serif';c.fillStyle='#314232';c.fillText(dish.name,384,872);c.font='16px Georgia';c.fillText(dish.sub,384,918);
      }else{
        c.fillStyle='#203426';c.font='600 68px "SimSun",serif';c.fillText(dish.name,56,190);
        c.fillStyle='#435143';c.font='22px Georgia';c.fillText(dish.sub,56,234);
        c.font='600 42px "SimSun",serif';c.fillStyle='#914326';c.fillText('食材',56,334);
        c.fillStyle='#273a2b';c.font='38px "SimSun",serif';dish.ingredients.forEach((line,i)=>c.fillText(line,56,402+i*62));
        c.font='600 42px "SimSun",serif';c.fillStyle='#914326';c.fillText('做法',56,584);
        c.font='34px "SimSun",serif';c.fillStyle='#273a2b';dish.steps.forEach((line,i)=>{c.fillStyle='#914326';c.fillText(String(i+1).padStart(2,'0'),56,658+i*92);c.fillStyle='#273a2b';c.fillText(line.length>17?`${line.slice(0,17)}…`:line,126,658+i*92);});
        c.font='22px "SimSun",serif';c.fillStyle='#465343';c.fillText('进入食谱，查看完整用量与营养估算。',56,962);
      }
      c.textAlign='right';c.fillStyle='#7d816f';c.font='17px Georgia';c.fillText(String(index*2+(kind==='recipe'?1:2)).padStart(2,'0'),706,1010);
    });
    if(reverse){texture.repeat.x=-1;texture.offset.x=1;}return texture;
  }
  const SEGMENTS=48;
  function bend(geometry:THREE.PlaneGeometry,turn:number,side=1){
    const a=geometry.attributes.position;
    for(let v=0;v<a.count;v++){
      const u=(v%(SEGMENTS+1))/SEGMENTS,length=.03+u*(W-.065);
      // Integrate varying tangent angles: the flexible sheet preserves length while curling.
      const pieces=16,ds=length/pieces;let x=0,z=0;
      for(let s=0;s<pieces;s++){
        const t=(s+.5)*ds/W,angle=Math.PI*turn-Math.sin(Math.PI*turn)*Math.sin(t*Math.PI)*.68;
        x+=Math.cos(angle)*ds;z+=Math.sin(angle)*ds;
      }
      const row=Math.floor(v/(SEGMENTS+1))/6;
      const cornerLag=Math.sin(Math.PI*turn)*u*u*(row-.5)*.11;
      a.setX(v,side*x);a.setZ(v,z+Math.sin(u*Math.PI)*.055+cornerLag);
    }
    a.needsUpdate=true;geometry.computeVertexNormals();geometry.computeBoundingSphere();
  }
  const sheets=Array.from({length:PAGE_COUNT},(_,i)=>{
    const ids=leafContent(i),geometry=new THREE.PlaneGeometry(W-.065,H-.06,SEGMENTS,6);
    const front=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({map:pageTexture(ids.front,'photo'),side:THREE.FrontSide,roughness:.97}));
    const back=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({map:pageTexture(ids.back,'recipe',true),side:THREE.BackSide,roughness:.97}));front.add(back);front.castShadow=true;front.receiveShadow=true;back.receiveShadow=true;book.add(front);return front;
  });
  const leftGeometry=new THREE.PlaneGeometry(W-.065,H-.06,SEGMENTS,6);bend(leftGeometry,0,-1);
  // Mirroring x reverses winding; render its back with mirrored UVs for readable left text.
  const restingLeft=new THREE.Mesh(leftGeometry,new THREE.MeshStandardMaterial({map:pageTexture(0,'recipe',true),side:THREE.BackSide,roughness:.97}));restingLeft.position.z=DEPTH/2+.025;restingLeft.receiveShadow=true;leftAssembly.add(restingLeft);
  const rightGeometry=new THREE.PlaneGeometry(W-.065,H-.06,SEGMENTS,6);bend(rightGeometry,0);
  const restingRight=new THREE.Mesh(rightGeometry,new THREE.MeshStandardMaterial({map:pageTexture(PAGE_COUNT,'photo'),roughness:.97}));restingRight.position.z=DEPTH/2+.025;restingRight.receiveShadow=true;book.add(restingRight);
  const gutterGeometry=new THREE.PlaneGeometry(.13,H-.06,8,1);
  const gutterVertices=gutterGeometry.attributes.position;
  for(let i=0;i<gutterVertices.count;i++)gutterVertices.setZ(i,DEPTH/2+.02-.055*(1-Math.abs(gutterVertices.getX(i))/.065));
  gutterGeometry.computeVertexNormals();
  const gutter=new THREE.Mesh(gutterGeometry,paper);gutter.receiveShadow=true;leftAssembly.add(gutter);
  const plates=Array.from({length:6},(_,i)=>{
    const texture=dishTexture.clone();texture.repeat.set(1/3,1/2);texture.offset.set(i%3/3,1-(Math.floor(i/3)+1)/2);textures.push(texture);
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(1.55,1.4),new THREE.MeshBasicMaterial({map:texture,transparent:true,alphaTest:.06,toneMapped:false}));scene.add(mesh);return mesh;
  });
  // Arrive open: start at the end of the opening timeline; hover can still close and reopen the book.
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');let isReduced=reduced.matches,open=true,paused=false,seconds=OPEN_SECONDS,orbit=0,last=0,drawn=-1,disposed=false,visible=true,cameraDistance=7.5;
  const pointer=new THREE.Vector2(),projected=new THREE.Vector3(),cameraSpace=new THREE.Vector3();
  function poseBook(time:number,px=0,py=0){
    const opening=coverProgress(time);hinge.rotation.y=-Math.PI*opening;hinge.position.z=coverHingeZ(opening,DEPTH);
    spine.position.z=-.015-opening*.32;spine.scale.z=1-opening*.45;
    book.position.set(THREE.MathUtils.lerp(-W/2,.1,opening),-.15,0);
    book.rotation.set(THREE.MathUtils.lerp(-.48,-.72,opening)+py*.025,-.22+px*.075,-.095);
    if(time!==drawn){sheets.forEach((sheet,i)=>{const turn=pageProgress(time,i);sheet.position.z=leafHeight(i,turn,PAGE_COUNT,DEPTH);bend(sheet.geometry,turn);});drawn=time;}
    book.updateMatrixWorld(true);
  }
  function setCamera(){camera.position.set(0,1.25,cameraDistance);camera.lookAt(0,0,0);camera.updateMatrixWorld();}
  function resize(){
    const r=host.getBoundingClientRect();if(!r.width||!r.height)return;
    renderer.setSize(r.width,r.height);camera.aspect=r.width/r.height;cameraDistance=camera.aspect<.8?12.1:camera.aspect<1.2?9.5:7.5;camera.fov=camera.aspect<.8?42:36;camera.updateProjectionMatrix();
    // Reserve the entire opening/turning volume ONCE per layout, never chase the current page.
    const sample=new THREE.Vector3(),points:THREE.Vector3[]=[];
    for(let i=0;i<=80;i++){
      poseBook(OPEN_SECONDS*i/80);
      book.traverse(object=>{if(!(object instanceof THREE.Mesh))return;const p=object.geometry.attributes.position;for(let v=0;v<p.count;v++)points.push(new THREE.Vector3().fromBufferAttribute(p,v).applyMatrix4(object.matrixWorld));});
    }
    for(let pass=0;pass<4;pass++){
      setCamera();let overflow=1;
      for(const point of points){sample.copy(point).project(camera);overflow=Math.max(overflow,Math.abs(sample.x)/(BOOK_SAFE_X-.04),Math.abs(sample.y)/(BOOK_SAFE_Y-.04));}
      if(overflow<=1)break;cameraDistance*=overflow*1.025;
    }
    // The full sampled volume includes several edge-on leaf vertices that are not visible
    // together. A restrained final push-in restores the physical scale of the hero object.
    cameraDistance*=.76;
    setCamera();poseBook(seconds);drawn=-1;
  }
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  const move=(event:PointerEvent)=>{if(event.pointerType==='touch')return;const r=host.getBoundingClientRect();pointer.set((event.clientX-r.left)/r.width-.5,(event.clientY-r.top)/r.height-.5);};
  const leave=()=>pointer.set(0,0),surface=host.parentElement!;surface.addEventListener('pointermove',move);surface.addEventListener('pointerleave',leave);
  function frame(now:number){
    if(disposed||!visible)return;const dt=Math.min((now-(last||now))/1000,.06);last=now;
    if(!isReduced&&!paused)orbit+=dt;
    seconds=isReduced?(open?OPEN_SECONDS:0):Math.max(0,Math.min(OPEN_SECONDS,seconds+dt*(open?1:-3.2)));
    poseBook(seconds,isReduced?0:pointer.x,isReduced?0:pointer.y);
    const {hh}=dishSize(camera.aspect);
    plates.forEach((plate,i)=>{
      const p=dishOrbit(i*Math.PI/3+orbit*.07);
      plate.position.copy(projected.set(p.x,p.y,.98).unproject(camera));plate.quaternion.copy(camera.quaternion);
      cameraSpace.copy(plate.position).applyMatrix4(camera.matrixWorldInverse);
      plate.scale.setScalar(hh*2*(-cameraSpace.z)*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))/1.4);
    });
    renderer.render(scene,camera);
  }
  function visibility(){last=0;renderer.setAnimationLoop(document.hidden||!visible?null:frame);}
  const intersection=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visibility();});intersection.observe(host);
  const motionChange=()=>{isReduced=reduced.matches;};reduced.addEventListener('change',motionChange);document.addEventListener('visibilitychange',visibility);visibility();
  return {setOpen:value=>{open=value;},setPaused:value=>{paused=value;},dispose:()=>{
    disposed=true;renderer.setAnimationLoop(null);observer.disconnect();intersection.disconnect();document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',motionChange);surface.removeEventListener('pointermove',move);surface.removeEventListener('pointerleave',leave);
    const geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>();scene.traverse(object=>{if(object instanceof THREE.Mesh||object instanceof THREE.LineSegments){geometries.add(object.geometry);(Array.isArray(object.material)?object.material:[object.material]).forEach(m=>materials.add(m));}});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());key.shadow.map?.dispose();renderer.dispose();renderer.domElement.remove();
  }};
}
