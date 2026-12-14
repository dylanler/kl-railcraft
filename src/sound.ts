// Generate the wheel rhythm, motor, rain and station tones in the browser.
export class RailAudio {
  enabled=false
  private context?:AudioContext
  private out!:GainNode
  private rain!:GainNode
  private motor!:OscillatorNode
  private hum!:GainNode
  private buffer!:AudioBuffer
  private nextBeat=0
  private speechTimer=0
  enable(on:boolean) {
    if(!this.context && on) {
      if(typeof AudioContext==='undefined')return false
      const ac=this.context=new AudioContext()
      this.out=ac.createGain()
      this.out.connect(ac.destination)
      this.buffer=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate)
      const noise=this.buffer.getChannelData(0)
      for(let i=0;i<noise.length;i++)noise[i]=Math.random()*2-1
      this.rain=ac.createGain()
      this.rain.gain.value=0
      this.rain.connect(this.out)
      const source=ac.createBufferSource()
      source.buffer=this.buffer;source.loop=true
      const filter=ac.createBiquadFilter()
      filter.type='lowpass';filter.frequency.value=2100
      source.connect(filter).connect(this.rain)
      source.start()
      this.motor=ac.createOscillator()
      this.motor.type='triangle'
      this.hum=ac.createGain()
      this.hum.gain.value=0
      this.motor.connect(this.hum).connect(this.out)
      this.motor.start()
    }
    if(!this.context)return false
    if(on)void this.context.resume()
    this.enabled=on
    this.out.gain.setTargetAtTime(on?.52:0,this.context.currentTime,.025)
    if(!on){
      clearTimeout(this.speechTimer)
      window.speechSynthesis?.cancel()
    }
    return on
  }
  private tone(f:number,start:number,duration:number,loudness:number,type:OscillatorType='sine') {
    const ac=this.context!
    const tone=ac.createOscillator(),volume=ac.createGain()
    tone.type=type
    tone.frequency.value=f
    volume.gain.setValueAtTime(.0001,start)
    volume.gain.linearRampToValueAtTime(loudness,start+.025)
    volume.gain.exponentialRampToValueAtTime(.0001,start+duration)
    tone.connect(volume).connect(this.out)
    tone.start(start);tone.stop(start+duration)
  }
  private noise(t:number,length:number,hz:number,volume:number){
    const ac=this.context!,source=ac.createBufferSource(),gain=ac.createGain(),filter=ac.createBiquadFilter()
    filter.type='bandpass';filter.frequency.value=hz
    source.buffer=this.buffer
    source.connect(filter).connect(gain).connect(this.out)
    gain.gain.setValueAtTime(volume,t)
    gain.gain.exponentialRampToValueAtTime(.001,t+length)
    source.start(t,Math.random()*1.3,length)
  }
  update(speed:number,raining:boolean){
    const ac=this.context
    if(!ac || !this.enabled)return
    const t=ac.currentTime
    this.motor.frequency.setTargetAtTime(46+speed*1.62,t,.1)
    this.hum.gain.setTargetAtTime(Math.min(.105,speed*.004),t,.12)
    this.rain.gain.setTargetAtTime(raining?.31:0,t,.25)
    if(speed>2 && this.nextBeat<t+.095) {
      const when=Math.max(t,this.nextBeat)
      const beat=Math.min(1.18,20/speed+.075)
      for(const d of [0,beat*.287]) {
        this.noise(when+d,.128,1380,.416)
        this.tone(178,when+d,.104,.176,'triangle')
        this.tone(572,when+d,.054,.067)
      }
      this.nextBeat=when+beat
    }
  }
  brake(){
    if(!this.enabled)return
    const t=this.context!.currentTime
    this.noise(t,.821,5755,.68)
    this.tone(960,t,.42,.056)
  }
  announce(place:string) {
    if(!this.enabled)return
    const t=this.context!.currentTime
    for(const f of [311,392,466])this.tone(f,t,.86,.14,'triangle')
    for(const [i,f] of [659.26,830.61,987.77].entries()){
      this.tone(f,t+.65+i*.222,1.365,.227)
      this.tone(f*2,t+.65+i*.222,.734,.036)
    }
    if(!window.speechSynthesis)return
    clearTimeout(this.speechTimer)
    window.speechSynthesis.cancel()
    this.speechTimer=window.setTimeout(()=>{
      const station=place==='KLCC'?'K L C C':place.replace(/^KL /,'K L ')
      const voice=new SpeechSynthesisUtterance('Next station: '+station)
      const english=speechSynthesis.getVoices().filter(v=>/^en(-|$)/i.test(v.lang))
      voice.voice=english.find(v=>v.lang==='en-MY')??english[0]??null
      voice.lang=voice.voice?.lang??'en-GB'
      voice.rate=.97;voice.volume=.8
      speechSynthesis.speak(voice)
    },1510)
  }
}
