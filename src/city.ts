import * as T from 'three'
import {V,pi,box,plane,group,cyl,rod,sign,glow,steel,gloss,pick,shade,flare,pool,random,texture,printed,ball} from './kit'
import {lamp,person,myvi,palm,bush,tree,stall,signal} from './props'
import {street,crossing} from './ground'
import {carriage} from './trains'

function facade(i:number){
  return printed('office'+i,()=>texture(512,1024,c=>{
    const col=['#253244','#30363c','#1c323d','#3d4347','#473c37','#22282d'][i]
    c.fillStyle=col;c.fillRect(0,0,512,1024)
    const w=i%2?32:24, h=i>3?32:43
    for(let y=6;y<1024;y+=h) {
      const bright=random()>.71
      for(let x=3;x<510;x+=w){
        c.fillStyle=random()<(bright?.75:.21)?pick(['#e6ad6c','#ffe6b5','#f9d6aa','#e08947','#ab875c','#b5d6dd']):pick(['#3d4c54','#415460','#162735','#223443',col])
        c.fillRect(x,y,w-5,h*.63)
      }
      c.fillStyle='#ffffff37';c.fillRect(0,y-2,512,2)
    }
    const grad=c.createLinearGradient(0,0,512,22)
    grad.addColorStop(0,'#e5d3bd2a');grad.addColorStop(.44,'#dae2fb05');grad.addColorStop(1,'#35384030')
    c.fillStyle=grad;c.fillRect(0,0,512,1024)
  }),true)
}
export function highrise(r:T.Group,x:number,z:number,w:number,h:number,d:number,i:number){
  const g=group(r,x,0,z)
  const m=pick([0x747473,0x555559,0x444854,0xb4a390])
  box(g,m,0,h/2,0,w,h,d)
  shade(g,0,0,w*1.84,d*1.62)
  for(const a of [-1,1]){
    plane(g,facade(i),0,h*.509,a*(d*.5+.01),w*.965,h*.95,a>0?0:pi)
    plane(g,facade((i+1)%6),a*(w*.5+.01),h*.509,0,d*.966,h*.95,a*pi/2)
    if(i%2===0)for(let j=-2;j<=2;j++)box(g,m,j*w*.2,h*.512,a*d*.5,.036,h*.976,.09)
  }
  if(i>2)box(g,glow(i===3?0xffbd63:0xafdee3),0,h-.102,0,w+.025,.04,d+.025)
  box(g,0x5f6060,0,h+.152,0,w*.65,.304,d*.675)
  cyl(g,steel(0x737373),0,h+.416,0,.023,.382)
  if(i%3===0)flare(g,0,h+.626,0,.214,0xff1a0a)
}
const aluminum=steel(0xc8d4dd)
const towerWindow=printed('towerglass',()=>texture(1024,64,c=>{
  c.fillStyle='#263c49';c.fillRect(0,0,1024,64)
  for(let j=0;j<64;j++){
    c.fillStyle=pick(['#344451','#1d3543','#4a6b79','#92babc','#fff3ce','#ffe6b1','#406174'])
    c.fillRect(16*j+2,0,13,62)
  }
}),true)
function twins(r:T.Group){
  const g=group(r,-7.95,0,-1.89,.51)
  g.scale.y=.865
  for(const a of [-1,1]){
    const b=group(g,a*1.584)
    box(b,gloss(0x516069),0,.52,0,2.43,1.034,2.22)
    for(let n=0;n<5;n++)box(b,aluminum,0,n*.167+.287,0,2.51,.071,2.28)
    const tiers=[[1.046,.788,12],[2.546,.702,11],[3.921,.624,9],[5.046,.529,6],[5.796,.434,4],[6.296,.326,3]]
    for(const [base,R,N] of tiers) {
      const h=N*.125
      cyl(b,steel(0x5f808c),0,base+h*.5,0,R,h,1,16)
      for(let j=0;j<N;j++){
        const y=base+j*.125
        cyl(b,towerWindow,0,y+.072,0,R*1.01,.105,1,16).rotation.y=random()*pi
        cyl(b,aluminum,0,y,0,R*1.105,.04,1,16)
        if(j%3===0||base>5.6)cyl(b,glow(0xd7faff),0,y+.019,0,R*1.113,.013,1,16)
      }
      for(let j=0;j<8;j++){
        const a=j*pi/4+pi/8
        const x=R*Math.cos(a),z=R*Math.sin(a)
        cyl(b,aluminum,x,base+h/2,z,R*.095,h,1,6)
        if(j%2)cyl(b,glow(0xc1e8ff),x*1.065,base+h/2,z,.017,h,1,5)
      }
      cyl(b,aluminum,0,base+h,0,R*1.087,.079,.85,16)
    }
    for(let j=0;j<5;j++)cyl(b,j%2?glow(0xf3ffff):aluminum,0,6.709+j*.065,0,.317-j*.046,.073,.88,16)
    cyl(b,aluminum,0,7.243,0,.086,.577,.34)
    cyl(b,glow(0xe7ffff),0,7.595,0,.027,.395,.38)
    flare(b,0,7.72,0,.59,0xb9e9ff)
    flare(b,0,7.78,0,.18,0xfbfcff)
    for(const s of [-1,1]){
      rod(g,aluminum,V(a*.946,3.034,s*.122),V(0,4.009,s*.122),.043)
      rod(g,glow(0xbbdded),V(a*.946,3.011,s*.129),V(0,3.992,s*.129),.012)
    }
  }
  box(g,gloss(0x548998),0,4.071,0,2.096,.294,.374)
  for(let j=0;j<10;j++)box(g,aluminum,j*.187-.84,4.077,0,.039,.266,.45)
  for(const y of [3.938,4.081,4.20])box(g,glow(0xd5f9ff),0,y,0,2.089,.041,.48)
}
function menara(r:T.Group) {
  const g=group(r,-.56,0,-3.97)
  g.scale.y=.896
  cyl(g,0xc9bbac,0,2.054,0,.253,4.072,.399,24)
  cyl(g,glow(0xffd8a1),.029,2.749,.133,.023,2.968)
  cyl(g,gloss(0xb3b1ba),0,4.243,0,.131,.69,4.13,24)
  for(let j=0;j<8;j++){
    const R=.527+(j<4?j:7-j)*.041
    cyl(g,j%2?glow(0xffb967):gloss(0x543342),0,4.603+.073*j,0,R,.073,1,32)
  }
  cyl(g,0xe3d6bf,0,5.234,0,.537,.256,.385,24)
  cyl(g,steel(0xc4c6c9),0,5.539,0,.117,.446,.621)
  for(let j=0;j<9;j++)cyl(g,j%2?0xe82f16:glow(0xffe5bc),0,5.787+j*.118,0,.063-.0049*j,.125)
  flare(g,0,6.821,0,.384,0xff2e12)
  flare(g,0,4.881,0,1.98,0xff8231)
}
const businesses=[
  ['KOPI KITA','#b02c11','#ffefb8'],['HOTEL KL','#133d57','#80fbff'],['KEDAI EMAS','#861813','#ffd456'],
  ['NASI KANDAR','#176350','#fcfcab'],['BUKIT BINTANG','#101927','#fb496c'],['RESTORAN 88','#c32619','#fff28f'],
  ['7   ELEVEN','#0e665b','#ffeed3'],['APOTHECARY','#482623','#ffd798'],['MART 99','#e2441e','#ffed94'],
  ['SARI INDAH','#aa275a','#ffcf63'],['BRICKFIELDS','#7b1521','#ffee87'],['KLINIK','#136582','#fffeda']
]
export function shops(r:T.Group,x:number,z:number,n:number,offset=0,angle=0){
  const row=group(r,x,0,z,angle)
  const colors=[0xbc693d,0x61a09a,0xd69256,0xebc781,0x968382,0xb64a39,0x508086,0xd7ad82]
  for(let i=0;i<n;i++){
    const g=group(row,i*1.524)
    g.scale.y=1.34
    const [name,bg,ink]=businesses[(i+offset)%businesses.length]
    const floors=random()>.57?2:1,h=1.12+floors*.793
    const m=colors[(i+offset)%colors.length]
    box(g,m,0,h*.5,0,1.52,h,1.45)
    shade(g,0,0,2.804,2.406)
    for(let j=0;j<floors;j++){
      const y=1.47+j*.793
      for(const x of [-.454,0,.454]){
        box(g,0xe4c896,x,y,.728,.351,.59,.104)
        box(g,gloss(0x1d2a33),x,y,.786,.303,.517,.025)
        for(let a=0;a<2;a++){
          const xx=x+(a-.5)*.132
          box(g,random()<.73?glow(pick([0xffd47d,0xffaf4b,0xffebae,0xb7d9ef])):0x344450,xx,y,.803,.11,.434,.012)
        }
        box(g,0x684333,x,y+.082,.815,.289,.023,.018)
        box(g,0xe4c194,x,y-.296,.787,.414,.058,.141)
      }
      for(const a of [-1,1])box(g,0xe8cd9d,.69*a,y,.74,.101,.764,.124)
      box(g,0xeed099,0,y+.37,.745,1.53,.076,.132)
    }
    box(g,0x674236,0,h+.055,0,1.539,.121,1.622)
    for(const a of [-1,1]){
      box(g,0x98482c,0,h+.19,a*.4,1.523,.054,.875).rotation.x=a*.303
      for(let k=0;k<17;k++)box(g,0xbc6038,(k-8)*.089,h+.226,a*.4,.024,.025,.867).rotation.x=a*.303
    }
    box(g,glow(0xffb550),0,.479,.735,1.306,.762,.06)
    for(let j=0;j<5;j++)box(g,0x403631,(j-2)*.323,.514,.775,.034,.837,.052)
    box(g,0x372020,0,.976,.805,1.486,.298,.23)
    sign(g,name,bg,ink,0,.98,.929,1.451,.254)
    for(let j=0;j<9;j++)box(g,j%2?0xffdda5:m,(j-4)*.151,.797,.994,.15,.049,.42).rotation.x=.156
    if(i%2===1){
      box(g,0x41313c,.692,1.673,1.025,.137,1.145,.444)
      const labels=['KL','88','K','24']
      for(let j=0;j<3;j++)sign(g,labels[(i+j)%4],bg,ink,.772,2.038-j*.354,1.025,.381,.31,pi/2)
      box(g,glow(ink),.694,1.683,1.251,.073,1.096,.015)
    }
    for(const a of [-1,1]){
      ball(g,glow(0xff3612),a*.547,.644,1.179,.078,.101,.077)
      flare(g,a*.547,.644,1.19,.456,0xff4814)
      person(g,random()*.96-.48,1.135+random()*.211)
    }
    pool(g,0,1.275,2.031,1.46,0xff8b34,.115)
  }
}
function saloma(r:T.Group){
  const g=group(r,4.29,.127,1.64,.04)
  box(g,gloss(0x433141),0,.714,0,5.66,.146,.887)
  const spectrum=[0xff2359,0xff3a49,0xff522c,0xffb230,0xffdd60,0xff64b4,0xff368d,0xe532ff,0x8832ff,0x315fff,0x268cff,0x28dcff]
  for(let j=0;j<31;j++){
    const x=(j-15)*.176,h=.79+.755*Math.cos(x*.61)
    const col=spectrum[Math.floor(j*12/31)]
    let last=V()
    for(let k=0;k<=10;k++){
      const a=pi*k/10
      const v=V(x-.42*Math.sin(a),.786+h*Math.sin(a),.544*Math.cos(a))
      if(k>0){
        rod(g,steel(0x633b4c),last,v,.049)
        rod(g,glow(col),last.clone().add(V(.021,.016,.025)),v.clone().add(V(.021,.016,.025)),.035)
      }
      last=v
    }
    if(j%3===0)flare(g,x,.839,.581,.884,col)
  }
  for(const a of [-1,1]){
    box(g,glow(0xffbe74),0,.819,a*.473,5.69,.046,.043)
    box(g,0x776568,2.405*a,.349,0,.592,.765,.683)
  }
}
export function elevated(r:T.Group,x:number,z:number,angle:number,mono=true){
  const g=group(r,x,0,z,angle)
  for(let j=-4;j<=4;j++){
    box(g,0x948f85,j*3.617,1.334,0,.442,2.66,.642,.053)
    box(g,0xaaa698,j*3.617,2.469,0,.854,.305,1.174)
  }
  box(g,0x837d75,0,2.727,0,33.75,.292,mono?.543:1.521)
  for(const s of [-1,1])box(g,0xcfc6b1,0,2.794,s*(mono?.254:.752),33.8,.067,.064)
  for(const s of [-1,1]){
    const car=carriage(mono?1:0,true)
    car.scale.setScalar(.55)
    car.position.set(3.61+s*1.196,2.856,0)
    car.rotation.y=s>0?0:pi
    g.add(car)
  }
}
export function downtown(r:T.Group){
  const buildings=[[-14,-3,4.8],[-11.73,-3.84,5.47],[-10.22,-4.91,2.87],[-4.32,-4.6,3.902],[-2.51,-4.255,4.23],[1.65,-4.39,3.682],[3.49,-3.71,4.751],[5.745,-4.36,5.792],[8.2,-3.657,4.953],[10.23,-3.2,3.876]]
  for(const [j,[x,z,h]] of buildings.entries())highrise(r,x,z,1.417+random()*.511,h,1.72,j%6)
  for(let j=0;j<14;j++)highrise(r,-15.62+2.367*j,-9.35,1.42+random()*.648,j<5?1.98+random()*1.03:2.428+random()*3.62,1.729,(j+2)%6)
  for(const [k,x] of [-16,-15.96,-16.048].entries())highrise(r,x,-4.7+2.55*k,1.8,4.31-k*.644,2.085,k+1)
  r.scale.y=1
  for(const b of r.children)if(b instanceof T.Group)b.scale.y=.82
  twins(r)
  menara(r)
  elevated(r,0,-.31,.093)
  saloma(r)
  street(r,-1.35,4.273,0,20.402,1.624)
  shops(r,-10.275,1.791,8)
  shops(r,9.91,-1.696,4,5,-pi/2)
  crossing(r,7.541)
  for(const [x,z,a,c] of [[7.414,5.52,-pi/2,0xdf3221],[8.426,9.813,pi/2,0xf2bb31],[7.412,3.153,-pi/2,0x279aa3],[8.43,2.932,pi/2,0xd1c7aa],[-8.064,4.597,0,0x27a4a2],[-3.365,3.9,pi,0xff6134],[.8,4.576,0,0xfdf2d6],[4.62,3.896,pi,0xe99913],[10.624,5.38,0,0xffedb9]])myvi(r,x,z,a,c)
  signal(r,6.797,6.143,.531)
  signal(r,9.15,8.728,pi)
  signal(r,-8.612,7.484,.456,true)
  for(let i=0;i<6;i++)lamp(r,-10.147+3.219*i,3.281,-pi/2,.758)
  for(let i=0;i<11;i++)person(r,-10+random()*16,3.219)
  for(const [x,z,s] of [[-11.9,3,.89],[-8.602,3.089,1.39],[-4.253,3.09,1.088],[.251,3.14,.85],[2.159,2.788,1.182],[6.353,2.748,1.456],[9.476,5.416,1.26],[9.433,.8,1.399],[-10.78,8.213,1.596],[10.589,9.628,1.118]])palm(r,x,z,s)
  for(const [x,z,s] of [[-12.299,.576,1.36],[-2.91,-1.848,1.434],[1.432,-2.281,1.12],[10.491,4.673,.93],[10.971,-3.77,1.216],[5.147,-1.736,1.32],[-12.953,8.017,1.165]])tree(r,x,z,s)
  for(let j=0;j<20;j++)bush(r,1.742+random()*4.88,2.46+random()*.49,.285+random()*.359)
  stall(r,5.303,5.667,-.106)
  lamp(r,6.415,9.113,pi/2,.84)
  lamp(r,-5.895,7.942,pi/2,.822)
  for(let j=0;j<5;j++)person(r,4+random()*2,6.087,.034)
}
