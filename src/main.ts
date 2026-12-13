import * as T from 'three'
import { View } from './render'
import { route,station,makeTrain,positionTrain,railY,trains,carSpacing } from './trains'
import { batch,disposeGroup } from './kit'
import { rails } from './ground'
import { makeScene } from './scenes'
import { Builder } from './builder'
import { HUD, type Controls } from './hud'
import { RailAudio } from './sound'

const canvas=document.querySelector('canvas')!
const view=new View(canvas)
const audio=new RailAudio()
const stationNames=['KLCC','KL Sentral','Batu Caves']
let dirty=true,hidden=false,soundChosen=false
let speed=0,direction=1,requested=1,throttle=0,cruise=45
let sceneIndex=0,trainIndex=0
let path=route(0),distance=station(path)
let board=makeScene(0,path)
let roadbed:T.Group
let cars:T.Group[]=[]
const refresh=()=>{dirty=true}
const hud=new HUD({select,action,throttle:setThrottle,tool})
const builder=new Builder(view,refresh,s=>hud.notify(s))
view.scene.add(board)
builder.setScene(0)
changeTrain(0)
function changeTrain(i:number){
  cars.forEach(disposeGroup)
  if(!roadbed || (trainIndex===1)!==(i===1)){
    if(roadbed)disposeGroup(roadbed)
    const bed=new T.Group()
    rails(bed,path,i===1)
    roadbed=batch(bed)
    view.scene.add(roadbed)
  }
  trainIndex=i
  cars=makeTrain(i)
  view.scene.add(...cars)
  refresh()
}
function changeScene(i:number){
  stop()
  sceneIndex=i
  path=route(i)
  distance=station(path)
  view.setCamera(0)
  hud.updatePicker('angle',0)
  direction=requested=1
  hud.reverse(false)
  disposeGroup(board)
  disposeGroup(roadbed)
  board=makeScene(i,path)
  view.scene.add(board)
  const bed=new T.Group()
  rails(bed,path,trainIndex===1)
  roadbed=batch(bed)
  view.scene.add(roadbed)
  builder.setScene(i)
  refresh()
}
function tool(i:number){
  builder.tool(i)
  hud.setTool(i)
}
function toggleBuilder(on:boolean){
  if(on){
    stop()
    if(view.mode>=2) {
      view.setCamera(0)
      hud.updatePicker('angle',0)
    }
    hud.setTool(builder.kind)
  }
  builder.toggle(on)
  hud.setBuilder(on)
}
function select(key:Parameters<Controls['select']>[0],i:number) {
  if(key==='train') {
    stop()
    changeTrain(i)
  }
  if(key==='place')changeScene(i)
  if(key==='sky')view.setSky(i)
  if(key==='angle'){
    if(i>=2 && builder.active)toggleBuilder(false)
    view.setCamera(i)
    if(i===0)hud.notify('Orbit view reset','home')
  }
  refresh()
}
function setThrottle(v:number) {
  throttle=v
  if(v>0){
    cruise=v
    if(!soundChosen) setSound(true)
  }
  hud.setThrottle(v)
  refresh()
}
function stop(){
  setThrottle(0)
  speed=0
  direction=requested
  refresh()
}
function setSound(on:boolean){
  soundChosen=true
  const active=audio.enable(on)
  if(on&&!active)hud.notify('Audio unavailable in this browser')
  hud.setSound(active)
}
function action(name:string) {
  switch(name){
    case 'play':setThrottle(throttle?0:cruise);break
    case 'reverse':
      requested*=-1
      hud.reverse(requested<0)
      hud.notify(requested<0?'Reverse selected':'Forward selected')
      break
    case 'brake':stop();audio.brake();hud.notify('Emergency brake applied');break
    case 'horn':
      if(!audio.enabled)setSound(true)
      audio.announce(stationNames[sceneIndex])
      hud.notify('Stesen berikutnya... '+stationNames[sceneIndex]+'!','horn')
      break
    case 'sound':setSound(!audio.enabled);break
    case 'hide':case 'show':
      if(builder.active)toggleBuilder(false)
      hidden=!hidden;hud.hide(hidden)
      break
    case 'build':case 'closeBuilder':toggleBuilder(!builder.active);break
    case 'rotate':builder.rotate();break
    case 'undo':builder.undo();break
    case 'escape':
      if(hidden)action('show')
      if(builder.active)toggleBuilder(false)
      break
  }
  refresh()
}

let previous=performance.now(),lastSpeed=-1,lastFrame=previous
view.controls.addEventListener('change',refresh)
window.addEventListener('resize',refresh)
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)audio.update(0,false)
  previous=performance.now()
  refresh()
})
function frame(now:number) {
  const dt=Math.min(.3,(now-previous)/1000)
  previous=now
  const max=trains[trainIndex].speed
  const target=direction===requested?max*throttle/100:0
  if(speed!==target) {
    const dv=(speed<target?13:26)*dt
    speed+=T.MathUtils.clamp(target-speed,-dv,dv)
    refresh()
  }
  if(speed===0)direction=requested
  if(speed>0){
    distance=(distance+direction*speed*.062*dt)%path.getLength()
    refresh()
  }
  if(lastSpeed!==Math.round(speed)) {
    lastSpeed=Math.round(speed)
    hud.speed(speed,max)
  }
  if(view.mode<2)view.controls.update()
  audio.update(speed,view.weather===1)
  if(!view.ready()){requestAnimationFrame(frame);return}
  const height=trainIndex===1?.577:railY
  if(dirty)positionTrain(cars,path,distance,height)
  view.render(Math.min(.3,(now-lastFrame)/1000),path,distance,direction,height,cars.length*carSpacing,dirty)
  lastFrame=now
  dirty=false
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
