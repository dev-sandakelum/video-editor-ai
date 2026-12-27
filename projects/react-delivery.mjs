import fs from 'node:fs'
const dir='out/React-Next-180/'
const project=JSON.parse(fs.readFileSync(dir+'project.json'))
const stamp=t=>new Date(Math.round(t*1000)).toISOString().slice(11,23).replace('.',',')
const captions=project.layers.filter(l=>l.type==='Caption')
const entries=captions.map((l,i)=>[i+1,stamp(l.start)+' --> '+stamp(Math.min(l.start+l.duration,captions[i+1]?.start??180)),l.text].join('\r\n'))
fs.writeFileSync(dir+'React-Next.srt',entries.join('\r\n\r\n')+'\r\n')
const voices=project.layers.filter(l=>l.bus==='Voice')
const chapters=voices.map((v,i)=>{
const title=project.layers.find(l=>l.screen&&l.type==='Text'&&l.y===280&&Math.floor(l.start/9)===i)
return '## '+stamp(i*9).slice(3,8)+'  '+title.text+'\n\n'+v.transcript.replaceAll('Next J S','Next.js').replaceAll('J S X','JSX')
})
fs.writeFileSync(dir+'Transcript.md','# React + Next.js · Build a trip planner\n\n'+chapters.join('\n\n')+'\n')
console.log(entries.length,chapters.length)
