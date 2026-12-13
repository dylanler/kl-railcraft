import * as T from 'three'
import {V,pi,box,ball,plane,flat,mesh,paint,group,cyl,rod,sign,glow,steel,gloss,pick,shade,flare,pool,random,texture} from './kit'

export function lamp(r:T.Group,x:number,z:number,angle=0,scale=1) {
  const g=group(r,x,0,z,angle)
  g.scale.setScalar(scale)
  cyl(g,steel(0x404a50),0,.163,0,.085,.326,.77)
  cyl(g,steel(0x41474a),0,.881,0,.038,1.736,.58)
  rod(g,steel(0x5c6563),V(0,1.74),V(.208,1.94),.027)
  box(g,steel(0x454647),.304,1.94,0,.33,.056,.126)
  box(g,glow(0xfff8d5),.372,1.905,0,.188,.032,.113)
  flare(g,.374,1.866,0,1.23,0xffb044)
  flare(g,.376,1.874,0,.622,0xffead1)
  pool(g,.46,0,2.25,1.97)
}
export function signal(r:T.Group,x:number,z:number,angle=0,go=false) {
  const g=group(r,x,0,z,angle)
  box(g,0x595a53,0,.072,0,.308,.142,.28)
  cyl(g,steel(0x343438),0,.583,0,.041,1.12)
  for(let j=0;j<4;j++)cyl(g,0xfbd039,0,.239+j*.21,0,.042,.107)
  box(g,0x22232a,0,1.236,0,.26,.636,.174,.045)
  for(let j=0;j<3;j++){
    const on=go?j===2:j===0
    const y=1.427-j*.191
    const col=go?0x38ff99:0xff2421
    cyl(g,on?glow(col):gloss(0x30201e),0,y,.098,.073,.043).rotation.x=pi/2
    box(g,steel(0x27282a),0,y+.08,.139,.152,.028,.133)
    if(on){flare(g,0,y,.136,.737,col);flare(g,0,y,.14,.29,col)}
  }
}
const vehicles=[0xf15131,0xeadfc9,0x34a9bc,0xf4af30,0xbcc3bf,0x8c1429,0x344258]
export function myvi(r:T.Group,x:number,z:number,angle=0,color=pick(vehicles)){
  const g=group(r,x,.028,z,angle),m=gloss(color)
  shade(g,0,0,1.51,.9,.004)
  box(g,chassis,0,.128,0,.93,.128,.429)
  box(g,m,0,.199,0,1.034,.206,.48,.066)
  box(g,gloss(0x1c323e),-.084,.317,0,.72,.203,.437,.075)
  box(g,m,-.116,.426,0,.58,.035,.413,.017)
  for(const side of [-1,1]){
    for(const a of [-1,1]){
      cyl(g,0x15181b,a*.319,.103,side*.221,.106,.065).rotation.x=pi/2
      cyl(g,steel(0xb1afb0),a*.319,.103,side*.258,.058,.009).rotation.x=pi/2
      rod(g,m,V(a*.322-.086,.25,.208*side),V(a*.246-.106,.424,.187*side),.022)
    }
    box(g,0x1a2125,-.11,.345,side*.218,.024,.139,.02)
    box(g,m,.183,.314,side*.247,.074,.048,.065)
    box(g,glow(0xfffacb),.507,.222,side*.159,.023,.063,.108)
    box(g,glow(0xff2713),-.505,.241,side*.167,.028,.076,.086)
    flare(g,.53,.225,side*.159,.324,0xffbc53)
    flare(g,-.524,.241,side*.167,.189,0xff1a0c)
  }
  box(g,chassis,.515,.158,0,.02,.103,.215)
  pool(g,.813,0,1.05,.656,0xffb95a,.014)
  return g
}
const chassis=steel(0x1d1e20)
const leaves=[0x596f23,0x62792e,0x829533,0x879b3f,0x4d621b,0x495d29,0x314d29,0x53622b]
const crown=new T.MeshStandardMaterial({map:texture(128,128,c=>{
  c.fillStyle='#40403b';c.fillRect(0,0,128,128)
  for(let j=0;j<1400;j++){
    c.fillStyle=pick(['#454540','#bcbcb6','#929281','#fafaf1','#67675e'])
    c.beginPath();c.ellipse(random()*128,random()*128,1.5+random()*2.5,2.16,random()*5,0,pi*2);c.fill()
  }
})})
function leafPaint(col:number){return paint(col,crown)}
const fern=new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,roughness:.74,alphaTest:.39,map:texture(256,64,c=>{
  c.fillStyle='#ffffff'
  c.fillRect(0,30,256,4)
  for(let i=0;i<40;i++)for(const s of [-1,1]){
    const x=i*6
    const w=(17+random()*18)*Math.sin(pi*(i+2)/43)
    c.beginPath();c.moveTo(x,32);c.lineTo(x+13,32);c.lineTo(x+27,32+s*w);c.closePath();c.fill()
  }
})})
const frond = new T.PlaneGeometry(1,1,8,2)
for(let i=0;i<frond.attributes.position.count;i++){
  const p=frond.attributes.position,u=p.getX(i)+.5,v=p.getY(i)
  p.setXYZ(i,u,.29*Math.sin(pi*u)-.15*u-.14*Math.abs(v),-v*.35)
}
frond.computeVertexNormals()
export function palm(r:T.Group,x:number,z:number,scale=1) {
  const g=group(r,x,0,z,random()*pi*2)
  g.scale.setScalar(scale)
  shade(g,0,0,1.85,1.85)
  const trunk=group(g)
  trunk.rotation.z=-.07
  cyl(trunk,0x735139,0,.855,0,.094,1.74,.572,8)
  for(let j=0;j<12;j++)cyl(trunk,0x59412a,0,.073+.14*j,0,.103-.0037*j,.052,.76,7)
  for(let j=0;j<15;j++){
    const f=mesh(g,frond,fern,.119,1.698,0)
    f.rotation.order='YXZ'
    f.rotation.y=j*2.4
    f.rotation.x=(random()-.5)*.7
    f.rotation.z=.74-j*.087
    f.scale.setScalar(.724+random()*.454)
    f.material=leafColor(j<5?0x95ad36:pick(leaves))
  }
  for(let j=0;j<4;j++)ball(g,0x7d6832,random()*.184,1.656,random()*.122,.077)
}
const frondColors=new Map<number,T.Material>()
function leafColor(color:number) {
  if(!frondColors.has(color)) {
    const m=fern.clone()
    m.color.set(color);m.userData.base=fern
    frondColors.set(color,m)
  }
  return frondColors.get(color)!
}
export function bush(r:T.Group,x:number,z:number,scale:number) {
  shade(r,x,z,scale*3.6,scale*3.15)
  for(let i=0;i<7;i++){
    const w=(.263+random()*.371)*scale
    ball(r,leafPaint(pick(leaves)),x+(random()-.5)*scale,.38*w+.041,z+(random()-.5)*scale,w,w*(.847+random()*.37),w,1)
  }
}
export function tree(r:T.Group,x:number,z:number,s=1){
  const g=group(r,x,0,z,random()*pi)
  g.scale.setScalar(s)
  shade(g,0,0,3.7,3.6)
  cyl(g,0x42322a,0,.534,0,.097,1.068,.68,7)
  for(let i=0;i<8;i++){
    const a=i*2.4,dx=Math.sin(a)*.654,dz=Math.cos(a)*.654,y=1.11+random()*.661
    rod(g,0x53412e,V(0,.691),V(dx,y,dz),.044)
    for(let k=0;k<7;k++){
      const h=.212+random()*.292
      ball(g,leafPaint(pick(leaves)),dx*.943+random()*.526-.263,y+random()*.369,dz*.943+random()*.485-.242,h*1.4,h,h*1.32,k>4?1:0)
    }
  }
}
export function stall(r:T.Group,x:number,z:number,angle=0) {
  const g=group(r,x,.023,z,angle)
  shade(g,0,0,2.8,1.69)
  box(g,0xada694,0,.246,0,1.241,.48,.541)
  box(g,steel(0xc1b7a5),0,.514,0,1.32,.06,.631)
  for(const s of [-1,1])for(const a of [-1,1])cyl(g,steel(0xbcad9a),s*.561,.582,a*.227,.019,1.135)
  for(let i=0;i<11;i++)box(g,i%2?0xffc53e:0xb21d14,(i-5)*.132,1.115,0,.132,.068,.921).rotation.x=.157
  sign(g,'MAMAK  •  24 JAM','#b02013','#fff2b4',0,1.034,.469,1.453,.24)
  for(let j=0;j<5;j++)cyl(g,steel(0xd2c5ac),.209*j-.392,.592,0,.084,.097)
  box(g,glow(0xffe8b7),0,.906,.22,.909,.027,.044)
  flare(g,0,.906,.25,.965)
  pool(g,0,.462,2.4,1.68)
  for(const a of [-.469,.397]){
    cyl(g,0xd52410,a,.182,.602,.14,.043)
    cyl(g,0xb71a10,a,.084,.602,.097,.17)
  }
}
export function shelter(r:T.Group,x:number,z:number,angle=0) {
  const g=group(r,x,.034,z,angle)
  box(g,0x999999,0,.065,0,2.641,.144,.926)
  for(const a of [-1,0,1]) {
    box(g,steel(0x4b5664),a*1.09,.757,-.206,.072,1.284,.08)
    box(g,steel(0xa4a6a9),a*1.09,1.292,0,.063,.089,1.104)
    box(g,0x307792,a*.469,.39,0,.43,.064,.292)
  }
  box(g,0x36556c,0,1.386,0,2.729,.073,1.19)
  box(g,glow(0xffdea2),0,1.287,.411,2.458,.031,.026)
  sign(g,'rapidKL  •  STESEN','#142748','#ffffff',0,1.357,.602,1.339,.23)
  pool(g,0,.578,2.94,1.971)
}
export const props = [
  {name:'Mamak stall',build:stall},
  {name:'Petronas lamp',build:lamp},
  {name:'Palm tree',build:(r:T.Group,x:number,z:number)=>palm(r,x,z)},
  {name:'Myvi car',build:myvi},
  {name:'Traffic light',build:signal},
  {name:'Station shelter',build:shelter}
]
export function person(r:T.Group,x:number,z:number,y=.102){
  const g=group(r,x,y,z,random()*pi)
  const shirt=pick([0xf4e9d9,0xbb1d16,0x4d8786,0x453371,0xf9ba25,0xf89783])
  for(const s of [-1,1]){
    rod(g,0x1b2733,V(.035*s,.171),V(.038*s,0,.026*s),.021)
    rod(g,shirt,V(.059*s,.271),V(.079*s,.151,.024*s),.017)
  }
  cyl(g,shirt,0,.221,0,.063,.149,.924,7)
  ball(g,0x995e43,0,.344,0,.053,.062,.052)
  ball(g,0x241913,0,.376,-.012,.059,.043,.055)
}
