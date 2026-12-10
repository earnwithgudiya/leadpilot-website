/* LeadPilot 3D hero scene — loaded separately; gracefully degrades without WebGL/CDN */
(()=>{
 'use strict';
 const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const host=document.querySelector('.hero-visual');
 if(!host||host.dataset.lp3d==='ready')return;
 host.dataset.lp3d='ready';
 const canvas=document.createElement('canvas');canvas.className='lp-three-canvas';canvas.setAttribute('aria-hidden','true');host.prepend(canvas);
 const fallback=()=>{canvas.style.display='none';host.classList.add('lp-3d-fallback');};
 const load=()=>new Promise((resolve,reject)=>{
   if(window.THREE)return resolve(window.THREE);
   const tag=document.createElement('script');tag.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';tag.onload=()=>window.THREE?resolve(window.THREE):reject(new Error('Three.js unavailable'));tag.onerror=reject;document.head.appendChild(tag);
 });
 load().then(THREE=>{
   let renderer,scene,camera,orb,ringA,ringB,frame=0,raf=0,visible=true;
   try{
     renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
     renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(host.clientWidth,host.clientHeight,false);
     renderer.setClearColor(0x000000,0);renderer.outputEncoding=THREE.sRGBEncoding;
     scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(38,host.clientWidth/host.clientHeight,.1,100);camera.position.set(0,0,9);
     scene.add(new THREE.AmbientLight(0x9c9cff,.9));
     const key=new THREE.PointLight(0x9b78ff,2.1,18);key.position.set(3,3,5);scene.add(key);
     const cyan=new THREE.PointLight(0x42d9e8,1.8,16);cyan.position.set(-4,-2,3);scene.add(cyan);
     const group=new THREE.Group();scene.add(group);
     const sphere=new THREE.Mesh(new THREE.IcosahedronGeometry(1.05,2),new THREE.MeshStandardMaterial({color:0x9b78ff,metalness:.58,roughness:.22,emissive:0x38216f,emissiveIntensity:.8,wireframe:false}));orb=sphere;group.add(sphere);
     const wire=new THREE.Mesh(new THREE.IcosahedronGeometry(1.18,1),new THREE.MeshBasicMaterial({color:0x6de4ee,wireframe:true,transparent:true,opacity:.45}));group.add(wire);
     ringA=new THREE.Mesh(new THREE.TorusGeometry(1.62,.018,8,120),new THREE.MeshBasicMaterial({color:0x42d9e8,transparent:true,opacity:.8}));ringA.rotation.set(.9,.25,.25);group.add(ringA);
     ringB=new THREE.Mesh(new THREE.TorusGeometry(1.9,.012,8,120),new THREE.MeshBasicMaterial({color:0xe879f9,transparent:true,opacity:.65}));ringB.rotation.set(1.2,-.5,.7);group.add(ringB);
     const nodes=new THREE.Group();group.add(nodes);
     for(let i=0;i<18;i++){const a=i/18*Math.PI*2;const m=new THREE.Mesh(new THREE.SphereGeometry(.045+(i%3)*.012,10,8),new THREE.MeshBasicMaterial({color:i%3===0?0xe879f9:0x65e4ee}));m.position.set(Math.cos(a)*2.25,Math.sin(a)*1.55,(i%4-1.5)*.16);nodes.add(m);}
     const stars=new THREE.BufferGeometry(),pts=[];for(let i=0;i<100;i++)pts.push((Math.random()-.5)*9,(Math.random()-.5)*6,(Math.random()-.5)*2-1);
     stars.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));scene.add(new THREE.Points(stars,new THREE.PointsMaterial({color:0xa9a0ff,size:.025,transparent:true,opacity:.65})));
     const resize=()=>{const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};
     const ro=new ResizeObserver(resize);ro.observe(host);
     const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible&&!reduce)animate();});io.observe(host);
     const animate=()=>{if(raf||!visible||reduce)return;const tick=()=>{raf=0;if(!visible)return;frame+=.006;group.rotation.y=Math.sin(frame*.55)*.25;group.rotation.x=Math.cos(frame*.4)*.12;orb.scale.setScalar(1+Math.sin(frame*1.6)*.035);ringA.rotation.z+=.0025;ringB.rotation.x+=.0017;renderer.render(scene,camera);raf=requestAnimationFrame(tick);};raf=requestAnimationFrame(tick);};
     if(!reduce)animate();else renderer.render(scene,camera);
     document.addEventListener('visibilitychange',()=>{if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0;}else animate();});
     host.classList.add('lp-3d-ready');
   }catch(e){fallback();}
 }).catch(fallback);
})();
