import * as T from 'three'
import {finish} from './surfaces'
import {V,pi,box,flat,mesh,texture,printed,steel,random,pick,gloss,rod,group,shade} from './kit'
import {sample, type Track} from './trains'

function noise(c:CanvasRenderingContext2D,base:number[],amount:number){
  const {width:w,height:h}=c.canvas,im=c.createImageData(w,h)
  for(let p=0;p<im.data.length;p+=4){
    const v=(random()-.5)*amount
    for(let i=0;i<3;i++)im.data[p+i]=base[i]+v+random()*5
    im.data[p+3]=255
  }
  c.putImageData(im,0,0)
}
function woodTex(){
  return texture(1024,512,c=>{
    noise(c,[133,75,43],30)
    for(let j=0;j<3400;j++){
      const y=random()*512,x=random()*1536-512,a=random()*9
      c.strokeStyle=random()<.41?'#fbc99022':'#300b021f'
      c.lineWidth=.4+random()*1.2
      c.beginPath()
      for(let i=0;i<540;i+=8)c.lineTo(x+i,y+a*Math.sin(i/130+y*.03))
      c.stroke()
    }
    for(let i=0;i<4;i++){
      c.fillStyle='#281311';c.fillRect(0,i*128,1024,2)
      c.fillStyle='#ffc77b';c.fillRect(0,i*128+2,1024,1)
    }
  })
}
function repeating(tex:T.Texture,w:number,h:number){
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.repeat.set(w,h)
  return tex
}
export const road=new T.MeshStandardMaterial({
  map:repeating(texture(512,512,c=>noise(c,[62,65,68],53)),6,1),roughness:.76
})
export const groundMat=new T.MeshStandardMaterial({
  map:repeating(texture(512,512,c=>{
    noise(c,[83,94,54],78)
    for(let i=0;i<11000;i++){
      c.fillStyle=pick(['#42392880','#28271f91','#6c79378c','#bcc05a80'])
      c.fillRect(random()*512,random()*512,random()*3,random()*6)
    }
  }),8,5),roughness:.91
})
finish(groundMat,'stone',.68,17,11)
finish(road,'paving',.48,6,1)
const ballast=new T.MeshStandardMaterial({map:repeating(texture(512,256,c=>{
  noise(c,[73,65,59],64)
  for(let i=0;i<7700;i++){
    const x=random()*512,y=random()*256,s=1.1+random()*3
    c.fillStyle='#292328';c.fillRect(x-1,y+1,s*1.7,s*1.7)
    c.beginPath();c.moveTo(x,y);c.lineTo(x+s*1.48,y-.31*s);c.lineTo(x+s*1.97,y+s);c.lineTo(x+.84*s,y+s*1.61);c.lineTo(x-.2*s,y+s)
    c.fillStyle=pick(['#b6a996','#655b57','#857568','#b4aba5','#77665c','#57565b','#86786b'])
    c.fill()
  }
}),23,1),roughness:.93})

finish(ballast,'stone',.93,42,1)

export function board(r:T.Group) {
  const table=printed('desk',()=>repeating(woodTex(),3,5))
  box(r,table,0,-1.1,0,78,.7,48)
  box(r,0x392219,0,-.403,0,34.2,.633,22.2,.135)
  box(r,printed('frame',woodTex),0,-.382,0,34.18,.527,22.18,.094)
  box(r,steel(0xc19046),0,-.122,0,34.09,.043,22.09)
  box(r,groundMat,0,-.062,0,34,.119,22)
  shade(r,0,0,54,41,-.744)
  for(const x of [-16.3,16.3])for(const z of [-10.3,10.3])box(r,steel(0x947040),x,-.09,z,1.46,.14,1.46)
}
// Sweep a profile around the track so railheads and shoulders stay continuous.
function sweep(r:T.Group,path:Track,profile:number[][],m:T.Material) {
  const count=Math.ceil(path.getLength()*6),ps=[],uv=[],ids=[],n=profile.length
  for(let j=0;j<=count;j++){
    const u=j/count,pos=path.getPointAt(u),dir=path.getTangentAt(u)
    for(let k=0;k<n;k++){
      const [w,h]=profile[k]
      ps.push(pos.x-dir.z*w,h,pos.z+dir.x*w)
      uv.push(u,k/(n-1))
      const a=j*n+k
      if(k<n-1&&j<count)ids.push(a,a+1,a+n,a+n,a+1,a+n+1)
    }
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(ps,3))
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geom.setIndex(ids);geom.computeVertexNormals();geom.userData.owned=true
  mesh(r,geom,m)
}
export function rails(r:T.Group,path:Track,mono=false,extra=false) {
  if(mono) {
    sweep(r,path,[[-.35,0],[-.35,.66],[.35,.66],[.35,0]],gloss(0x818386))
    sweep(r,path,[[-.37,.47],[-.37,.61],[.37,.61],[.37,.47]],steel(0xcadbe0))
    return
  }
  sweep(r,path,[[-1.07,.005],[-.78,.097],[.78,.097],[1.07,.005]],ballast)
  for(const s of [-1,1]){
    const a=s*.385
    sweep(r,path,[[a-.057,.15],[a-.057,.169],[a-.017,.169],[a-.017,.21],[a+.017,.21],[a+.017,.169],[a+.057,.169],[a+.057,.15]],steel(0x795344))
    sweep(r,path,[[a-.036,.202],[a-.036,.233],[a+.036,.233],[a+.036,.202]],steel(0xd9d2c7))
  }
  const l=path.getLength(),ties=Math.ceil(l/.265)
  for(let j=0;j<ties;j++){
    const {pos,rot}=sample(path,j/ties*l)
    const g=group(r,pos.x,0,pos.z,rot)
    box(g,pick([0x483120,0x503529,0x614134,0x3d2b26]),0,.121,0,.144,.074,1.359)
    for(const s of [-1,1]){
      box(g,steel(0x493c34),0,.171,s*.468,.071,.047,.055)
      if(!extra && pos.z>3)for(let k=0;k<6;k++) {
        const n=.015+random()*.052
        box(g,pick([0x88776a,0xa39b88,0x695955,0x48413c]),random()*.23,.035+random()*.032,s*(.74+.34*random()),n,n,n*1.31).rotation.set(random(),random(),.2)
      }
    }
  }
}
const lane=0xece2c4
export function street(r:T.Group,x:number,z:number,angle=0,length=22,width=2.1,walk=true) {
  const g=group(r,x,0,z,angle)
  box(g,road,0,.006,0,length,.018,width)
  for(let j=-length/2+.45;j<length/2;j+=.85)flat(g,lane,j,.018,0,.48,.033)
  for(const s of [-1,1]){
    flat(g,0xe2b853,0,.019,s*(width/2-.079),length,.023)
    if(walk){
      box(g,0x91877c,0,.051,s*(width/2+.213),length,.106,.426)
      for(let j=.203;j<length;j+=.406)box(g,(j%.812>.406?0x353839:0xe0d6c5),j-length/2,.05,s*(width/2+.013),.402,.109,.07)
    }
  }
  return g
}
export function crossing(r:T.Group,z:number) {
  const g=street(r,7.91,5.72,pi/2,10.45,2.09,false)
  for(const s of [-1,1]){
    for(let j=0;j<8;j++)flat(g,lane,1.68*s,.023,-.805+.23*j,.44,.116)
    const y=z-5.72
    box(r,road,7.91,.105,z+s*.718,2.14,.194,.535).rotation.x=s*.12
    box(r,road,7.91,.11,z,2.14,.205,.663)
    box(r,0xe5dcd0,7.91,.023,z+s*1.565,1.91,.018,.051)
    const a=group(r,7.91+s*1.16,0,z+s*1.25)
    box(a,0xf6b424,0,.269,0,.206,.531,.205)
    rod(a,0x3b3733,V(0,.523),V(-s*1.926,.532),.044)
    for(let j=0;j<10;j++)box(a,j%2?0xf92e16:lane,-s*(.093+j*.19),.534,0,.189,.087,.079)
  }
}
