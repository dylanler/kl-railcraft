import * as T from 'three'
import {V,pi,box,group,cyl,rod,sign,glow,steel,gloss,pick,shade,flare,pool,random,texture,printed,ball,mesh,batch,reseed} from './kit'
import {lamp,person,myvi,palm,bush,tree,stall,signal,shelter} from './props'
import {board,street,rails} from './ground'
import {carriage,sample,type Track} from './trains'
import {downtown,elevated,shops,highrise} from './city'

function yard(r:T.Group) {
  for(let j=0;j<12;j++)highrise(r,-14.3+j*2.555,-9.271,2.019,3.222+random()*4.37,2.109,(j+3)%6)
  for(let i=0;i<4;i++)highrise(r,-10+2.26*i,-4.313,2.11,5.11+random()*2.62,2.33,i+1)
  elevated(r,0,-2.778,-.029,false)
  shops(r,-10.32,-.685,6,6)
  street(r,-6.21,1.573,0,10.63,1.747)
  for(let j=0;j<4;j++){
    const g=group(r,-10.1+j*2.683,0,2.559)
    myvi(g,.94,-.939,j%2?0:pi)
    for(const a of [-1,1]){
      cyl(g,0xc93b65,a*.989,.841,0,.127,1.68)
      for(let k=0;k<4;k++)cyl(g,k%2?0x60bbb2:0xfdb521,a*.989,.298+.414*k,0,.165,.184,1,8)
      for(let k=0;k<8;k++){
        const p=k*pi/16
        rod(g,glow(k%2?0xf5414a:0xffb733),V(a*Math.cos(p),1.658+Math.sin(p)),V(a*Math.cos(p+pi/16),1.658+Math.sin(p+pi/16)),.099)
      }
      ball(g,0x00b89d,a*.989,1.826,0,.239)
    }
    cyl(g,0xffbf24,0,2.877,0,.232,.391,.095)
    sign(g,'LITTLE INDIA','#9f136a','#ffd477',0,2.183,.146,1.372,.313)
    lamp(g,0,0,-pi/2,.739)
  }
  box(r,0x677281,5.378,1.687,-.217,11.269,3.366,3.074)
  box(r,gloss(0x344654),5.451,1.639,1.361,10.8,2.939,.316)
  for(let j=0;j<38;j++){
    const x=.112+j*.289
    box(r,steel(0xb0aba6),x,1.729,1.563,.046,3.003,.138)
    for(let k=0;k<3;k++)if(random()<.624)box(r,glow(pick([0xffbb75,0xffdfaa,0xb3d4dd])),x+.143,.477+k*.753,1.525,.174,.459,.071)
  }
  for(let j=0;j<4;j++){
    box(r,0xacafb1,5.5,.839+j*.777,1.549,11.241,.172,.329)
  }
  for(let j=0;j<14;j++){
    const angle=.07*(j-6.5)
    box(r,steel(0xdedfe3),5.386+Math.sin(angle)*12.118,3.357+Math.cos(angle)*12.118-10.71,-.286,.904,.224,3.832).rotation.z=-angle
  }
  sign(r,'KL SENTRAL','#06325b','#f4faff',5.671,3.582,1.678,4.538,.668)
  for(let j=0;j<2;j++){
    const z=2.735+1.694*j
    const spur=new T.CatmullRomCurve3([V(-12.859,0,4.27),V(-9.262,0,z+.56),V(-5.633,0,z),V(6,0,z),V(10.492,0,z+.318),V(12.973,0,4.909)])
    rails(r,spur,false,true)
    const car=carriage(2+j,true)
    car.position.set(2.562+j*3.362,.231,z)
    r.add(car)
    signal(r,-7.339,z-.658,.94,j===0)
  }
  for(let j=0;j<5;j++){
    const x=-10.266+j*5.139
    for(const z of [1.877,5.336]) {
      cyl(r,steel(0x7a8085),x,1.316,z,.049,2.632)
      rod(r,0x72787c,V(x,2.214,z),V(x,2.592,z+(z>3?-.64:.64)),.03)
    }
    rod(r,steel(0x716d69),V(x,2.583,1.887),V(x,2.583,5.34),.035)
    if(j<4)for(const z of [2.735,4.436]){
      rod(r,0x31271f,V(x,2.186,z),V(x+5.14,2.186,z),.012)
      for(const a of [0,1])rod(r,0x393534,V(x+a*5.14,2.57,z),V(x+2.57,2.237,z),.01)
    }
  }
  for(let j=0;j<3;j++)shelter(r,-6.18+2.703*j,7.873,pi)
  for(let j=0;j<8;j++)person(r,-7.224+random()*6.82,7.38,.107)
  for(const x of [5.226,8.142,10.903])lamp(r,x,8.92,pi/2)
  for(const x of [-12.418,-.454,10.548])palm(r,x,1.324,1.6)
  tree(r,9.656,9.541,.924)
  signal(r,5.83,8.318,1.136,true)
}

function rockMat(){
  return printed('limestone',()=>texture(512,512,c=>{
    c.fillStyle='#90877b';c.fillRect(0,0,512,512)
    for(let i=0;i<13500;i++){
      c.fillStyle=pick(['#fff8d62e','#42372440','#392d2263','#41322891','#f2e4ce38','#a4815444'])
      c.fillRect(random()*512,random()*512,random()*8,random()**3*76+1)
    }
  }))
}
function karst(r:T.Group,x:number,z:number,w:number,h:number) {
  const m=rockMat()
  const geo=new T.IcosahedronGeometry(1,3)
  const pos=geo.attributes.position
  for(let j=0;j<pos.count;j++){
    const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j)
    const k=1+.137*Math.sin(x*34+z*12+y*7)+.123*Math.cos(z*16+y*3+x*15)+.087*Math.cos(y*27)
    pos.setXYZ(j,x*k,y*k*.91,z*k)
  }
  geo.computeVertexNormals()
  const g=group(r,x,0,z)
  shade(g,0,0,w*3,w*3)
  mesh(g,geo,m,0,h*.373,0).scale.set(w,h*.665,w*.877)
  for(let i=0;i<14;i++){
    const a=pi*2*i/14,dx=w*Math.sin(a)*.729,dz=w*Math.cos(a)*.685,k=h*(.31+random()*.49)
    const b=mesh(g,geo,m,dx,k*.363,dz)
    b.scale.set(w*(.24+random()*.15),k*.75,w*.334)
    bush(g,dx,dz,w*.43)
    const leaf=group(g,dx,k*.976,dz)
    bush(leaf,0,0,.26+random()*.48)
  }
  for(let i=0;i<6;i++) {
    const a=pi*2*i/6,dx=w*Math.sin(a)*.329,dz=w*Math.cos(a)*.238
    const top=group(g,dx,h*.901,dz)
    bush(top,0,0,.46+random()*.553)
  }
}
function portal(r:T.Group,path:Track,d:number) {
  const {pos,rot}=sample(path,d)
  const g=group(r,pos.x,0,pos.z,rot)
  for(const s of [-1,1])box(g,0x85786f,0,.883,s*1.225,.76,1.774,.418)
  for(let j=0;j<15;j++){
    const a=(j+.5)*pi/15
    box(g,j%2?0xc9b69a:0xb6a58c,0,1.751+1.199*Math.sin(a),1.199*Math.cos(a),.775,.254,.421).rotation.x=-a
  }
  for(const s of [-1,1]){
    box(g,glow(0xffb341),-.4,1.537,s*1.134,.074,.166,.107)
    flare(g,-.408,1.537,s*1.134,.822)
  }
}
function caves(r:T.Group,path:Track) {
  karst(r,-9.37,-2.187,2.781,7.168)
  karst(r,-5.373,-3.78,2.83,8.265)
  karst(r,-.471,-3.757,2.773,6.578)
  karst(r,8.689,-3.284,2.723,5.694)
  karst(r,3.59,-9.824,2.066,6.986)
  karst(r,-12.56,-9.399,1.991,4.897)
  const stairs=group(r,-4.667,0,1.886,.27)
  const colors=[0xe83a42,0xfb692a,0xffbe11,0x74c833,0x25bcab,0x257bfa,0x8452da,0xf04c8e]
  for(let j=0;j<48;j++){
    const z=2.755-j*.131,y=.093*j
    for(let k=0;k<4;k++)box(stairs,colors[(Math.floor(j/3)+k*2)%8],(k-1.5)*.639,y,z,.616,.123,.143)
    for(let k=0;k<5;k++)box(stairs,glow(k%2?0xffdb88:0xff8265),(k-2)*.639,y+.136,z,.051,.352,.132)
    if(j%4===0)person(stairs,.27*(random()-.5)+.942,y+.069,z)
  }
  for(const d of [0,1]){
    const g=group(stairs,0,d*4.427,2.975-6.063*d)
    for(const x of [-1.405,-.466,.466,1.405]){
      cyl(g,0xeae0ad,x,.677,0,.107,1.35)
      cyl(g,0xffaf2e,x,1.27,0,.154,.264)
      ball(g,gloss(0xe1af38),x,1.798,0,.144,.287,.144)
    }
    for(let j=0;j<4;j++)box(g,gloss(colors[j+2]),0,1.362+j*.087,0,3.452-j*.211,.115,.644-j*.052)
    sign(g,'BATU CAVES','#154d65','#ffde76',0,1.49,.339,1.801,.304)
  }
  const shrine=group(r,-1.355,0,3.37,.38),gold=gloss(0xf5b832)
  cyl(shrine,gold,0,.217,0,.514,.434,1,16)
  cyl(shrine,gold,0,1.185,0,.364,1.55,.661)
  ball(shrine,gold,0,2.267,0,.421,.618,.281)
  ball(shrine,gold,0,2.988,0,.245,.329,.242)
  cyl(shrine,gold,0,3.427,0,.282,.523,.192)
  for(const a of [-1,1]){
    rod(shrine,gold,V(a*.318,2.544),V(a*.55,1.952),.139)
    rod(shrine,gold,V(a*.55,1.952),V(a*.628,2.336,.289),.108)
  }
  cyl(shrine,gold,.695,1.69,.27,.037,3.382)
  ball(shrine,gold,.695,3.451,.27,.137,.328,.062)
  street(r,4.347,1.842,0,9.627,1.883)
  for(let j=0;j<4;j++)myvi(r,.421+j*2.382,1.295+(j%2)*1.077,j%2?pi:0)
  for(let j=0;j<6;j++) {
    const x=j*2.321-1.895
    box(r,0x857b70,x,1.282,0,.442,2.574,.884)
    box(r,0xb9b099,x,2.573,0,2.335,.27,1.326)
    for(const z of [-.688,.688]){
      rod(r,steel(0xb1412e),V(x-1.17,2.829,z),V(x,3.806,z),.051)
      rod(r,steel(0xb1412e),V(x+1.17,2.829,z),V(x,3.806,z),.051)
      box(r,0xb44232,x,3.834,z,2.334,.061,.066)
      box(r,glow(0xffc179),x,2.818,z,2.334,.02,.025)
    }
  }
  for(const s of [-1,1]){
    const car=carriage(2,true)
    car.position.set(4.251+s*1.373,2.705,0)
    car.rotation.y=s===1?0:pi
    car.scale.setScalar(.624)
    r.add(car)
  }
  for(const frac of [.445,.485,.526,.566,.61,.654,.698,.74,.78,.82,.86])portal(r,path,path.getLength()*frac)
  for(let j=0;j<15;j++) {
    const p=sample(path,(.442+.031*j)*path.getLength())
    const g=group(r,p.pos.x,0,p.pos.z,p.rot)
    for(const a of [-1,1])box(g,rockMat(),0,1.753,a*2.314,3.31,3.506,1.62)
    box(g,rockMat(),0,3.464,0,3.284,.82,5.924)
    for(let i=0;i<4;i++)bush(group(g,0,3.939),random()*2-1,random()*4.3-2.15,1.319)
  }
  for(const [x,z] of [[2,4],[3.4,3.89],[7,3.74],[10,2.3],[-10.64,2.88],[-8.44,3.88]])palm(r,x,z,1.322)
  for(let i=0;i<14;i++)tree(r,-12.766+random()*24,-1.756+random()*1.165,.685+random()*.495)
  stall(r,-8.322,4.329)
  signal(r,6.261,6.276,.8,true)
  lamp(r,6.765,8.87,pi/2)
}
function landscaping(r:T.Group,index:number) {
  reseed(247)
  for(let j=0;j<41;j++){
    const x=-16+random()*21.34,z=8.896+random()*1.952
    const scale=.137+random()*.405
    bush(r,x,z,scale)
    if(j%3===0)for(let k=0;k<13;k++)ball(r,pick([0xf2594a,0xe4414d,0xffc043]),x+random()*.269,.531*scale+.046,z+random()*.24,.027,.034,.027,0)
  }
  for(let j=0;j<19;j++) {
    const a=j%2?1:-1
    bush(r,(15.796+random()*.729)*a,random()*12,.435+random()*.672)
    if(j%4===0)tree(r,-15.69,random()*4.91+2.38,.843+random()*.677)
  }
  if(index!==1) {
    for(let j=0;j<35;j++){
      const x=-8.975+j*.381,z=7.79+Math.pow((x+4)/5,2)*.28
      box(r,steel(0x5b5450),x,.176,z,.028,.346,.036)
      for(const y of [.125,.28])box(r,steel(0x99938e),x+.19,y,z,.39,.021,.024)
    }
    for(const x of [-12.02,-9.614,3.952])lamp(r,x,9.374,pi/2,.717)
  }
}
export function makeScene(index:number,path:Track) {
  const r=new T.Group()
  reseed(3)
  board(r)
  if(index===0)downtown(r)
  else if(index===1)yard(r)
  else caves(r,path)
  landscaping(r,index)
  return batch(r)
}
