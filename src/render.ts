import * as T from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { V,pi,random } from './kit'
import { road,groundMat } from './ground'
import { type Track,sample } from './trains'
import { Panorama,skies } from './sky'
import { Optics } from './optics'

export const skyNames=['Golden Hour','Monsoon Rain','Midnight Neon','Morning Mist']
export const cameraNames=['Free Orbit','Tilt-Shift','Cab Driver','Chase Cam','Tower Cam']

// Analytic critically damped spring. The velocity survives changes to the
// destination without overshooting on long frames or a tab switch.
class Spring {
  value=V()
  private velocity=V()
  private error=V()
  private tangent=V()
  follow(goal:T.Vector3,rate:number,dt:number,snap:boolean){
    if(snap){
      this.velocity.setScalar(0)
      return this.value.copy(goal)
    }
    const decay=Math.exp(-rate*dt)
    this.error.subVectors(this.value,goal)
    this.tangent.copy(this.velocity).addScaledVector(this.error,rate)
    this.value.copy(goal).addScaledVector(this.error,decay).addScaledVector(this.tangent,dt*decay)
    this.velocity.addScaledVector(this.tangent,-rate*dt).multiplyScalar(decay)
    return this.value
  }
}

export class View {
  renderer:T.WebGLRenderer
  scene=new T.Scene()
  camera=new T.PerspectiveCamera(32,1,.05,150)
  private orbit=this.camera.clone()
  controls:OrbitControls
  mode=0
  weather=0
  private post:Optics
  private panorama:Panorama
  private sky=new T.HemisphereLight()
  private key=new T.DirectionalLight()
  private rim=new T.DirectionalLight()
  private rain:T.LineSegments
  private eye=new Spring()
  private aim=new Spring()
  private snap=true
  private atHome=true
  private time=0
  constructor(public canvas:HTMLCanvasElement){
    const gl=this.renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance',antialias:false})
    this.post=new Optics(gl)
    this.panorama=new Panorama(gl)
    gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap
    gl.shadowMap.autoUpdate=false
    this.controls=new OrbitControls(this.orbit,canvas)
    this.controls.minDistance=3.4
    this.controls.maxDistance=55
    this.controls.maxPolarAngle=pi*.487
    this.controls.zoomToCursor=true
    this.controls.addEventListener('start',()=>this.atHome=false)
    this.key.position.set(-24,15,-14)
    this.key.castShadow=true
    const sh=this.key.shadow
    sh.mapSize.set(2048,2048)
    Object.assign(sh.camera,{left:-19,right:19,top:18,bottom:-18,near:.5,far:63})
    sh.normalBias=.013;sh.bias=-.00012
    this.rim.position.set(10,6,7)
    this.scene.add(this.key,this.rim,this.sky,this.panorama.mesh)
    const drops=[]
    for(let j=0;j<4800;j++){
      const x=random()*40-20,z=random()*32-16,y=random()*27-8
      drops.push(x,y,z,x+.057,y-.44,z+.026)
    }
    const geom=new T.BufferGeometry()
    geom.setAttribute('position',new T.Float32BufferAttribute(drops,3))
    this.rain=new T.LineSegments(geom,new T.LineBasicMaterial({color:0xc8ddff,transparent:true,opacity:.235,depthWrite:false}))
    this.scene.add(this.rain)
    this.setSky(0)
    this.resize()
    window.addEventListener('resize',()=>this.resize())
  }
  home(){
    this.atHome=true
    const tall=T.MathUtils.clamp((1.2-this.camera.aspect)*1.5,0,1)
    this.orbit.position.set(9.6+tall*7.2,5.51+tall*3.25,19.15+tall*1.6)
    this.controls.target.set(-.16+tall*1.5,1.94,5+tall*1.45)
    this.controls.update()
  }
  setCamera(mode:number){
    this.snap=this.mode>=2 || mode>=2
    this.mode=mode;this.controls.enabled=mode<2
    if(mode<2)this.home()
    this.updateLens()
  }
  private updateLens(){
    const a=this.camera.aspect
    const wide=Math.min(1,2.18/a)
    this.camera.fov=this.mode===2?68:this.mode===3?51:this.mode===4?37:
      2*Math.atan(Math.tan(18.15*pi/180)*Math.min(1.55,Math.max(1,1.45/a))*wide)*180/pi
    this.camera.updateProjectionMatrix()
    this.orbit.aspect=a;this.orbit.fov=this.camera.fov
    this.orbit.updateProjectionMatrix()
  }
  private resize(){
    const w=innerWidth,h=innerHeight
    this.post.resize(w,h)
    this.camera.aspect=w/h
    this.updateLens()
    if(this.atHome)this.home()
    this.snap=true
  }
  setSky(i:number){
    this.weather=i
    const s=skies[i]
    this.scene.environment=this.panorama.set(i)
    this.scene.fog=new T.Fog(s.fog,20,20+s.range)
    this.scene.environmentIntensity=s.ibl
    this.sky.color.set(s.sky);this.sky.groundColor.set(s.floor);this.sky.intensity=s.key
    this.key.color.set(s.sun);this.key.intensity=s.power
    this.rim.color.set(s.fill);this.rim.intensity=s.rim
    this.rain.visible=i===1
    road.roughness=i===1?.16:.76
    road.metalness=i===1?.57:.05
    road.bumpScale=i===1?.16:.48
    groundMat.roughness=i===1?.34:.92
  }
  private fence:WebGLSync|null=null
  ready(){
    if(!this.fence)return true
    const gl=this.renderer.getContext() as WebGL2RenderingContext
    if(gl.clientWaitSync(this.fence,0,0)===gl.TIMEOUT_EXPIRED)return false
    gl.deleteSync(this.fence)
    this.fence=null
    return true
  }
  render(dt:number,path:Track,distance:number,direction:number,height:number,length:number,shadowDirty:boolean){
    const cam=this.camera,m=this.mode
    const eye=this.orbit.position.clone(),aim=this.controls.target.clone()
    this.time+=dt
    if(m>=2){
      const nose=direction>0?distance:distance-length
      const {pos,dir}=sample(path,nose)
      if(m===2){
        eye.copy(pos).addScaledVector(dir,direction*.7)
        eye.y=height+1.085
        aim.copy(sample(path,nose+direction*3.45).pos)
        aim.y=eye.y-.19
      }else if(m===3){
        const lead=sample(path,nose+direction*3.9)
        eye.copy(lead.pos).add(V(-lead.dir.z*5.3,4.1,lead.dir.x*5.3))
        aim.copy(pos).addScaledVector(dir,-direction*1.52)
        aim.y=height+.72
      }else {
        eye.set(14.632,12.28,14.821)
        aim.copy(pos).multiplyScalar(.68)
      }
    }
    const rate=m===2?52:m===3?17:m===4?9:30
    cam.position.copy(this.eye.follow(eye,rate,dt,this.snap))
    cam.lookAt(this.aim.follow(aim,rate,dt,this.snap))
    this.snap=false
    const radius=cam.position.distanceTo(this.aim.value)
    const fog=this.scene.fog as T.Fog
    fog.near=m<2?Math.max(3,radius-4):5
    fog.far=fog.near+skies[this.weather].range
    this.panorama.update(this.time)
    if(this.rain.visible)this.rain.position.y=(this.rain.position.y-dt*8)%7
    this.renderer.shadowMap.needsUpdate=shadowDirty
    this.post.draw(this.scene,cam,m,this.weather,m<2?radius*.88:m===2?4:radius)
    const gl=this.renderer.getContext() as WebGL2RenderingContext
    this.fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
  }
}
