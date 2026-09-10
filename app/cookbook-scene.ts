import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {OPEN_SECONDS,PAGE_COUNT,coverProgress,pageProgress,popupProgress} from '../lib/cookbook-motion';
import {fitDishOnStage} from '../lib/cookbook-clearance';

export type CookbookScene={setOpen:(value:boolean)=>void;setPaused:(value:boolean)=>void;dispose:()=>void};
const W=2.55,H=3.5,DEPTH=.42;
const foodNames=['香煎鸡胸与糙米','三文鱼与芦笋','牛肉藜麦餐','蒜香虾仁饭','番茄炖牛肉','鸡肉蘑菇意面'];

/** User-pinned cinematic culinary prologue. True hinged book; photographic dish textures. */
export async function createCookbookScene(host:HTMLElement):Promise<CookbookScene>{
  const loader=new THREE.TextureLoader();
  // Assets are loaded before mounting WebGL, so there is no untextured flash.
  const loaded=await Promise.allSettled([
    loader.loadAsync('/images/fresh-cover.webp'),loader.loadAsync('/images/cinematic-dishes.webp'),loader.loadAsync('/images/popup-garden.webp'),
  ]);
  if(loaded.some(result=>result.status==='rejected')){
    loaded.forEach(result=>{if(result.status==='fulfilled')result.value.dispose();});
    throw new Error('Cookbook materials unavailable');
  }
  const textures=loaded.map(result=>(result as PromiseFulfilledResult<THREE.Texture>).value);
  const [coverTexture,dishTexture,gardenTexture]=textures;
  for(const texture of textures){texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;}
  let renderer:THREE.WebGLRenderer;
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});}
  catch(error){textures.forEach(texture=>texture.dispose());throw error;}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));
  renderer.setClearColor(0x000000,0);renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  host.appendChild(renderer.domElement);
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(37,1,.1,60);camera.position.set(0,1.5,11.3);
  scene.add(new THREE.HemisphereLight(0xfff9e9,0xa6b995,2));
  const key=new THREE.DirectionalLight(0xfff2d8,2.6);key.position.set(-4,6,8);scene.add(key);
  const fill=new THREE.DirectionalLight(0xe7f5e5,1);fill.position.set(5,1,4);scene.add(fill);
  const book=new THREE.Group();scene.add(book);
  const leather=new THREE.MeshStandardMaterial({color:'#e4e3c9',roughness:.95});
  const endpaper=new THREE.MeshStandardMaterial({color:'#e5ead5',roughness:1});
  const paper=new THREE.MeshStandardMaterial({color:'#fff6df',roughness:.94});
  function block(w:number,h:number,d:number,material:THREE.Material,x:number,y:number,z:number,parent:THREE.Object3D=book,radius=.025){
    const mesh=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(radius,d/3)),material);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  block(W+.2,H+.22,.15,leather,W/2,0,-DEPTH/2-.1);
  // A rounded spine and raised binding bands, physically separate from the flat boards.
  const spine=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,H+.2,24),leather);spine.scale.set(.46,1,1);spine.position.set(-.025,0,-.02);book.add(spine);
  block(W-.035,H-.04,DEPTH,paper,W/2,0,0);
  // Thin laminae on all three exposed edges: real silhouette thickness, not painted stripes.
  const edgeGeometry=new THREE.BufferGeometry();const edgeVertices:number[]=[];
  for(let i=0;i<90;i++){
    const z=-DEPTH/2+i*DEPTH/90;
    const inset=.009*Math.sin(i*2.1);
    edgeVertices.push(.045,H/2-.019,z,W-.02+inset,H/2-.019,z,W-.017+inset,-H/2+.019,z,W-.017+inset,H/2-.019,z,.045,-H/2+.019,z,W-.02+inset,-H/2+.019,z);
  }
  edgeGeometry.setAttribute('position',new THREE.Float32BufferAttribute(edgeVertices,3));
  book.add(new THREE.LineSegments(edgeGeometry,new THREE.LineBasicMaterial({color:'#b7b393',transparent:true,opacity:.45})));
  const hinge=new THREE.Group();hinge.position.set(0,0,DEPTH/2+.035);book.add(hinge);
  block(W+.2,H+.22,.15,leather,W/2,0,0,hinge);
  const face=new THREE.Mesh(new THREE.PlaneGeometry(W+.16,H+.18),new THREE.MeshStandardMaterial({map:coverTexture,transparent:true,depthWrite:false,roughness:.9}));face.position.set(W/2,0,.077);hinge.add(face);
  const inside=new THREE.Mesh(new THREE.PlaneGeometry(W+.05,H+.07),endpaper);inside.rotation.y=Math.PI;inside.position.set(W/2,0,-.077);hinge.add(inside);
  const bookmark=new THREE.Mesh(new THREE.PlaneGeometry(.15,.58),new THREE.MeshStandardMaterial({color:'#c65d32',side:THREE.DoubleSide,roughness:.85}));bookmark.position.set(W*.67,-H/2-.2,-.1);bookmark.rotation.z=-.06;book.add(bookmark);

  function pageTexture(index:number,reverse=false){
    const canvas=document.createElement('canvas');canvas.width=640;canvas.height=896;const c=canvas.getContext('2d')!;
    c.fillStyle='#fff9e9';c.fillRect(0,0,640,896);
    c.fillStyle='#795e36';c.font='18px Georgia';c.fillText('F A N  D I A N    /    食 谱',46,54);
    c.strokeStyle='#bba883';c.beginPath();c.moveTo(46,76);c.lineTo(594,76);c.stroke();
    c.fillStyle='#392a1b';c.font='38px "Songti SC","SimSun",serif';c.fillText(foodNames[index%6],46,142);
    const image=dishTexture.image as HTMLImageElement,sw=image.width/3,sh=image.height/2;
    c.drawImage(image,(index%3)*sw,Math.floor(index%6/3)*sh,sw,sh,33,176,574,404);
    c.fillStyle='#775b3c';c.font='20px "Microsoft YaHei",sans-serif';c.fillText('食材 · 火候 · 一餐的灵感',46,621);
    c.font='18px "Microsoft YaHei",sans-serif';c.fillText('为今天的训练，准备一顿好饭。',46,662);
    c.fillStyle='#baaa8b';for(let j=0;j<4;j++)c.fillRect(46,707+j*24,j===3?330:548,2);
    c.fillStyle='#816b49';c.font='18px Georgia';c.fillText(String(index+1).padStart(2,'0'),563,853);
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
    if(reverse){texture.repeat.x=-1;texture.offset.x=1;}textures.push(texture);return texture;
  }
  const sheets=Array.from({length:PAGE_COUNT},(_,i)=>{
    const geometry=new THREE.PlaneGeometry(W-.07,H-.05,36,4);
    const sheet=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({map:pageTexture(i),roughness:1,side:THREE.FrontSide}));
    const back=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({map:pageTexture(i+1,true),roughness:1,side:THREE.BackSide}));sheet.add(back);
    sheet.position.z=DEPTH/2+.005+(PAGE_COUNT-i)*.003;book.add(sheet);return sheet;
  });
  const restingPage=new THREE.Mesh(new THREE.PlaneGeometry(W-.07,H-.05),new THREE.MeshStandardMaterial({map:pageTexture(0),roughness:1}));restingPage.position.set(W/2,0,DEPTH/2+.002);book.add(restingPage);
  // A folded paper garden is attached to the spread, not orbiting through it.
  const popups:THREE.Group[]=[];
  function popLayer(texture:THREE.Texture,w:number,h:number,x:number,y:number,order:number){
    const pivot=new THREE.Group();pivot.position.set(x,y,DEPTH/2+.14);book.add(pivot);
    const material=new THREE.MeshStandardMaterial({map:texture,side:THREE.DoubleSide,transparent:true,alphaTest:.18,roughness:1});
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),material);mesh.position.y=h/2;pivot.add(mesh);
    // Small cream hinges make the paper-engineered construction legible.
    for(const dx of [-w*.24,w*.24])block(.12,.2,.025,paper,dx,.04,-.02,pivot);
    pivot.userData.order=order;popups.push(pivot);return pivot;
  }
  for(const [i,w,h,x,y] of [[2,3.4,2.6,0,1.0],[1,2.1,1.8,-1.2,.15],[0,2.3,1.3,1.05,-.85]]){
    const texture=gardenTexture.clone();texture.repeat.set(1/3,1);texture.offset.set(i/3,0);textures.push(texture);
    popLayer(texture,w,h,x,y,2-i);
  }
  const heroDish=dishTexture.clone();heroDish.repeat.set(1/3,1/2);heroDish.offset.set(1/3,1/2);textures.push(heroDish);
  popLayer(heroDish,1.8,1.6,.65,.05,1);
  // Genuine transparent photographic dishes on depth-aware planes; no cartoon food meshes.
  const plates=Array.from({length:6},(_,i)=>{
    const texture=dishTexture.clone();texture.repeat.set(1/3,1/2);texture.offset.set((i%3)/3,1-(Math.floor(i/3)+1)/2);textures.push(texture);
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.4),new THREE.MeshBasicMaterial({map:texture,transparent:true,alphaTest:.06,depthWrite:true,toneMapped:false}));scene.add(mesh);return mesh;
  });
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let isReduced=reduced.matches,open=false,paused=false,seconds=0,orbit=0,last=0,drawnSeconds=-1,disposed=false,visible=true;
  let cameraDistance=11.3;
  const pointer=new THREE.Vector2();
  const projected=new THREE.Vector3(),cameraSpace=new THREE.Vector3();
  const silhouette={left:0,right:0,bottom:0,top:0};
  function resize(){const r=host.getBoundingClientRect();if(!r.width||!r.height)return;renderer.setSize(r.width,r.height);camera.aspect=r.width/r.height;cameraDistance=camera.aspect<.8?16:camera.aspect<1.2?13:11.3;camera.fov=camera.aspect<.8?43:37;camera.updateProjectionMatrix();drawnSeconds=-1;}
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  const move=(event:PointerEvent)=>{if(event.pointerType==='touch')return;const r=host.getBoundingClientRect();pointer.set((event.clientX-r.left)/r.width-.5,(event.clientY-r.top)/r.height-.5);};
  const leave=()=>pointer.set(0,0);const surface=host.parentElement!;
  surface.addEventListener('pointermove',move);surface.addEventListener('pointerleave',leave);
  function frame(now:number){
    const dt=Math.min((now-(last||now))/1000,.06);last=now;
    if(disposed||!visible)return;
    if(!isReduced&&!paused)orbit+=dt;
    seconds=isReduced?(open?OPEN_SECONDS:0):Math.max(0,Math.min(OPEN_SECONDS,seconds+dt*(open?1:-4.6)));
    const opening=coverProgress(seconds);
    hinge.rotation.y=-Math.PI*.985*opening;
    book.position.set(THREE.MathUtils.lerp(-W/2,0,opening),-.55,0);
    book.rotation.x=THREE.MathUtils.lerp(-.58,-1.0,opening)+pointer.y*(isReduced?0:.035);
    book.rotation.y=-.12+pointer.x*(isReduced?0:.04);
    book.rotation.z=-.07;
    popups.forEach(pivot=>{const p=popupProgress(seconds,pivot.userData.order);pivot.visible=p>0;pivot.rotation.x=Math.PI*.47*p;pivot.scale.setScalar(.05+.95*p);});
    if(seconds!==drawnSeconds){
      sheets.forEach((sheet,i)=>{
        const turn=pageProgress(seconds,i),angle=Math.PI*.985*turn;
        const positions=sheet.geometry.attributes.position;
        for(let v=0;v<positions.count;v++){
          const u=(v%37)/36,x=.035+u*(W-.07);
          // Most of the sheet follows the hinge, with a travelling, relaxing paper curl.
          const curl=Math.sin(Math.PI*turn)*Math.sin(u*Math.PI)*.24;
          positions.setX(v,Math.cos(angle)*x);positions.setZ(v,Math.sin(angle)*x+curl+turn*.11);
        }
        positions.needsUpdate=true;sheet.geometry.computeVertexNormals();
      });drawnSeconds=seconds;
    }
    const zoom=isReduced?1:1-.045*Math.min(orbit/3,1);
    camera.position.set(pointer.x*(isReduced?0:.2),1.55+pointer.y*(isReduced?0:.12),cameraDistance*zoom);camera.lookAt(0,.2,0);camera.updateMatrixWorld();book.updateMatrixWorld(true);
    // Measure the actual current book, including curved sheets and the swinging cover.
    // Protect its screen silhouette, not only the closed cover's original dimensions.
    silhouette.left=silhouette.bottom=Infinity;silhouette.right=silhouette.top=-Infinity;
    book.traverse(object=>{
      if(!(object instanceof THREE.Mesh)||!object.visible||!object.parent?.visible)return;
      const positions=object.geometry.attributes.position;
      for(let v=0;v<positions.count;v++){
        projected.fromBufferAttribute(positions,v).applyMatrix4(object.matrixWorld).project(camera);
        silhouette.left=Math.min(silhouette.left,projected.x);silhouette.right=Math.max(silhouette.right,projected.x);
        silhouette.bottom=Math.min(silhouette.bottom,projected.y);silhouette.top=Math.max(silhouette.top,projected.y);
      }
    });
    plates.forEach((plate,i)=>{
      const a=i*Math.PI/3+orbit*.085;
      plate.position.set(Math.cos(a)*4.15,Math.sin(a)*2.9+.2,Math.sin(a)*.6-.5);
      plate.quaternion.copy(camera.quaternion);
      const depth=(Math.sin(a)+1)/2;plate.scale.setScalar(.8+depth*.16);
      cameraSpace.copy(plate.position).applyMatrix4(camera.matrixWorldInverse);
      const halfHeight=.7*plate.scale.x/(-cameraSpace.z*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)));
      const halfWidth=halfHeight*(1.6/1.4)/camera.aspect;
      projected.copy(plate.position).project(camera);
      const safe=fitDishOnStage(projected.x,projected.y,silhouette,halfWidth,halfHeight);
      plate.visible=!!safe;
      if(safe){projected.x=safe.x;projected.y=safe.y;plate.position.copy(projected.unproject(camera));}
      (plate.material as THREE.MeshBasicMaterial).opacity=.72+depth*.28;
    });
    renderer.render(scene,camera);
  }
  function visibility(){last=0;renderer.setAnimationLoop(document.hidden||!visible?null:frame);}
  const intersection=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visibility();});intersection.observe(host);
  const motionChange=()=>{isReduced=reduced.matches;};reduced.addEventListener('change',motionChange);document.addEventListener('visibilitychange',visibility);visibility();
  return {setOpen:value=>{open=value;},setPaused:value=>{paused=value;},dispose:()=>{
    disposed=true;renderer.setAnimationLoop(null);observer.disconnect();intersection.disconnect();document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',motionChange);surface.removeEventListener('pointermove',move);surface.removeEventListener('pointerleave',leave);
    const geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>();scene.traverse(object=>{if(object instanceof THREE.Mesh||object instanceof THREE.LineSegments){geometries.add(object.geometry);(Array.isArray(object.material)?object.material:[object.material]).forEach(material=>materials.add(material));}});
    geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());renderer.dispose();renderer.domElement.remove();
  }};
}
