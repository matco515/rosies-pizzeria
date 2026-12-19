import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const clamp=x=>Math.min(1,Math.max(0,x)), S=x=>clamp(x)**2*(3-2*clamp(x))
export function form(profile,segments=144,noise=.02){
 const pos=[],uv=[],faces=[]
 profile.forEach(([r,z],j)=>{
 for(let i=0;i<=segments;i++){
 const a=i*2*Math.PI/segments,w=Math.sin(7*a)+.42*Math.cos(17*a)+.22*Math.sin(39*a),q=r*(1+w*noise);
 pos.push(q*Math.cos(a),q*Math.sin(a),z+w*noise*r*r)
 uv.push(.5+.467*r*Math.cos(a),.5+.467*r*Math.sin(a))
 let n=j*(segments+1)+i
 if(i&&j)faces.push(n-segments-2,n-1,n,n-segments-2,n,n-segments-1)
 }})
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(faces);geo.computeVertexNormals();return geo
}
export function stage(host,images,cups){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true}), scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.1,30)
 camera.position.z=4.35
 renderer.setPixelRatio(Math.min(1.75,devicePixelRatio));renderer.setSize(660,660,false)
 const canvas=renderer.domElement;host.append(canvas)
 const root=new T.Group(),pie=new T.Group();scene.add(root);root.add(pie)
 scene.add(new T.HemisphereLight(0xfff8ed,0xffdcc2,1.62))
 const key=new T.DirectionalLight(0xfff5e3,1.94);key.position.set(-3,4,6);scene.add(key)
 const rim=new T.DirectionalLight(0xffb56a,1.2);rim.position.set(2,3,-2);scene.add(rim)
 let current=4,index=0,spun=0,tilt=0,drag=null,custom=null
 const maps=cups.map(im=>{let t=new T.Texture(im);t.colorSpace=T.SRGBColorSpace;return t})
 const tex=images.map(im=>{let t=new T.Texture(im);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t})
 const body=form([[0,0],[.4,.01],[.8,.02],[.86,.04],[.91,.09],[.95,.1],[.98,.075],[1,.01],[.985,-.062],[.92,-.093],[0,-.095]])
 const surfaces=tex.map((t,i)=>{const mesh=new T.Mesh(body,new T.MeshStandardMaterial({map:t,roughness:.72,transparent:true,side:T.FrontSide,alphaTest:.018}));mesh.renderOrder=i;mesh.position.z=i*.004;pie.add(mesh);return mesh})
 const half=new T.Plane(new T.Vector3(1,0,0),0);renderer.localClippingEnabled=true
 const cheese=new T.SphereGeometry(1,16,10),cup=form([[0,0],[.55,.02],[.78,.05],[.91,.19],[1,.29],[1,.16],[.92,-.07],[0,-.1]],32,.052)
 const leaf=new T.SphereGeometry(1,20,16),V=leaf.attributes.position
 for(let i=0;i<V.count;i++){let x=V.getX(i),y=V.getY(i);V.setXYZ(i,x*(1-.5*Math.abs(y)),y,V.getZ(i)*.13+.32*x*x+.32*y*y)}
 leaf.computeVertexNormals()
 const ingredients=[]
 for(let i=0;i<44;i++){
 let j=i%22,a=j*2.4+(i<22?.91:0),r=.75*Math.sqrt((j+.33)/22)
 const mat=new T.MeshStandardMaterial({roughness:.47,side:T.DoubleSide})
 const m=new T.Mesh(cheese,mat);m.position.set(Math.cos(a)*r,Math.sin(a)*r,.04);pie.add(m);ingredients.push(m)
 }
 function draw(p=current,id=index){
 current=p;index=id;if(p<3.12)return
 root.rotation.set(-.56+.34*S((p-5)/2)+tilt,.08*Math.sin(p*3),spun+.32*(p-5),'YXZ')
 let bake=S((p-6.24)/.61),sauce=S((p-4.04)/.82)
 pie.visible=!(custom&&p>6.6);if(custom)custom.visible=!pie.visible
 surfaces.forEach((m,i)=>{
 let opacity=[1,sauce,id===1?0:bake,id===0?0:bake][i]
 m.visible=opacity>.001;m.material.opacity=opacity
 if(i===3){half.set(new T.Vector3(1,0,0),0).applyMatrix4(new T.Matrix4().makeRotationFromEuler(root.rotation));m.material.clippingPlanes=id===2?[half]:null}
 })
 ingredients.forEach((m,i)=>{
 let f=S((p-5-.014*i)*3.1),white=i<22,green=!white&&(id===1||id===2&&m.position.x>0)
 m.visible=f>0&&bake<.96&&(!green||i%3!==0);if(!m.visible)return
 m.geometry=white?cheese:green?leaf:cup
 const map=white||green?null:maps[i%3]
 if(m.material.map!==map){m.material.map=map;m.material.needsUpdate=true}
 m.material.roughness=map?.34:.62
 m.material.color.set(white?0xfff0ce:green?0x498327:0xffeee0)
 m.position.z=(white?.051:.104)+.84*(1-f)**2
 m.rotation.set((1-f)*4,(1-f)*3,i*1.7)
 if(white)m.scale.set(.109,.128,.032);else if(green)m.scale.set(.069,.135,.082);else m.scale.setScalar(.119)
 m.scale.multiplyScalar(Math.min(1,f*4)*(1-bake))
 })
 renderer.render(scene,camera)
 }
 Promise.all([...images,...cups].map(i=>i.decode())).then(()=>{;[...tex,...maps].forEach(t=>t.needsUpdate=true);draw();host.classList.add('ready')}).catch(()=>canvas.remove())
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,spun,tilt];canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(drag){spun=drag[2]+(e.clientX-drag[0])*.014;tilt=Math.max(-.72,Math.min(.7,drag[3]+(e.clientY-drag[1])*.009));draw()}}
 canvas.onlostpointercapture=()=>drag=null
 canvas.ondblclick=()=>{spun=tilt=0;draw()}
 canvas.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();e.stopPropagation();spun+=e.key==='ArrowLeft'?-.25:.25;draw()}}
 canvas.tabIndex=0;canvas.setAttribute('aria-label','Rotate pizza by dragging or using arrow keys')
 return {draw,async load(file){
 if(!file){custom=null;root.clear();root.add(pie);draw();return}
 const data=await file.arrayBuffer(),view=new DataView(data)
 if(view.getUint32(0,true)!==0x46546c67)throw Error()
 const info=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,view.getUint32(12,true))))
 if([...(info.buffers||[]),...(info.images||[])].some(v=>v.uri&&!v.uri.startsWith('data:')))throw Error()
 const gltf=await new GLTFLoader().parseAsync(data,'')
 const obj=gltf.scene;obj.rotation.x=Math.PI/2
 const box=new T.Box3().setFromObject(obj),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3())
 const factor=1.88/Math.max(size.x,size.y,size.z);if(!isFinite(factor))throw Error()
 obj.scale.multiplyScalar(factor);obj.position.sub(center.multiplyScalar(factor));root.clear();root.add(pie,obj);custom=obj;spun=tilt=0;draw()
 }}
}
