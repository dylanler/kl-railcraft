import * as T from 'three'
import {dice} from './surfaces'
import {V, group,pi,box,cyl,plane,rod,sign,texture,printed,glow,steel,gloss,shade,pool,flare,mesh,batch,reseed,random} from './kit'

export const trains = [
  {name:'RapidKL LRT',line:'Kelana Jaya Line',logo:'rapidKL',dest:'KJ  •  KLCC',color:0xe4ebec,belt:0x1341a6,trim:0xf21b2e,accent:0x112c68,speed:80},
  {name:'KL Monorail',line:'Monorail Line',logo:'rapidKL',dest:'MR  •  BUKIT BINTANG',color:0xe1edea,belt:0x00b9ac,trim:0x007979,accent:0x1a444c,speed:70},
  {name:'ETS Intercity',line:'KTM Intercity',logo:'ETS   KTM',dest:'ETS  •  IPOH',color:0xe6ecf1,belt:0x182b54,trim:0xf4ae26,accent:0x102344,speed:160},
  {name:'KLIA Ekspres',line:'Airport Rail Link',logo:'KLIA ekspres',dest:'KLIA  •  TERMINAL 1',color:0xf1eef5,belt:0x702da1,trim:0xe13389,accent:0x3a215a,speed:160},
]
export const carSpacing=4.36
export const railY=.233
export const start=4.81
export function route(index:number) {
  const points = [[-14,0],[-13,4.1],[-10,6],[-5,6.38],[0,6.17],[5.7,7.59],[10,7.35],[13.55,4.5],[14,.3],[13.5,-4],[10,-6.9],[4,-7.4],[-4,-7.4],[-10,-6.95],[-13.4,-4.4]]
  const curve=new T.CatmullRomCurve3(points.map(([x,z])=>V(x,0,z+(index===1?-.25:0))),true)
  curve.arcLengthDivisions=1500
  return curve
}
export type Track=ReturnType<typeof route>
export function sample(path:Track,d:number) {
  const u=T.MathUtils.euclideanModulo(d,path.getLength())/path.getLength()
  const pos=path.getPointAt(u)
  const dir=path.getTangentAt(u)
  return {pos,dir,rot:-Math.atan2(dir.z,dir.x)}
}
export function station(path:Track) {
  let near=100,dist=0
  for(let i=0;i<1000;i++){
    const p=path.getPointAt(i/1000)
    const d=p.distanceTo(V(start,0,7.5))
    if(d<near){near=d;dist=i*path.getLength()/1000}
  }
  return dist
}
const metal=steel(0x717885)
const chassis=gloss(0x1c2530)
const glassMats:T.MeshStandardMaterial[]=[]
function glass(i:number) {
  if(glassMats[i])return glassMats[i]
  const rng=dice(213+i*437)
  const map=texture(384,300,c=>{
    const sky=c.createLinearGradient(0,0,0,300)
    ;['#655551','#ffecba','#ebbf82','#946648','#29313a'].forEach((s,i)=>sky.addColorStop([0,.17,.48,.81,1][i],s))
    c.fillStyle=sky;c.fillRect(0,0,384,300)
    // Ceiling strips, opposite doors, route map and hand straps.
    c.fillStyle='#433535';c.fillRect(0,37,384,9)
    c.fillStyle='#fffadb';c.fillRect(0,17,384,12)
    for(let j=0;j<3;j++){
      const x=j*154-28
      c.fillStyle='#795b4c';c.fillRect(x,102,142,155)
      c.fillStyle='#9e8166';c.fillRect(x+5,109,133,142)
      c.fillStyle='#ffeeb7';c.fillRect(x+6,57,131,30)
      c.fillStyle='#c87c48';c.fillRect(x+15,66,111,7)
      c.strokeStyle='#604139';c.lineWidth=5
      c.beginPath();c.moveTo(x+46,42);c.lineTo(x+46,71);c.stroke()
      c.beginPath();c.moveTo(x+46,68);c.lineTo(x+31,93);c.lineTo(x+61,93);c.closePath();c.stroke()
    }
    for(const x of [33,307]){
      c.fillStyle='#705345';c.fillRect(x,32,11,270)
      c.fillStyle='#ffe2a0';c.fillRect(x+3,32,4,270)
    }
    function passenger(x:number,y:number,s:number){
      c.save();c.translate(x,y);c.scale(rng()<.5?s:-s,s)
      const garment=['#353045','#644035','#433339','#282a32','#74493e'][Math.floor(rng()*5)]
      c.fillStyle=garment
      c.beginPath();c.moveTo(-78,249);c.quadraticCurveTo(-72,107,-48,87)
      c.lineTo(-14,70);c.lineTo(-15,41);c.lineTo(12,40);c.lineTo(14,70)
      c.quadraticCurveTo(59,85,61,122);c.lineTo(76,249);c.fill()
      c.fillStyle='#674138'
      c.beginPath();c.ellipse(2,24,30,37,-.25,0,pi*2);c.fill()
      c.fillStyle='#27232c';c.beginPath();c.moveTo(-25,47)
      c.bezierCurveTo(-61,-13,-6,-35,22,-12);c.lineTo(35,6)
      c.lineTo(8,2);c.lineTo(-3,23);c.lineTo(-8,38);c.fill()
      if(rng()<.36){
        c.fillStyle=garment;c.beginPath();c.moveTo(34,3)
        c.bezierCurveTo(29,-42,-42,-36,-44,18);c.lineTo(-61,96)
        c.lineTo(37,85);c.lineTo(15,48);c.quadraticCurveTo(-3,24,34,3);c.fill()
      }
      c.restore()
    }
    const n=i%4
    for(let j=0;j<n;j++)passenger((j+.5)*384/n+rng()*42-19,125+rng()*79,.91+rng()*.29)
    const ref=c.createLinearGradient(80,0,243,320)
    ;['#fff8d556','#a191a443','#27365920','#24293934','#69a5d421','#12183380'].forEach((s,i)=>ref.addColorStop(i*.2,s))
    c.fillStyle=ref;c.fillRect(0,0,384,300)
    c.fillStyle='#eef6ff27';c.beginPath();c.moveTo(5,0);c.lineTo(94,0);c.lineTo(256,300);c.lineTo(173,300);c.fill()
    c.strokeStyle='#142032';c.lineWidth=9;c.beginPath();c.roundRect(0,0,384,300,24);c.stroke()
  })
  const m=new T.MeshStandardMaterial({color:0x1d2940,metalness:.54,roughness:.19,emissive:0xfff3e8,emissiveMap:map,emissiveIntensity:1.16})
  m.userData.dynamic=true
  glassMats[i]=m
  return m
}
function logo(i:number) {
  const mat=printed('railLogo'+i,()=>texture(512,128,c=>{
    c.fillStyle='#102d79';c.font='italic 1000 124px Arial';c.textBaseline='middle'
    if(i<2) {
      c.fillText('rapid',10,55,299);c.fillStyle='#ed1027';c.fillText('KL',307,55)
    }else c.fillText(trains[i].logo,12,60,483)
  }))
  mat.alphaTest=.35
  return mat
}

const visor=new T.MeshStandardMaterial({color:0x122437,roughness:.16,metalness:.56})
visor.userData.dynamic=true
const lampGlass=glow(0xfff7d4)
const lens=new T.MeshBasicMaterial({color:new T.Color(8,6.4,4.1)})
lens.userData.dynamic=true

// A continuous superelliptic cab with a swept windscreen. Each profile
// shares the tangent of the adjacent body panel at its outer edge.
function nose(r:T.Group,i:number) {
  const t=trains[i],ext=[.12,.235,.52,.575][i]
  const blue=gloss(t.belt),red=gloss(t.trim),shell=gloss(t.color)
  const rings=[
    [.138,2.007,.437,chassis],[.194,2.093,.515,chassis],[.246,2.137,.548,blue],
    [.373,2.172,.578,blue],[.414,2.18,.582,gloss(t.accent)],[.438,2.183,.584,blue],
    [.605,2.185,.588,shell],[.685,2.173,.592,red],[.727,2.165,.591,chassis],
    [1.236,2.03,.574,visor],[1.302,2.006,.567,chassis],[1.359,1.981,.542,red],
    [1.395,1.95,.512,red],[1.443,1.896,.45,shell],[1.466,1.846,.339,shell],
    [1.47,1.815,.002,metal]
  ] as const
  let previous:number[][]=[]
  for(const [y,x,w,m] of rings){
    const length=x+ext*T.MathUtils.clamp((1.405-y)*1.42,0,1)
    const pts=Array.from({length:33},(_,j)=>{
      const a=pi*j/32,co=Math.cos(a)
      return [1.795+(length-1.795)*Math.pow(Math.sin(a),.64),y,w*Math.sign(co)*Math.pow(Math.abs(co),.76)]
    })
    if(previous.length){
      const geo=new T.BufferGeometry()
      const triangles=[],uv=[]
      for(let j=0;j<32;j++){
        triangles.push(j,j+1,j+33,j+33,j+1,j+34)
      }
      for(const k of [0,1])for(let j=0;j<33;j++)uv.push(j/32,k)
      geo.setAttribute('position',new T.Float32BufferAttribute([...previous,...pts].flat(),3))
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      geo.setIndex(triangles);geo.computeVertexNormals()
      geo.userData.owned=true
      mesh(r,geo,m)
    }
    previous=pts
  }
  const screen=group(r,2.093+ext*.57,1.003)
  screen.rotation.z=Math.atan(.264+ext*1.42)
  box(screen,chassis,.006,.161,0,.049,.186,.89,.022)
  const destination=printed('dest'+i,()=>texture(640,110,c=>{
    c.fillStyle='#060e17';c.fillRect(0,0,640,110)
    c.font='bold 81px Arial';c.textAlign='center';c.textBaseline='middle'
    c.fillStyle='#ffb627';c.fillText(t.dest,320,60,594)
    c.fillStyle='#130e1880'
    for(let j=0;j<110;j+=6)c.fillRect(0,j,640,1)
  }),true) as T.MeshBasicMaterial
  destination.color.setScalar(2.8)
  plane(screen,destination,.032,.161,0,.807,.139,pi/2)
  for(const s of [-1,1]){
    rod(screen,0x12181c,V(.024,-.205,.239*s),V(.032,-.028,-.034+.239*s),.009)
    rod(screen,0x080d14,V(.034,-.146,-.126+.239*s),V(.035,.032,.058+.239*s),.011)
    const lights=group(r,2.15+ext,.528,.365*s,-s*.41)
    box(lights,chassis,0,0,0,.056,.187,.266,.026)
    box(lights,steel(0x98a4ae),.029,0,0,.019,.144,.236,.009)
    box(lights,gloss(0x202834),.04,0,0,.011,.124,.217)
    for(const a of [-1,1]){
      cyl(lights,metal,.052,.008,a*.05,.048,.023,1,16).rotation.z=pi/2
      cyl(lights,lens,.067,.008,a*.05,.04,.012,1,16).rotation.z=pi/2
    }
    box(lights,lampGlass,.048,-.046,0,.012,.013,.179)
    flare(lights,.093,.005,0,1.3,0xffa849)
    flare(lights,.089,.005,0,.356,0xfff2d6)
    box(screen,lampGlass,.026,.16,s*.479,.033,.04,.05)
    for(let j=0;j<4;j++)box(r,chassis,2.108+ext,.278+.024*j,.45*s,.093,.013,.146).rotation.y=-.46*s
  }
  plane(r,logo(i),2.193+ext,.523,0,.336,.098,pi/2)
  box(r,chassis,2.125+ext,.233,0,.154,.155,.405,.036)
  box(r,metal,2.213+ext,.233,0,.11,.076,.22,.012)
  pool(r,3.039+ext,0,3.25,1.96,0xffb354,-.117)
}
export function carriage(i:number,cab:boolean) {
  const r=new T.Group(),t=trains[i],w=1.155
  const end=cab?1.826:2.078,mid=(end-2.078)/2,len=end+2.078
  const white=gloss(t.color)
  box(r,white,mid,.875,0,len,1.177,w,.094)
  box(r,metal,mid,1.422,0,len-.1,.108,1.035,.05)
  box(r,gloss(t.belt),mid,.371,0,len+.012,.24,w+.007,.038)
  box(r,chassis,0,.218,0,4.09,.164,.99,.039)
  box(r,chassis,-2.123,.836,0,.13,1.062,.94,.036)
  for(let j=0;j<4;j++)box(r,metal,-2.18+.044*j,.84,0,.02,1.1,1.002)
  if(cab)nose(r,i)
  for(const s of [-1,1]) {
    const side=group(r,0,0,s*w/2,s===1?0:pi)
    box(side,gloss(t.trim),mid*s,.651,.003,len+.004,.087,.013)
    box(side,gloss(t.accent),mid*s,.467,.006,len+.004,.04,.014)
    box(side,gloss(t.trim),mid*s,1.361,0,len,.063,.016)
    box(side,gloss(0x131e29),mid*s,1.025,.006,len,.496,.023)
    for(const x of [-1.4,.995]){
      for(const m of [-1,1]){
        const xx=x*s+m*.18
        box(side,metal,xx,.882,.021,.36,.973,.023)
        box(side,white,xx,.882,.035,.34,.955,.009)
        box(side,chassis,xx,1.028,.044,.29,.473,.012,.006)
        plane(side,glass((s+2*m+9+(x>0?1:0))%8),xx,1.035,.054,.237,.399)
        box(side,gloss(t.trim),xx,.651,.045,.344,.087,.009)
        box(side,gloss(t.belt),xx,.449,.045,.344,.08,.009)
      }
      box(side,chassis,x*s,.864,.047,.023,.942,.016)
      for(const a of [-1,1]){
        box(side,0xffb738,x*s+.307*a,.738,.051,.058,.057,.012)
        box(side,chassis,x*s+.074*a,.709,.052,.058,.018,.014)
      }
      box(side,steel(0xc2cad3),x*s,.34,.028,.791,.039,.073)
    }
    for(const [j,x] of [-1.905,-.724,-.194,.336,1.611].entries()) {
      const wid=j===0?.229:j===4?.348:.477
      plane(side,glass((j+(s===1?1:4))%8),x*s,1.017,.023,wid,.377)
      box(side,metal,x*s,1.215,.024,wid,.017,.014)
    }
    plane(side,logo(i),-.206*s,.545,.019,.53,.118)
    box(side,white,mid*s,.74,.012,len,.025,.027)
    box(side,metal,mid*s,1.298,.013,len,.017,.036)
    for(const x of [-.82,.404]){
      box(side,steel(0x728396),x*s,.537,.014,.154,.069,.012)
      for(let j=0;j<3;j++)box(side,chassis,x*s,.517+.021*j,.022,.131,.01,.006)
    }
    sign(side,'  236   ','#253443','#eae5d5',-1.907*s,.542,.023,.163,.062)
    for(let j=0;j<2;j++){
      const x=(j?1:-1)*1.43
      box(side,metal,x,.196,-.153,.806,.153,.226)
      for(const a of [-.23,.23]) {
        cyl(side,steel(0x29303a),x+a,.14,-.17,.14,.145,1,16).rotation.x=pi/2
        cyl(side,metal,x+a,.14,-.084,.073,.04).rotation.x=pi/2
        cyl(side,chassis,x+a,.14,-.058,.036,.028).rotation.x=pi/2
      }
    }
    for(let n=-1;n<2;n++)box(side,metal,n*.56,.173,-.16,.468,.172,.192,.028)
    for(let n=0;n<3;n++)box(side,steel(0x99a2ab),0,1.48,-.154-.048*n,3.75,.022,.021)
  }
  for(const x of [-1.054,.761]){
    box(r,steel(0xacb5ba),x,1.514,0,1.142,.106,.718,.046)
    box(r,metal,x,1.57,0,1.018,.015,.63,.007)
    for(const a of [-1,1]){
      const cx=x+.263*a
      cyl(r,chassis,cx,1.584,0,.215,.016,1,24)
      cyl(r,metal,cx,1.597,0,.066,.017)
      for(let j=-4;j<=4;j++)box(r,steel(0x939fa8),cx+.046*j,1.601,0,.012,.009,2*Math.sqrt(.047-(.046*j)**2))
      for(const s of [-1,1])box(r,white,cx,1.59,.26*s,.43,.028,.039)
    }
  }
  shade(r,0,0,5.25,2.13,-.116)
  return r
}
export function makeTrain(i:number){
  reseed(611)
  const cars=Array.from({length:i===1?2:3},(_,k)=>batch(carriage(i,k===0 || k===(i===1?1:2))))
  cars.forEach(car=>{car.scale.set(1,1.101,1.18);car.renderOrder=-2})
  return cars
}
export function positionTrain(cars:T.Group[],path:Track,dist:number,height:number) {
  cars.forEach((car,j)=>{
    const center=dist-2.18-j*carSpacing
    const front=sample(path,center+1.62).pos,back=sample(path,center-1.62).pos
    const dir=front.clone().sub(back)
    car.position.copy(front.lerp(back,.5))
    car.position.y=height
    car.rotation.y=-Math.atan2(dir.z,dir.x)+(j===cars.length-1?pi:0)
  })
}
