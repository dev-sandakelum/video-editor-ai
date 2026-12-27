import React from 'react'
import {AbsoluteFill,Audio,Composition,Series,registerRoot,staticFile,useCurrentFrame,spring} from 'remotion'
import story from './story.json'
import {z} from 'zod'
const schema=z.object({
 accent:z.string(),bed:z.string().optional(),
 scenes:z.array(z.object({
  layout:z.enum(['Inbox','Map','Traffic','Result']),
  title:z.string(),question:z.string(),reply:z.string(),line:z.string(),
  nodes:z.array(z.string()).max(6),voice:z.string(),seconds:z.number().min(2),
  wordStarts:z.array(z.number()).optional()
 }))
})
import './style.css'

const frames=s=>Math.round(s.seconds*30)
const duration=p=>p.scenes.reduce((n,s)=>n+frames(s),0) || 1
const pop=(frame)=>spring({frame:Math.max(0,frame),fps:30,config:{damping:15,stiffness:145}})
function Scene({s}){
 const f=useCurrentFrame(), end=frames(s)-f
 const map=s.layout==='Map', rush=s.layout==='Traffic'
 const words=s.line.split(/\s+/)
 const active=s.wordStarts?.length===words.length?Math.max(0,s.wordStarts.findLastIndex(t=>t<=f/30)):Math.min(words.length-1,Math.floor(Math.max(0,f-5)*words.length/(s.seconds*30-27)))
 const start=Math.floor(active/3)*3
 const scale=(.89+.11*pop(f))-(map?.4:rush?.24:0)*pop(f-12)
 return <AbsoluteFill className="scene" style={{opacity:Math.min(1,end/7),transform:'translateY('+ (1-pop(f))*55+'px)'}}>
 {s.voice&&<Audio src={staticFile(s.voice)} startFrom={0}/>}
 <h1>{s.title}</h1>
 <div className="world" style={{transform:'scale('+scale+')'}}>
 {map&&s.nodes.slice(0,6).map((label,i)=>{
 const x=[-610,0,610,-610,0,610][i],y=[-210,-600,-210,210,600,210][i]
 const t=pop(f-15-i*6)
 return <React.Fragment key={i}>
 <div className="wire" style={{width:Math.hypot(x,y)*t,transform:'rotate('+Math.atan2(y,x)+'rad)'}}/>
 <div className="node" style={{transform:'translate('+x+'px,'+y+'px) scale('+t+')'}}><b>{'◇◎✦⇄◈◷'[i]}</b>{label}</div>
 </React.Fragment>
 })}
 <div className="card">
 <header><strong>✦</strong><div>Nova <small>Delivery assistant</small><aside>● Online</aside></div></header>
 <div className="bubble">Hi, how can I help?</div>
 <div className="bubble blue" style={{transform:'scale('+pop(f-9)+')'}}>{s.question}</div>
 <div className="bubble" style={{opacity:pop(f-21)}}>{f<34?'• • •':s.reply}</div>
 {s.layout==='Result'&&<div className="receipt" style={{transform:'scale('+pop(f-40)+')'}}>✓ &nbsp; {s.reply}</div>}
 <footer>{f<9?s.question.slice(0,Math.ceil(f*s.question.length/9)):'Message Nova…'}<b>↑</b></footer>
 </div>
 </div>
 {rush&&Array.from({length:26},(_,i)=><div key={i} className="burst" style={{left:(i*337%940)-70,top:450+i*193%880,transform:'scale('+pop(f-17-i*2)+') rotate('+(i%5-2)*3+'deg)'}}>{s.question}</div>)}
 <section>{words.slice(start,start+3).map((w,i)=><span key={i} className={i+start===active?'on':''}>{w}</span>)}</section>
 </AbsoluteFill>
}
function Film({accent,scenes,bed}){
 if(!scenes.length) return <AbsoluteFill style={{background:'#f6f7fb'}}/>
 return <AbsoluteFill style={{'--ink':accent,background:'#f6f7fb'}}>
 {bed&&<Audio src={staticFile(bed)} volume={.15}/>}
 <Series>{scenes.map((s,i)=><Series.Sequence key={i} durationInFrames={frames(s)} name={s.title}><Scene s={s}/></Series.Sequence>)}</Series>
 </AbsoluteFill>
}
registerRoot(()=> <Composition schema={schema} id="Nova" component={Film} width={1080} height={1920} fps={30} defaultProps={story} durationInFrames={duration(story)} calculateMetadata={({props})=>({durationInFrames:duration(props)})}/>)
