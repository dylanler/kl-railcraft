import * as T from 'three'
import {finish} from './surfaces'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export const pi = Math.PI
let seed = 51
export function reseed(s: number) { seed = s }
export function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
export const pick = <V>(a: V[]) => a[Math.floor(random() * a.length)]
export const V = (x = 0,y = 0,z = 0) => new T.Vector3(x,y,z)
export type Paint = string | number | T.Material
export const matte = finish(new T.MeshStandardMaterial({roughness:.94}),'plaster',.23)
export const metal = finish(new T.MeshStandardMaterial({metalness:.75, roughness:.37}),'steel',.064)
export const satin = finish(new T.MeshStandardMaterial({metalness:.23, roughness:.33}),'enamel',.036)
export const light = new T.MeshBasicMaterial({color:new T.Color(2.33,2.33,2.33)})
const mats = new Map<string,T.Material>()
const geometries = new Map<string,T.BufferGeometry>()
function geo(key:string, fn:()=>T.BufferGeometry) {
  if (!geometries.has(key)) geometries.set(key,fn())
  return geometries.get(key)!
}
export function paint(color:Paint, base:T.Material = matte) {
  if (color instanceof T.Material) return color
  const key = color + '.' + base.uuid
  if (!mats.has(key)) {
    const m = base.clone() as T.MeshStandardMaterial
    m.color.set(color)
    m.userData.base = base
    mats.set(key,m)
  }
  return mats.get(key)!
}
export const glow = (color:Paint) => paint(color,light)
export const steel = (color:Paint) => paint(color,metal)
export const gloss = (color:Paint) => paint(color,satin)
export function group(root:T.Object3D,x=0,y=0,z=0,angle=0) {
  const g = new T.Group()
  g.position.set(x,y,z)
  g.rotation.y=angle
  root.add(g)
  return g
}
export function mesh(root:T.Object3D, geometry:T.BufferGeometry, m:Paint,x=0,y=0,z=0) {
  const obj = new T.Mesh(geometry,paint(m))
  obj.position.set(x,y,z)
  root.add(obj)
  return obj
}
const cube = new T.BoxGeometry()
const face = new T.PlaneGeometry()
export function box(r:T.Object3D,m:Paint,x:number,y:number,z:number,w:number,h:number,d:number,round=0) {
  const geom = round ? geo([w,h,d,round].join(),()=>new RoundedBoxGeometry(w,h,d,1,round)) : cube
  const obj=mesh(r,geom,m,x,y,z)
  if(!round) obj.scale.set(w,h,d)
  return obj
}
export function plane(r:T.Object3D,m:Paint,x:number,y:number,z:number,w:number,h:number,angle=0) {
  const obj=mesh(r,face,m,x,y,z)
  obj.scale.set(w,h,1)
  obj.rotation.y=angle
  return obj
}
export function flat(r:T.Object3D,m:Paint,x:number,y:number,z:number,w:number,d:number) {
  const obj=plane(r,m,x,y,z,w,d)
  obj.rotation.x=-pi/2
  return obj
}
export function cyl(r:T.Object3D,m:Paint,x:number,y:number,z:number,radius:number,h:number,top=1,n=12) {
  const obj=mesh(r,geo('c'+[n,top].join(),()=>new T.CylinderGeometry(top,1,1,n)),m,x,y,z)
  obj.scale.set(radius,h,radius)
  return obj
}
export function rod(r:T.Object3D,m:Paint,a:T.Vector3,b:T.Vector3,radius:number,n=6) {
  const mid = a.clone().lerp(b,.5)
  const obj=cyl(r,m,mid.x,mid.y,mid.z,radius,a.distanceTo(b),1,n)
  obj.quaternion.setFromUnitVectors(V(0,1),b.clone().sub(a).normalize())
  return obj
}
export function ball(r:T.Object3D,m:Paint,x:number,y:number,z:number,w:number,h=w,d=w,detail=1) {
  const obj=mesh(r,geo('s'+detail,()=>new T.IcosahedronGeometry(1,detail)),m,x,y,z)
  obj.scale.set(w,h,d)
  return obj
}
export function texture(w:number,h:number,draw:(c:CanvasRenderingContext2D)=>void) {
  const canvas = document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  draw(canvas.getContext('2d',{willReadFrequently:true})!)
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=2
  return tex
}
export function printed(key:string,make:()=>T.Texture,lit=false) {
  if (!mats.has(key)) {
    const map=make()
    mats.set(key,lit ? new T.MeshBasicMaterial({map,color:new T.Color(1.38,1.38,1.38)}) :
      finish(new T.MeshStandardMaterial({map,roughness:.78}),key==='limestone'?'stone':'wood',key==='limestone'?.85:.16))
  }
  return mats.get(key)!
}
export function sign(r:T.Object3D,label:string,bg:string,ink:string,x:number,y:number,z:number,w:number,h:number,angle=0) {
  const mat=printed(label+bg+ink,()=>texture(512,112,c=>{
    c.fillStyle=bg;c.fillRect(0,0,512,112)
    c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle'
    c.font='bold 78px Arial, sans-serif'
    c.shadowBlur=3;c.shadowColor=ink
    c.fillText(label,256,61,478)
  }),true)
  return plane(r,mat,x,y,z,w,h,angle)
}
function gradient(stops:number[]) {
  return texture(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    stops.forEach((a,i)=>g.addColorStop(i/(stops.length-1),'rgba(255,255,255,'+a+')'))
    c.fillStyle=g;c.fillRect(0,0,128,128)
  })
}
const diffuse=gradient([1,.85,.62,.42,.23,.1,.025,0])
const shadow = new T.MeshBasicMaterial({map:diffuse,transparent:true,depthWrite:false,color:0x110d10,opacity:.83})
const halo = new T.MeshBasicMaterial({map:gradient([1,.56,.23,.115,.065,.03,.01,0]),transparent:true,depthWrite:false,blending:T.AdditiveBlending})
const spillMat=new T.MeshBasicMaterial({map:diffuse,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.47})
halo.onBeforeCompile=(shader)=>{
  shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
    #ifdef USE_INSTANCING
    mat4 inst = instanceMatrix;
    #else
    mat4 inst = mat4(1.);
    #endif
    vec4 mvPosition = modelViewMatrix * inst * vec4(0.,0.,0.,1.);
    mvPosition.xy += position.xy * vec2(length(inst[0].xyz),length(inst[1].xyz));
    gl_Position = projectionMatrix * mvPosition;
  `)
}
export function shade(r:T.Object3D,x:number,z:number,w:number,d:number,y=.014) { return flat(r,shadow,x,y,z,w,d) }
export function flare(r:T.Object3D,x:number,y:number,z:number,size:number,col:Paint=0xffac4e) {
  return plane(r,paint(col,halo),x,y,z,size,size)
}
export function pool(r:T.Object3D,x:number,z:number,w:number,d:number,col:Paint=0xff9638,y=.035) {
  return flat(r,paint(col,spillMat),x,y,z,w,d)
}

// Flatten static components into GPU batches. Keep moving assemblies separate.
export function batch(root:T.Group) {
  const entries = new Map<string,{geo:T.BufferGeometry,mat:T.Material,items:{matrix:T.Matrix4,color:T.Color}[]}>()
  root.updateWorldMatrix(true,true)
  const inverse=root.matrixWorld.clone().invert()
  root.traverse(obj=>{
    if (!(obj instanceof T.Mesh)) return
    const m=obj.material
    const base=m.userData.base || m
    const key=obj.geometry.id+'-'+base.id
    if(!entries.has(key))entries.set(key,{geo:obj.geometry,mat:base,items:[]})
    entries.get(key)!.items.push({matrix:inverse.clone().multiply(obj.matrixWorld),color:m.userData.base?m.color:new T.Color()})
  })
  root.clear()
  const singles = new Map<T.Material,T.BufferGeometry[]>()
  for(const {geo,mat,items} of entries.values()) {
    if(items.length<4 && !mat.transparent && !mat.userData.dynamic && (mat===light || mat===matte || mat===metal || mat===satin)) {
      if(!singles.has(mat)) singles.set(mat,[])
      for (const {matrix,color} of items) {
        const g=geo.index?geo.toNonIndexed():geo.clone()
        g.applyMatrix4(matrix)
        const a=new Float32Array(g.attributes.position.count*3)
        for(let i=0;i<a.length;i+=3)color.toArray(a,i)
        g.setAttribute('color',new T.BufferAttribute(a,3))
        singles.get(mat)!.push(g)
      }
    } else {
      const b=new T.InstancedMesh(geo,mat,items.length)
      items.forEach((v,i)=>{ b.setMatrixAt(i,v.matrix);b.setColorAt(i,v.color) })
      b.castShadow = !(mat instanceof T.MeshBasicMaterial) && !mat.transparent && geo!==face
      b.receiveShadow = !mat.transparent
      b.frustumCulled=true
      root.add(b)
    }
  }
  for (const [mat,gs] of singles) {
    const m=mat.clone() as T.MeshStandardMaterial
    m.vertexColors=true
    const obj=mesh(root,mergeGeometries(gs),m)
    obj.userData.merged=true
    obj.castShadow=mat!==light
    obj.receiveShadow=true
  }
  return root
}
export function disposeGroup(group:T.Group){
  group.traverse(o=>{
    if(o instanceof T.InstancedMesh) {o.dispose(); if(o.geometry.userData.owned)o.geometry.dispose()}
    if(o instanceof T.Mesh && o.userData.merged) {o.geometry.dispose();o.material.dispose()}
  })
  group.removeFromParent()
}
