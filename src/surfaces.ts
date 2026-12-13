import * as T from 'three'

// Separate the material noise from the world seed. Cooling the metal or
// regenerating a map must never move a tree or change a passenger.
export function dice(seed:number) {
  return () => {
    seed = (Math.imul(1664525,seed)+1013904223) >>> 0
    return seed / 4294967296
  }
}

// Periodic value noise. Periods are powers of two so the last texel
// interpolates back to the first and the derivatives also tile.
export function noiseField(size:number,seed:number) {
  const random=dice(seed)
  const base=Float32Array.from({length:size*size},random)
  const mask=size-1
  return (u:number,v:number) => {
    const x=Math.floor(u),y=Math.floor(v)
    const a=(x&mask),b=((x+1)&mask),c=(y&mask)*size,d=((y+1)&mask)*size
    const dx=u-x,dy=v-y
    const s=dx*dx*(3-2*dx),t=dy*dy*(3-2*dy)
    return (base[a+c]*(1-s)+base[b+c]*s)*(1-t)+(base[a+d]*(1-s)+base[b+d]*s)*t
  }
}

function canvasMap(size:number,color=false){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  const ctx=canvas.getContext('2d')!
  const map=new T.CanvasTexture(canvas)
  if(color)map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=1
  return {map,ctx,img:ctx.createImageData(size,size)}
}

export type Finish='plaster'|'steel'|'enamel'|'stone'|'wood'|'leaf'|'paving'
function makeGrain(kind:Finish){
  const n=256,random=dice(72),f=noiseField(32,930)
  const albedo=canvasMap(n,true),detail=canvasMap(n)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const k=(x+n*y)*4,grain=random()-.5
    const wash=f(x/8,y/8)-.5,grit=f(x/2,y/2)-.5
    const brush=f(x/64,y/1.6)-.5
    let h=grain*.46+grit*.41+wash*.3
    let range=34,rough=221
    if(kind==='steel'){h=brush*.63+grain*.26;range=23;rough=198}
    if(kind==='enamel'){h=grain*.44+grit*.29;range=10;rough=218}
    if(kind==='wood'){h=brush+grit*.27;range=39}
    if(kind==='stone'||kind==='paving'){h+=grit*.32+wash*.37;range=53}
    if(kind==='leaf'){h=grain*.3+grit*.76+wash*.51;range=47}
    const v=255-range*.34+h*range
    albedo.img.data.set([v,v,v,255],k)
    // R = micro height, G = roughness. Sample both from one linear texture.
    detail.img.data.set([126+h*195,rough+68*h,0,255],k)
  }
  for(const t of [albedo,detail])t.ctx.putImageData(t.img,0,0)
  return {albedo:albedo.map,detail:detail.map}
}
const grains=new Map<Finish,ReturnType<typeof makeGrain>>()
export function finish(m:T.MeshStandardMaterial,kind:Finish,strength:number,repeatX=1,repeatY=1) {
  if(!grains.has(kind))grains.set(kind,makeGrain(kind))
  const {albedo,detail}=grains.get(kind)!
  if(!m.map)m.map=albedo
  const map=(repeatX===1&&repeatY===1)?detail:detail.clone()
  map.repeat.set(repeatX,repeatY)
  m.bumpMap=m.roughnessMap=map
  m.bumpScale=strength
  return m
}
