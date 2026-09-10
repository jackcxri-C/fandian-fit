import * as THREE from 'three';

export type CookbookScene={setOpen:(value:boolean)=>void;setPaused:(value:boolean)=>void;dispose:()=>void};
const W=1.9,H=2.65;
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const ease=(x:number)=>{x=clamp(x);return x*x*(3-2*x);};

/** Client-only scene. Geometry, materials and the animation loop share one lifetime. */
export function createCookbookScene(host:HTMLElement):CookbookScene{
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.6));
  renderer.setClearColor(0x000000,0);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.35;
  host.appendChild(renderer.domElement);
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(35,1,.1,60);
  camera.position.set(0,1.4,10.8);camera.lookAt(0,0,0);
  scene.add(new THREE.HemisphereLight(0xfff7e8,0x64745f,3));
  const key=new THREE.DirectionalLight(0xfff4df,4.5);key.position.set(-3,5,7);scene.add(key);
  const rim=new THREE.DirectionalLight(0xffffff,2);rim.position.set(5,-1,-3);scene.add(rim);
  const textures:THREE.Texture[]=[];
  let disposed=false;
  const paper=(color:string)=>new THREE.MeshStandardMaterial({color,roughness:.92});
  const cloth=paper('#214538');
  const gold=new THREE.MeshStandardMaterial({color:'#e9bf79',roughness:.4,metalness:.45});
  const book=new THREE.Group();scene.add(book);
  book.rotation.set(-.2,-.22,-.1);
  const box=(w:number,h:number,d:number,material:THREE.Material,x=0,y=0,z=0,parent:THREE.Object3D=book)=>{
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  };
  box(W+.13,H+.14,.075,cloth,W/2,0,-.16);
  box(.14,H+.14,.39,cloth,0,0,.015);
  box(W-.04,H-.04,.24,paper('#e8dfc9'),W/2,0,0);
  // Visible fore-edge lines make the page block read as paper rather than a solid slab.
  for(let i=0;i<14;i++)box(W-.05,.012,.003,paper(i%3?'#b8af98':'#fff7df'),W/2,-H/2+.015,-.1+i*.016);
  const coverPivot=new THREE.Group();coverPivot.position.set(0,0,.15);book.add(coverPivot);
  box(W+.12,H+.14,.075,cloth,W/2,0,0,coverPivot);
  const coverCanvas=document.createElement('canvas');coverCanvas.width=768;coverCanvas.height=1024;
  const ctx=coverCanvas.getContext('2d')!;
  ctx.fillStyle='#214538';ctx.fillRect(0,0,768,1024);
  // Subtle woven cover texture; all marks are native rendered book lettering.
  ctx.strokeStyle='#ffffff08';ctx.lineWidth=1;
  for(let x=0;x<768;x+=5){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,1024);ctx.stroke();}
  ctx.strokeStyle='#daba76';ctx.lineWidth=2;ctx.strokeRect(48,48,672,928);
  ctx.textAlign='center';ctx.fillStyle='#e9ce96';ctx.font='22px Arial';ctx.fillText('F A N   D I A N',384,150);
  ctx.font='600 94px "Microsoft YaHei", sans-serif';ctx.fillText('健身',384,350);ctx.fillText('食谱',384,472);
  ctx.font='22px "Microsoft YaHei", sans-serif';ctx.fillText('好好练 · 也好好吃',384,570);
  ctx.beginPath();ctx.arc(384,740,86,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(384,740,67,0,Math.PI*2);ctx.stroke();
  ctx.font='24px Arial';ctx.fillText('90',384,739);ctx.font='16px Arial';ctx.fillText('RECIPES',384,764);
  ctx.font='18px "Microsoft YaHei", sans-serif';ctx.fillText('减脂 / 增肌 / 日常均衡',384,922);
  const coverTex=new THREE.CanvasTexture(coverCanvas);textures.push(coverTex);coverTex.colorSpace=THREE.SRGBColorSpace;
  const coverFace=new THREE.Mesh(new THREE.PlaneGeometry(W+.1,H+.12),new THREE.MeshStandardMaterial({map:coverTex,roughness:.82}));
  coverFace.position.set(W/2,0,.039);coverPivot.add(coverFace);
  box(.055,H+.1,.013,gold,.13,0,.044,coverPivot);

  function pageTexture(index:number){
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=768;
    const c=canvas.getContext('2d')!;
    c.fillStyle='#fff9e9';c.fillRect(0,0,512,768);
    c.fillStyle='#57705b';c.font='18px Arial';c.fillText('FAN DIAN / RECIPE NOTES',40,50);
    c.fillStyle='#263e30';c.font='bold 36px "Microsoft YaHei",sans-serif';
    const names=['咖喱鸡肉','番茄滑蛋'];c.fillText(names[index%2],40,115);
    c.fillStyle='#e9dec8';c.fillRect(40,155,432,310);
    c.fillStyle='#516747';c.font='20px "Microsoft YaHei",sans-serif';c.fillText(['高蛋白 · 好好吃','减脂控能 · 营养均衡','多一点新鲜蔬菜','为身体补充能量'][index%4],40,515);
    c.fillStyle='#b5ae9a';for(let i=0;i<5;i++)c.fillRect(40,552+i*26,i===4?260:410,3);
    c.fillStyle='#71816a';c.font='16px Arial';c.fillText(String(index+1).padStart(2,'0'),445,726);
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;textures.push(texture);
    const photo=new Image();photo.onload=()=>{if(disposed)return;const sw=Math.min(photo.width,photo.height*432/310),sh=sw*310/432;c.drawImage(photo,(photo.width-sw)/2,(photo.height-sh)/2,sw,sh,40,155,432,310);texture.needsUpdate=true;};
    photo.src=index%2?'/images/tomato-eggs.webp':'/images/chicken-curry.webp';
    return texture;
  }
  const sheets=Array.from({length:8},(_,index)=>{
    const geometry=new THREE.PlaneGeometry(W-.06,H-.05,24,2);geometry.translate(W/2,0,0);
    const front=pageTexture(index),back=pageTexture(index+1);back.repeat.x=-1;back.offset.x=1;
    const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({map:front,side:THREE.FrontSide,roughness:.94}));
    mesh.add(new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({map:back,side:THREE.BackSide,roughness:.94})));
    mesh.position.z=.131+(7-index)*.0015;book.add(mesh);return mesh;
  });
  const basePage=new THREE.Mesh(new THREE.PlaneGeometry(W-.06,H-.05),new THREE.MeshStandardMaterial({map:pageTexture(8),roughness:.94}));basePage.position.set(W/2,0,.123);book.add(basePage);

  const foodMaterials=new Map<string,THREE.MeshStandardMaterial>();
  const foodMat=(color:string)=>{if(!foodMaterials.has(color))foodMaterials.set(color,new THREE.MeshStandardMaterial({color,roughness:.55}));return foodMaterials.get(color)!;};
  function sphere(parent:THREE.Object3D,color:string,x:number,y:number,z:number,sx:number,sy=sx,sz=sx){
    const mesh=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),foodMat(color));mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);parent.add(mesh);return mesh;
  }
  function leaf(parent:THREE.Object3D,x:number,y:number,z:number,angle:number,scale=.5){
    const shape=new THREE.Shape();shape.moveTo(0,0);shape.bezierCurveTo(-.5,.35,-.35,.8,0,1.1);shape.bezierCurveTo(.35,.8,.5,.35,0,0);
    const mesh=new THREE.Mesh(new THREE.ShapeGeometry(shape,12),new THREE.MeshStandardMaterial({color:'#48852f',side:THREE.DoubleSide,roughness:.7}));
    mesh.scale.setScalar(scale);mesh.position.set(x,y,z);mesh.rotation.z=angle;mesh.rotation.x=.25;parent.add(mesh);return mesh;
  }
  function ingredient(type:number){
    const g=new THREE.Group();
    if(type===0){ // Lobed tomato with a star of leaves.
      sphere(g,'#d84421',0,0,0,.41,.36,.4);
      for(let i=0;i<5;i++){const a=i*Math.PI*2/5;leaf(g,0,.24,.19,a,.24);}
    }else if(type===1){ // Cut avocado, cream flesh and raised stone.
      sphere(g,'#345325',0,0,0,.36,.51,.19);sphere(g,'#c4d778',0,0,.09,.31,.45,.13);sphere(g,'#f0df9c',0,-.08,.17,.22,.29,.08);sphere(g,'#945b31',0,-.1,.24,.15,.17,.13);
    }else if(type===2){
      const stem=new THREE.Mesh(new THREE.CylinderGeometry(.1,.15,.46,12),foodMat('#8dab54'));stem.position.y=-.23;g.add(stem);
      for(let i=0;i<11;i++){const a=i*2.4,r=.23*Math.sqrt(i/11);sphere(g,i%2?'#407332':'#52813d',Math.cos(a)*r,.08+Math.sin(i)*.08,Math.sin(a)*r,.18);}
    }else if(type===3){
      sphere(g,'#f8eddb',0,0,0,.32,.42,.12);sphere(g,'#f6b426',0,-.045,.12,.18,.19,.055);
    }else if(type===4){
      const carrot=new THREE.Mesh(new THREE.ConeGeometry(.16,.85,24),foodMat('#ef8a2e'));carrot.rotation.z=Math.PI;g.add(carrot);
      for(let i=0;i<4;i++)leaf(g,0,.4,0,(i-1.5)*.4,.38);
    }else{
      leaf(g,-.1,-.25,0,-.55,.68);leaf(g,.1,-.2,.035,.65,.55);
    }
    return g;
  }
  const foods=Array.from({length:8},(_,i)=>{const g=ingredient(i%6);scene.add(g);return g;});
  // A translucent contact shadow anchors the otherwise floating book in the scene.
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=128;shadowCanvas.height=128;
  const sc=shadowCanvas.getContext('2d')!,gradient=sc.createRadialGradient(64,64,0,64,64,64);gradient.addColorStop(0,'#3f39284a');gradient.addColorStop(1,'#3f392800');sc.fillStyle=gradient;sc.fillRect(0,0,128,128);
  const shadowTex=new THREE.CanvasTexture(shadowCanvas);textures.push(shadowTex);
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(5,1.2),new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));shadow.position.set(0,-2,-1);scene.add(shadow);
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let isReduced=reduced.matches,open=false,paused=false,progress=0,orbitTime=0,last=0,drawnProgress=-1;
  const pointer=new THREE.Vector2();
  function resize(){const {width,height}=host.getBoundingClientRect();if(!width||!height)return;renderer.setSize(width,height);camera.aspect=width/height;camera.position.z=camera.aspect<1?14:10.8;camera.fov=camera.aspect<.7?43:35;camera.updateProjectionMatrix();}
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  const move=(event:PointerEvent)=>{if(event.pointerType==='touch')return;const r=host.getBoundingClientRect();pointer.set((event.clientX-r.left)/r.width-.5,(event.clientY-r.top)/r.height-.5);};
  const leave=()=>pointer.set(0,0);
  host.parentElement?.addEventListener('pointermove',move);host.parentElement?.addEventListener('pointerleave',leave);
  function frame(now:number){
    if(disposed)return;
    const dt=Math.min((now-(last||now))/1000,.05);last=now;
    if(!paused&&!isReduced)orbitTime+=dt;
    progress=isReduced?(open?1:0):THREE.MathUtils.damp(progress,open?1:0,open?2.3:5.5,dt);
    const coverAngle=-Math.PI*.995*ease(progress/.3);coverPivot.rotation.y=coverAngle;
    book.position.x=THREE.MathUtils.lerp(-W/2,0,ease(progress/.45));
    book.position.y=isReduced?0:Math.sin(orbitTime*.75)*.07;
    const lean=isReduced?0:1;
    book.rotation.y=THREE.MathUtils.damp(book.rotation.y,-.22+pointer.x*.18*lean,4,dt);
    book.rotation.x=THREE.MathUtils.damp(book.rotation.x,-.2+pointer.y*.12*lean,4,dt);
    if(Math.abs(progress-drawnProgress)>.000001)for(let i=0;i<sheets.length;i++){
      const sheet=sheets[i],turn=ease((progress-.23-i*.073)/.14),angle=-Math.PI*.965*turn;
      const positions=sheet.geometry.attributes.position;
      for(let v=0;v<positions.count;v++){
        const u=(v%25)/24,x=.03+u*(W-.06);
        const bend=Math.sin(Math.PI*turn)*Math.sin(u*Math.PI)*.38;
        positions.setX(v,Math.cos(angle)*x);positions.setZ(v,-Math.sin(angle)*x+bend);
      }
      positions.needsUpdate=true;sheet.geometry.computeVertexNormals();
    }
    drawnProgress=progress;
    foods.forEach((food,i)=>{
      const a=i*Math.PI*2/foods.length+orbitTime*.27;
      food.position.set(Math.cos(a)*3.12,Math.sin(a)*1.26+.18,Math.sin(a)*2.05-.45);
      food.rotation.set(Math.sin(a)*.18,Math.sin(orbitTime*.4+i)*.28,a*.25+i*.7);
      food.scale.setScalar(i===2?.85:1);
    });
    camera.position.x=THREE.MathUtils.damp(camera.position.x,pointer.x*.28*lean,3,dt);camera.lookAt(0,0,0);
    renderer.render(scene,camera);
  }
  function visibility(){last=0;renderer.setAnimationLoop(document.hidden?null:frame);}
  const motionChange=()=>{isReduced=reduced.matches;};
  reduced.addEventListener('change',motionChange);document.addEventListener('visibilitychange',visibility);visibility();
  return {setOpen:value=>{open=value;},setPaused:value=>{paused=value;},dispose:()=>{
    disposed=true;renderer.setAnimationLoop(null);observer.disconnect();document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',motionChange);
    host.parentElement?.removeEventListener('pointermove',move);host.parentElement?.removeEventListener('pointerleave',leave);
    const geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>();
    scene.traverse(object=>{if(object instanceof THREE.Mesh){geometries.add(object.geometry);(Array.isArray(object.material)?object.material:[object.material]).forEach(m=>materials.add(m));}});
    geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());renderer.dispose();renderer.domElement.remove();
  }};
}
