import { ArrowLeftRight, BellRing, Camera, CarFront, Check, ChevronDown, CircleGauge, CloudFog, CloudRain, Eye, EyeOff, Hammer, LampWallDown, MapPin, Megaphone, MoonStar, Mountain, OctagonAlert, Orbit, Pause, Play, RotateCcw, RotateCw, ScanLine, Store, Sun, Tent, TrainFront, TrafficCone, TreePalm, Undo2, Volume2, VolumeX, X, Building2, createElement, type IconNode } from 'lucide'
import { skyNames, cameraNames } from './render'
import { trains } from './trains'
import { props } from './props'
import './style.css'

export const places = [
  ['KLCC & Bukit Bintang','Neon Loop'],
  ['KL Sentral & Brickfields','Switching Yard'],
  ['Batu Caves & Karak','Karak Viaduct'],
]
type Option='place'|'sky'|'angle'|'train'
const menus: Record<Option,{name:string,options:string[],icons?:IconNode[],sub?:string[]}>={
  place:{name:'Select scene',options:places.map(s=>s[0]),sub:places.map(s=>s[1]),icons:[Building2,TrainFront,Mountain]},
  sky:{name:'Time & weather',options:skyNames,icons:[Sun,CloudRain,MoonStar,CloudFog]},
  angle:{name:'Camera view',options:cameraNames,icons:[Orbit,ScanLine,CircleGauge,Camera,Building2]},
  train:{name:'Select train',options:trains.map(t=>t.name),sub:trains.map(t=>t.line)}
}
export interface Controls {
  select: (name:Option,i:number)=>void
  action: (name:string)=>void
  throttle: (n:number)=>void
  tool: (i:number)=>void
}
const icon=(i:IconNode,s=20)=>createElement(i,{width:s,height:s,'stroke-width':1.85,'aria-hidden':'true'}).outerHTML
const down=icon(ChevronDown,16)
const button=(id:string,i:IconNode,name:string)=>`<button id="${id}" class="glass square" title="${name}" aria-label="${name}">${icon(i)}</button>`
const hex=(col:number)=>'#'+col.toString(16).padStart(6,'0')
const art=(i:number)=>{
  const t=trains[i],trim=hex(t.trim),belt=hex(t.belt)
  const windows=[0,1,2,3,4,5,6,7,8,9,10].map(n=>`<rect x="${7+n*8}" y="15" width="6" height="10" rx="1.3" fill="#354557"/><path d="M${8+n*8} 16h4l-4 8" fill="#8cabc2"/>`).join('')
  return `<svg viewBox="0 0 126 66" class="train-art" aria-hidden="true">
    <defs>
      <linearGradient id="body${i}" x2="0" y2="1"><stop stop-color="white"/><stop offset=".54" stop-color="#bbcad5"/><stop offset="1" stop-color="#70808d"/></linearGradient>
      <linearGradient id="nose${i}" x2=".4" y2=".9"><stop stop-color="white"/><stop offset="1" stop-color="#bdc7ce"/></linearGradient>
    </defs>
    <path d="M1 53L99 64l26-8-81-9" opacity=".4"/>
    <g transform="matrix(.96 0.11 0 1 2 5)">
      <rect x="7" y="35" width="90" height="8" rx="2" fill="#191e26" />
      <g fill="#59616d" stroke="#11151b" stroke-width="2">${[13,23,64,75].map(x=>`<circle cx="${x}" cy="43" r="4"/>`).join('')}</g>
      <rect x="2" y="6" width="94" height="33" rx="3" fill="url(#body${i})"/>
      <path d="M3 11H94V14H3Z" fill="${trim}"/><path fill="#101820" d="M3 14h90v12H3Z"/>
      ${windows}
      <path d="M2 30H93V33H2Z" fill="${trim}"/><path d="M2 34H94V41H2Z" fill="${belt}"/>
      ${[14,62].map(x=>`<path d="M${x} 14v23h16V14m-8 0v23" fill="none" stroke="#bbc6d3" stroke-width="1.6"/>`).join('')}
    </g>
    <path fill="#ebf2f8" d="M5 11l22-5 81 5-22 10z"/>
    <path fill="#8796a9" d="M18 10l10-4 36 3-11 5zM61 14l10-5 21 1-12 6z"/>
    <path fill="url(#nose${i})" d="M86 21Q102 7 112 13Q120 17 122 41Q122 53 113 56L96 60Q90 60 88 52Z"/>
    <path fill="${trim}" d="M85 25Q97 11 113 13L116 17Q101 16 92 28L93 40L122 34L122 39L90 46Z"/>
    <path fill="#0e1927" d="M89 25Q102 13 115 16Q120 22 121 36L92 42Q88 32 89 25Z"/>
    <path fill="#3c5263" d="M92 28L116 23L119 34L94 39Z"/>
    <path fill="#ffbe4f" d="M98 24l13-3v-2l-13 3Z"/>
    <path fill="${belt}" d="M88 48Q93 54 122 45L120 52Q115 57 97 60L89 56Z"/>
    <path stroke="#43526b" stroke-width="2" d="M94 48l7-2M114 43l5-1"/>
    <path stroke="white" stroke-width="2" d="M94 47l7-2M114 42l5-1"/>
  </svg>`
}
const gauge=Array.from({length:35},(_,i)=>`<path d="M44 3v${i%4===0?7:4}" transform="rotate(${-125+i*250/34} 44 44)"/>`).join('')
const tools=[Store,LampWallDown,TreePalm,CarFront,TrafficCone,Tent]
export class HUD {
  app=document.querySelector<HTMLElement>('#app')!
  selected={place:0,sky:0,angle:0,train:0}
  menu?:Option
  private timer=0
  private $=(id:string)=>document.getElementById(id)!
  private slider:HTMLInputElement
  constructor(private controls:Controls) {
    this.app.innerHTML=`<main id="interface">
      <header>
        <div class="identity"><img src="/mark.svg" alt=""/><h1>KL <span>RAILCRAFT</span></h1></div>
        <div class="picker" id="place-wrap"><button class="glass pick" id="place"></button></div>
        <div class="gap"></div>
        <div class="picker" id="sky-wrap"><button class="glass pick" id="sky"></button></div>
        <div class="picker" id="angle-wrap"><button class="glass pick" id="angle"></button></div>
        <button id="build" class="glass pick" title="Builder mode (B)"><span class="builderIcon">${icon(Hammer)}</span><span>Builder</span></button>
        <div class="split"></div>
        ${button('sound',VolumeX,'Enable sound (M)')}${button('hide',EyeOff,'Hide controls (H)')}
      </header>
      <aside id="builder" class="glass" hidden>
        <div class="builderHeader"><strong>Scene builder</strong><button id="closeBuilder" aria-label="Exit builder">${icon(X)}</button></div>
        <p>Tap the board to place a prop. Tap it again to remove it.</p>
        <div id="tools">${props.map((p,i)=>`<button data-prop="${i}">${icon(tools[i],23)}${p.name}</button>`).join('')}</div>
        <div class="edit"><button id="rotate">${icon(RotateCw,16)} Rotate</button><button id="undo">${icon(Undo2,16)} Undo</button></div>
      </aside>
      <section id="console" class="glass" aria-label="Train controls">
        <div class="picker" id="train-wrap"><button class="pick" id="train"></button></div>
        <span class="rule"></span>
        <div class="dash"><svg viewBox="0 0 88 76" aria-hidden="true">${gauge}</svg><b id="speed">0</b><span>km/h</span></div>
        <button id="play" aria-label="Start train" title="Start train (Space)">${icon(Play,23)}</button>
        <div id="power">
          <div class="meter"><label for="throttle">Throttle</label><output id="val" for="throttle">0%</output></div>
          <input type="range" id="throttle" min="0" max="100" value="0" aria-label="Throttle"/>
          <div class="ticks"></div>
        </div>
        <span class="rule right"></span>
        <div class="actions">
          <button id="reverse" title="Reverse direction (R)">${icon(ArrowLeftRight,21)}Reverse</button>
          <button id="horn" title="Horn and station chime (C)">${icon(Megaphone,21)}Horn</button>
          <button id="brake" title="Emergency brake (E)">${icon(OctagonAlert,22)}E-Brake</button>
        </div>
      </section>
      <div id="status" role="status" class="glass" hidden></div>
    </main>
    <button class="glass square" id="show" title="Show controls (H)" aria-label="Show controls" hidden>${icon(Eye)}</button>`
    this.slider=this.$('throttle') as HTMLInputElement
    this.slider.oninput=()=>controls.throttle(+this.slider.value)
    for(const name of Object.keys(menus) as Option[]) {
      this.updatePicker(name,0)
      this.$(name).onclick=()=>this.openMenu(name)
    }
    for(const name of ['play','reverse','horn','brake','sound','hide','show','build','closeBuilder','rotate','undo']) {
      this.$(name).onclick=()=>{this.close(); controls.action(name)}
    }
    this.$('tools').querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>controls.tool(i))
    document.addEventListener('pointerdown',e=>{if(!(e.target as Element).closest('.picker'))this.close()})
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape' && this.menu){this.close();return}
      if(e.key===' '&&(e.target as HTMLElement).closest('button')&&e.target===document.activeElement && (e.target as HTMLElement).matches(':focus-visible'))return
      const action=({' ':'play',e:'brake',r:'reverse',c:'horn',h:'hide',m:'sound',b:'build',escape:'escape'} as Record<string,string>)[e.key.toLowerCase()]
      if(action && !e.repeat && !e.altKey && !e.ctrlKey && !e.metaKey){
        e.preventDefault(); controls.action(action)
      }
    })
  }
  close(){
    if(this.menu)this.$(this.menu).setAttribute('aria-expanded','false')
    this.menu=undefined
    document.querySelector('.menu')?.remove()
  }
  updatePicker(key:Option,i:number) {
    const a=menus[key]
    this.selected[key]=i
    const el=this.$(key)
    const sym=key==='place'?MapPin:key==='angle'?Camera:a.icons?.[i]
    const name=a.options[i]
    const label=key==='train'?`<span class="train-name"><strong>${name}</strong><small>${trains[i].line}</small></span>`:`<span>${name}</span>`
    el.innerHTML=(sym?icon(sym):art(i))+label+down
    el.title=a.name+' · '+name
    el.setAttribute('aria-label',el.title)
    el.setAttribute('aria-expanded','false')
  }
  private openMenu(key:Option){
    const open=this.menu===key
    this.close()
    if(open)return
    this.menu=key
    const menu=document.createElement('div')
    menu.className='menu glass'
    const a=menus[key]
    menu.innerHTML=`<div class="micro">${a.name}</div>`
    a.options.forEach((name,i)=>{
      const entry=document.createElement('button')
      const active=i===this.selected[key]
      entry.innerHTML=`${a.icons?icon(a.icons[i]):art(i)}<span>${name}${a.sub?`<small>${a.sub[i]}</small>`:''}</span>${active?icon(Check,17):''}`
      entry.classList.toggle('active',active)
      entry.onclick=()=>{
        this.close()
        this.updatePicker(key,i)
        this.controls.select(key,i)
      }
      menu.append(entry)
    })
    this.$(key+'-wrap').append(menu)
    this.$(key).setAttribute('aria-expanded','true')
  }
  setBuilder(on:boolean) {
    this.$('builder').hidden=!on
    this.$('build').classList.toggle('selected',on)
    this.$('build').setAttribute('aria-pressed',String(on))
  }
  setTool(n:number){
    this.$('tools').querySelectorAll('button').forEach((btn,i)=>btn.classList.toggle('selected',i===n))
  }
  hide(on:boolean){
    this.$('interface').hidden=on
    this.$('show').hidden=!on
  }
  speed(value:number,max:number){
    this.$('speed').textContent=String(Math.round(value))
    document.querySelectorAll('.dash path').forEach((p,i)=>p.classList.toggle('lit',i<=value/max*34))
  }
  setThrottle(n:number){
    this.slider.value=String(n)
    this.slider.style.setProperty('--p',n+'%')
    this.$('val').textContent=n+'%'
    const playing=n>0
    this.$('play').innerHTML=icon(playing?Pause:Play,23)
    this.$('play').title=playing?'Stop train (Space)':'Start train (Space)'
    this.$('play').setAttribute('aria-label',this.$('play').title)
    this.$('play').classList.toggle('playing',playing)
  }
  setSound(on:boolean) {
    const s=this.$('sound')
    s.innerHTML=icon(on?Volume2:VolumeX)
    s.title=on?'Mute sound (M)':'Enable sound (M)'
    s.setAttribute('aria-label',s.title)
  }
  reverse(reversed:boolean){
    this.$('reverse').classList.toggle('selected',reversed)
    this.$('reverse').setAttribute('aria-pressed',String(reversed))
  }
  notify(message:string,type=''){
    const node=this.$('status')
    window.clearTimeout(this.timer)
    node.hidden=false
    node.innerHTML=(type==='horn'?icon(BellRing,17):type==='home'?icon(RotateCcw,17):'')+message
    this.timer=window.setTimeout(()=>node.hidden=true,type==='horn'?3500:1750)
  }
}
