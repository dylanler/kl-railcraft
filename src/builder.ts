import * as T from 'three'
import {batch,disposeGroup,V} from './kit'
import {props} from './props'
import type {View} from './render'

interface Prop {kind:number, x:number, z:number,angle:number}
const storageKey='kl-railcraft.layout.1'
export class Builder {
  active=false
  kind=0
  angle=0
  private index=0
  private boards:Prop[][]=[[],[],[]]
  private history:Prop[][][]=[[],[],[]]
  private items:T.Group[]=[]
  private ray=new T.Raycaster()
  private plane=new T.Plane(V(0,1),0)
  private cursor?:T.Group
  private down?:T.Vector2
  private pointer=new T.Vector2()
  constructor(private view:View,private refresh:()=>void,private notify:(s:string)=>void){
    try{
      const layouts=JSON.parse(localStorage.getItem(storageKey)||'[]')
      if(Array.isArray(layouts)&&layouts.length===3 && layouts.every(Array.isArray))this.boards=layouts.map(l=>l.filter((p:Prop)=>props[p?.kind]&&Number.isFinite(p?.x+p.z+p.angle)))
    }catch{ /* Layouts are optional in private browsing. */ }
    const canvas=view.canvas
    canvas.addEventListener('pointerdown',e=>{
      if(this.active && e.button===0)this.down=new T.Vector2(e.clientX,e.clientY)
    })
    canvas.addEventListener('pointermove',e=>{
      if(!this.active||!this.cursor||e.pointerType==='touch')return
      const pos=this.point(e)
      this.cursor.visible=!!pos && !e.buttons
      if(pos)this.cursor.position.copy(pos)
      this.refresh()
    })
    canvas.addEventListener('pointerleave',()=>{if(this.cursor){this.cursor.visible=false;this.refresh()}})
    canvas.addEventListener('pointerup',e=>{
      if(!this.active||!this.down||this.down.distanceTo(this.pointer.set(e.clientX,e.clientY))>5)return
      this.down=undefined
      const pos=this.point(e)
      const entry=this.boards[this.index]
      const hit=this.ray.intersectObjects(this.items,true).find(i=>!((i.object as T.Mesh).material as T.Material)?.transparent)
      const id=hit?this.items.indexOf(hit.object.parent as T.Group):pos?entry.findIndex(p=>Math.hypot(p.x-pos.x,p.z-pos.z)<.375):-1
      if(id<0 && !pos){ this.notify('Choose a spot on the board');return }
      this.history[this.index].push(entry.slice())
      if(id>=0) {
        disposeGroup(this.items[id])
        this.items.splice(id,1)
        entry.splice(id,1)
        this.notify('Prop removed')
      } else if(pos) {
        const p={kind:this.kind,x:pos.x,z:pos.z,angle:this.angle}
        entry.push(p)
        this.create(p)
        this.notify(props[p.kind].name+' placed')
      }
      if(this.cursor)this.cursor.visible=false
      this.save()
    })
  }
  private point(e:PointerEvent){
    this.pointer.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight)
    this.ray.setFromCamera(this.pointer,this.view.camera)
    const hit=this.ray.ray.intersectPlane(this.plane,V())
    return hit && Math.abs(hit.x)<16.88 && Math.abs(hit.z)<10.9 ? hit : undefined
  }
  private model(kind:number,angle:number) {
    const model=new T.Group()
    props[kind].build(model,0,0,angle)
    return batch(model)
  }
  private create(p:Prop) {
    const obj=this.model(p.kind,p.angle)
    obj.position.set(p.x,0,p.z)
    this.view.scene.add(obj);this.items.push(obj)
  }
  private save(){
    try{ localStorage.setItem(storageKey,JSON.stringify(this.boards)) }catch { this.notify('Layout saved for this session') }
    this.refresh()
  }
  setScene(i:number){
    this.items.forEach(disposeGroup);this.items=[]
    this.index=i
    this.boards[i].forEach(p=>this.create(p))
    this.refresh()
  }
  toggle(enabled:boolean){
    this.active=enabled
    this.view.canvas.classList.toggle('building',enabled)
    this.tool(this.kind)
  }
  tool(i:number){
    this.kind=i
    if(this.cursor){
      this.cursor.traverse(o=>{if(o instanceof T.Mesh)o.material.dispose()})
      disposeGroup(this.cursor)
      this.cursor=undefined
    }
    if(this.active) {
      const model=this.cursor=this.model(i,this.angle)
      model.traverse(o=>{
        if(o instanceof T.Mesh) {
          o.material=o.material.clone()
          o.material.transparent=true;o.material.opacity=.55
          o.material.depthWrite=false;o.castShadow=false
        }
      })
      model.visible=false
      this.view.scene.add(model)
    }
    this.refresh()
  }
  rotate(){
    this.angle=(this.angle+Math.PI*.5)%(2*Math.PI)
    this.tool(this.kind)
    this.notify('Rotation '+Math.round(this.angle*180/Math.PI)+'°')
  }
  undo(){
    const previous=this.history[this.index].pop()
    if(!previous){this.notify('No edits to undo');return}
    this.boards[this.index]=previous
    this.setScene(this.index)
    this.save()
    this.notify('Edit undone')
  }
}
