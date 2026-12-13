import * as T from 'three'
import {texture} from './kit'
import {noiseField,dice} from './surfaces'

// Horizon, clouds and the narrow band of city light are captured by the
// reflection probe too. Light powers and exposure are in scene-linear units.
export const skies=[
  {top:0x252d75,mid:0xa65a80,horizon:0xff995e,cloud:0x552f62,sun:0xffb261,sky:0xa1baff,floor:0xba7582,
    power:4.07,key:.72,fill:0xacd9ff,rim:.89,fog:0xd67d72,range:54,ibl:.74,exposure:.95,bloom:.285},
  {top:0x102543,mid:0x516183,horizon:0xb4cae4,cloud:0x172038,sun:0xc8d7ff,sky:0xa3c4f7,floor:0x746385,
    power:1.35,key:1.14,fill:0x60adff,rim:.94,fog:0x7a91b2,range:37,ibl:.63,exposure:.98,bloom:.34},
  {top:0x070929,mid:0x292566,horizon:0x873879,cloud:0x1b1656,sun:0x82a8ff,sky:0x8097ff,floor:0xff65bf,
    power:1.57,key:.52,fill:0x48adff,rim:1.02,fog:0x643e9a,range:49,ibl:.45,exposure:.9,bloom:.48},
  {top:0x74b7ec,mid:0xb4d4ec,horizon:0xffedba,cloud:0xbecadd,sun:0xffdfad,sky:0xc4d5ff,floor:0xb39074,
    power:3.84,key:1.18,fill:0xd5edff,rim:1.33,fog:0xc3d3e0,range:32,ibl:1.11,exposure:.99,bloom:.18}
]
function clouds(){
  const f=noiseField(32,419)
  const map=texture(512,512,c=>{
    const im=c.createImageData(512,512)
    for(let y=0;y<512;y++)for(let x=0;x<512;x++){
      let h=0
      for(let s=1;s<=16;s*=2)h+=f(x*s/16,y*s/16)*.52/s
      const j=(y*512+x)*4
      im.data.set([255*h,255*f(x/16,y/16),255*f(x/4,y/4),255],j)
    }
    c.putImageData(im,0,0)
  })
  map.colorSpace=T.NoColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  return map
}
function horizon(){
  const rng=dice(747)
  const map=texture(4096,384,c=>{
    for(let k=0;k<3;k++){
      const color=['#3b3554','#24213b','#121626'][k]
      c.fillStyle=color
      c.globalAlpha=[.37,.66,.94][k]
      for(let x=0;x<4096;){
        const w=5+rng()*19+k*6
        const y=145+k*39-42*rng()**2+9*Math.sin(x*.051)-17*Math.sin(x*.008)
        c.fillStyle=color
        c.fillRect(x,y,w,384)
        if(rng()<.6)c.fillRect(x+w*.23,y-4,w*.55,7)
        if(rng()<.24)c.fillRect(x+w*.5,y-12,1,14)
        if(k!==0)for(let j=y+3;j<330;j+=4)for(let i=x+2;i<x+w-1;i+=3){
          if(rng()<.72)continue
          c.fillStyle=rng()<.8?'#ffb263':'#bce5ff'
          c.fillRect(i,j,1.3,1.7)
        }
        x+=w+rng()*3
      }
    }
  })
  map.wrapS=T.RepeatWrapping
  return map
}

export class Panorama {
  private maps=new Map<number,T.WebGLRenderTarget>()
  private geometry=new T.BoxGeometry(1,1,1)
  private uniforms={
    topSky:{value:new T.Color()},midSky:{value:new T.Color()},lowSky:{value:new T.Color()},
    cloudTint:{value:new T.Color()},skyNoise:{value:clouds()},buildings:{value:horizon()},
    weather:{value:0},probe:{value:false},time:{value:0}
  }
  private material=new T.ShaderMaterial({
    depthWrite:false,side:T.BackSide,uniforms:this.uniforms,
    vertexShader:`varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*ray,1.)).xyww;
      }`,
    fragmentShader:`
      varying vec3 ray;
      uniform sampler2D skyNoise,buildings;
      uniform vec3 topSky,midSky,lowSky,cloudTint;
      uniform int weather;
      uniform bool probe;
      uniform float time;
      void main(){
        vec3 d=normalize(ray);
        float h=d.y;
        float u=atan(d.x,-d.z)/6.2831853+.5;
        float az=length(normalize(d.xz)-vec2(-.803,-.596));
        float sun=length(vec2(az,h+.023));
        float day=weather==0?1.0:0.;
        vec3 color=mix(lowSky,midSky,smoothstep(-.147,.044,h));
        color=mix(color,topSky,smoothstep(-.054,.158,h));
        vec2 coord=vec2(4.*u+time*.00087,h*.87+.5);
        vec3 noise=texture2D(skyNoise,coord).rgb;
        float body=texture2D(skyNoise,coord*vec2(.5,1.6)+noise.x*.075).r;
        float puff=.52*body+.33*noise.r+.15*texture2D(skyNoise,coord*vec2(2.,5.)).r;
        float cover=smoothstep(.43,.67,puff+(weather==1?.109:0.));
        vec3 shade=mix(lowSky*1.45,cloudTint,smoothstep(.43,.61,puff));
        color=mix(color,shade,cover*.84*smoothstep(-.158,-.024,h));
        color+=day*vec3(1.21,.274,.032)*exp(-sun*6.2);
        color+=day*vec3(1.,.52,.19)*(exp(-sun*31.)*3.5+13.*(1.-smoothstep(.019,.0198,sun)));
        if(weather==2){
          vec2 cell=vec2(u*1600.,h*243.);
          float id=fract(52.982*fract(dot(floor(cell),vec2(.06711,.00584))));
          color+=step(.968,id)*pow(max(0.,1.-2.*length(fract(cell)-.5)),4.)*2.5;
          color+=vec3(.57,.82,1.25)*(.18*exp(-sun*8.)+2.*(1.-smoothstep(.013,.014,sun)));
        }
        vec4 city=texture2D(buildings,vec2(u,(h+.44)*1.84));
        color=mix(color,city.rgb*vec3(1.36,1.08,1.)+.033*lowSky,city.a);
        if(probe){
          // Cool skylight overhead and reflected strips of shop light below.
          color+=vec3(.46,.66,1.)*smoothstep(-.07,.36,h);
          float strip=step(.64,fract(29.*u))*step(-.22,h)*step(h,.13);
          color+=strip*vec3(1.25,.91,.72);
          color+=vec3(.57,.76,1.1)*step(.935,fract(7.*u))*(1.-smoothstep(.4,.92,abs(h)));
          color+=vec3(.18,.13,.14)*(1.-smoothstep(-.38,-.1,h));
        }
        gl_FragColor=vec4(color,1.);
      }`
  })
  readonly mesh=new T.Mesh(this.geometry,this.material)
  private pmrem:T.PMREMGenerator
  constructor(renderer:T.WebGLRenderer){
    this.pmrem=new T.PMREMGenerator(renderer)
    this.mesh.frustumCulled=false
    this.mesh.renderOrder=20
  }
  set(index:number){
    const s=skies[index],u=this.uniforms
    u.topSky.value.set(s.top);u.midSky.value.set(s.mid);u.lowSky.value.set(s.horizon)
    u.cloudTint.value.set(s.cloud);u.weather.value=index
    if(!this.maps.has(index)){
      const dome=new T.Scene()
      dome.add(new T.Mesh(this.geometry,this.material))
      u.probe.value=true
      this.maps.set(index,this.pmrem.fromScene(dome,0,.01,10,{size:128}))
      u.probe.value=false
    }
    return this.maps.get(index)!.texture
  }
  update(t:number){this.uniforms.time.value=t}
}
