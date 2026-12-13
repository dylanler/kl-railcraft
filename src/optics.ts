import * as T from 'three'
import {skies} from './sky'

const vertexShader=`
varying vec2 tex;
void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}`

// Downsample in linear HDR. Threshold before averaging to preserve tiny
// lamps and sun glints. Wider levels form the bloom skirt.
const reduce=`
uniform sampler2D source;
uniform vec2 offset;
uniform bool first;
varying vec2 tex;
vec3 tap(vec2 p) {
  vec3 c=texture2D(source,p).rgb;
  float peak=max(max(c.r,c.g),c.b);
  if(first)c*=smoothstep(1.09,2.,peak)*.86;
  return min(c,vec3(7.));
}
void main(){
  vec2 d=offset;
  vec3 sum=tap(tex+d)+tap(tex-d)+tap(tex+vec2(d.x,-d.y))+tap(tex+vec2(-d.x,d.y));
  gl_FragColor=vec4(sum*.25,1.);
}`

const finish=`
uniform sampler2D frame,zBuffer,smallGlow,mediumGlow,wideGlow;
uniform vec2 pixel;
uniform float focus,aperture,tilt,bloom,pixelScale;
varying vec2 tex;
float rand(vec2 xy){return fract(52.982*fract(dot(xy,vec2(.06711056,.00583715))));}
float depth(vec2 uv){return 7.5/(150.-texture2D(zBuffer,uv).x*149.95);}

// Opposite depth slopes cancel on a plane. Fade across large jumps in
// depth so distant silhouettes don't cast a dark outline on the sky.
float horizon(vec2 dir,float z,float r) {
  float delta=z-depth(tex+dir);
  return clamp(delta*1.28/r,-1.,1.)*(1.-smoothstep(.19,.65,abs(delta)));
}
float contact(float z,float n){
  float sum=0.;
  vec2 dir=vec2(cos(n),sin(n));
  for(int j=0;j<4;j++){
    float r=(.046+.048*float(j));
    vec2 d=dir*pixel*min(36.,pixelScale*r/z);
    sum+=max(0.,horizon(d,z,r)+horizon(-d,z,r)-.16);
    dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
  }
  return 1.-min(.49,sum*.122);
}
vec3 blur(sampler2D s,vec2 uv,vec2 v){
  return (texture2D(s,uv+v).rgb+texture2D(s,uv-v).rgb+
          texture2D(s,uv+vec2(v.x,-v.y)).rgb+texture2D(s,uv+vec2(-v.x,v.y)).rgb)*.25;
}
void main(){
  float z=depth(tex);
  float coc=max(0.,abs(1.-focus/z)-.17);
  float radius=aperture*min(1.,coc+tilt*abs(tex.y-.435));
  vec3 rgb=texture2D(frame,tex).rgb;
  float noise=rand(gl_FragCoord.xy);
  float a=noise*6.283;
  if(radius>.91){
    float total=1.;
    vec2 dir=vec2(cos(a),sin(a));
    for(int i=1;i<=12;i++){
      dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
      vec3 val=texture2D(frame,tex+dir*sqrt(float(i)/12.)*pixel*radius).rgb;
      float weight=1.+min(3.,dot(val,val)*.14);
      rgb+=val*weight;total+=weight;
    }
    rgb/=total;
  }else{
    rgb=mix(rgb,blur(frame,tex,pixel*.45),.48);
  }
  if(z<72.)rgb*=mix(contact(z,a),1.,smoothstep(.76,1.9,max(rgb.r,max(rgb.g,rgb.b))));
  vec3 glow=blur(smallGlow,tex,pixel*2.)*.37+
            blur(mediumGlow,tex,pixel*5.)*.32+blur(wideGlow,tex,pixel*11.)*.41;
  rgb+=glow*bloom;
  rgb*=1.06-.71*dot(tex-.5,tex-.5);
  gl_FragColor=vec4(rgb,1.);
  #include <tonemapping_fragment>
  vec3 c=gl_FragColor.rgb;
  c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.105);
  gl_FragColor.rgb=clamp((c-.18)*1.045+.18+vec3(.003,.006,.014),0.,1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(noise-.5)*.011;
}`

export class Optics {
  private target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1)})
  private levels=[3,6,12,24].map(()=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false}))
  private pass=new T.Scene()
  private screen=new T.OrthographicCamera(-1,1,1,-1,0,1)
  private blur=new T.ShaderMaterial({vertexShader,fragmentShader:reduce,depthTest:false,uniforms:{
    source:{value:this.target.texture},offset:{value:new T.Vector2()},first:{value:true}
  }})
  private final=new T.ShaderMaterial({vertexShader,fragmentShader:finish,depthTest:false,uniforms:{
    frame:{value:this.target.texture},zBuffer:{value:this.target.depthTexture},
    smallGlow:{value:this.levels[0].texture},mediumGlow:{value:this.levels[2].texture},wideGlow:{value:this.levels[3].texture},
    pixel:{value:new T.Vector2()},focus:{value:20},aperture:{value:5},tilt:{value:0},bloom:{value:0},pixelScale:{value:1}
  }})
  private quad=new T.Mesh(new T.PlaneGeometry(2,2),this.final)
  constructor(private gl:T.WebGLRenderer){
    this.pass.add(this.quad)
    const ctx=gl.getContext()
    const debug=ctx.getExtension('WEBGL_debug_renderer_info')
    const driver=debug?ctx.getParameter(debug.UNMASKED_RENDERER_WEBGL):''
    // Software WebGL resolves multisampled depth very slowly. Retain the
    // full drawing buffer and use the shader's AA resolve on these devices.
    if(!/swiftshader|llvmpipe|software/i.test(driver))this.target.samples=4
    gl.toneMapping=T.ACESFilmicToneMapping
    gl.outputColorSpace=T.SRGBColorSpace
  }
  resize(w:number,h:number){
    this.gl.setPixelRatio(Math.min(devicePixelRatio,2))
    this.gl.setSize(w,h,false)
    const {width,height}=this.gl.domElement
    this.target.setSize(width,height)
    this.levels.forEach((t,i)=>{
      const factor=3*2**i
      t.setSize(Math.max(1,Math.ceil(width/factor)),Math.max(1,Math.ceil(height/factor)))
    })
    this.final.uniforms.pixel.value.set(1/width,1/height)
  }
  draw(scene:T.Scene,camera:T.PerspectiveCamera,mode:number,weather:number,focus:number){
    const gl=this.gl,look=skies[weather],u=this.final.uniforms
    gl.toneMappingExposure=look.exposure
    u.focus.value=focus
    u.aperture.value=(mode===1?12:mode===2?1.4:5.4)*this.target.height/900
    u.tilt.value=mode===1?1.37:0
    u.pixelScale.value=this.target.height*camera.projectionMatrix.elements[5]*.5
    u.bloom.value=look.bloom
    gl.setRenderTarget(this.target)
    gl.render(scene,camera)
    this.quad.material=this.blur
    this.levels.forEach((t,i)=>{
      const prev=i===0?this.target:this.levels[i-1]
      const b=this.blur.uniforms
      b.source.value=prev.texture
      b.first.value=i===0
      b.offset.value.set(.333/t.width,.333/t.height)
      gl.setRenderTarget(t)
      gl.render(this.pass,this.screen)
    })
    this.quad.material=this.final
    gl.setRenderTarget(null)
    gl.render(this.pass,this.screen)
  }
}
