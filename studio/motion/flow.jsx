import {mediaUrl} from './media.js'
import React, { useLayoutEffect, useRef } from 'react'
import { Img } from 'remotion'
import { createFlow } from './flow-engine.js'

export function Flow({ l, t }) {
  const scene = useRef(null),
    draw = useRef(null)
  useLayoutEffect(() => {
    draw.current ??= createFlow(scene.current)
    draw.current(t,l.duration)
  }, [t,l.duration])
  const beat=5*t/l.duration
  const ease=(start,end)=>{const u=Math.min(1,Math.max(0,(beat-start)/(end-start)));return u*u*(3-2*u)}
  const flash=Math.exp(-(((beat-4.54)/.113)**2))
  const release=ease(1.35,2.54)
  const full = { position: 'absolute', inset: 0, width: '100%', height: '100%' }
  return (
    <div style={{ height: (l.width * 1920) / 1080 }}>
      <div
        style={{
          position: 'relative',
          width: 1080,
          height: 1920,
          transformOrigin: 'top left',
          transform: 'scale(' + l.width / 1080 + ')',
          overflow: 'hidden',
          background: '#010113',
        }}
      >
        <div
          ref={scene}
          style={{
            ...full,
            '--center-y': '50%',
            background:
              'radial-gradient(ellipse 51% 67% at 50% 45%, #04033166, transparent 82%),linear-gradient(#010111,#010119 58%,#010112)',
          }}
        >
          <canvas data-waves style={full} />
          <svg style={full} viewBox="0 0 1080 1920">
            <g transform="translate(540 960)">
            <circle r={272+release*249} fill="none" stroke="#8eaaff" strokeWidth={3-release*2} opacity={.48*ease(1.34,1.49)*(1-release)**2}/>
            {Array.from({length:74},(_,i)=>{
              const a=i*2.39996+beat*.12
              const d=(i*47%73)/73
              const r=(305+d*350+35*Math.sin(beat+i))*(1-ease(3.35+.36*d,4.54))
              const opacity=ease(.22+d*.8,1.42+d*.6)*(1-ease(4.28,4.54))*(.52+.38*Math.sin(i+beat*3))
              return <circle key={i} cx={Math.cos(a)*r} cy={Math.sin(a)*r} r={1+i%4*.64} opacity={opacity} fill={i%2?'#c1eaff':'#a088ff'}/>
            })}
            </g>
          </svg>
          <div
            data-orbit
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: 536,
              height: 536,
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: '-130%',
                background:
                  'radial-gradient(ellipse 36% 42% at 53% 42%,#2608c340,transparent 78%),radial-gradient(ellipse 38% 39% at 46% 57%,#0621d23d,transparent 80%)',
              }}
            />
            <canvas
              data-light
              style={{
                position: 'absolute',
                inset: '-45%',
                width: '190%',
                height: '190%',
              }}
            />
            <div
              data-portrait
              style={{ ...full, borderRadius: '50%', overflow: 'hidden' }}
            >
              <Img
                src={mediaUrl(l.art)}
                style={{
                  ...full,
                  objectFit: 'cover',
                  objectPosition: 'center top',
                }}
              />
              <div
                style={{
                  ...full,
                  borderRadius: '50%',
                  boxShadow:
                    'inset 0 0 0 1px #9acaff2b,inset 0 0 14px #4869fb1f',
                }}
              />
            </div>
          </div>
          <div
            data-subtitle
            style={{
              position: 'absolute',
              left: 50,
              right: 50,
              bottom: '10%',
              fontSize: l.size,
              fontWeight: 400,
              letterSpacing: '.012em',
              color: l.color,
              textAlign: 'center',
            }}
          >
            {l.text}
          </div>
          <div style={{...full,opacity:flash,background:'radial-gradient(ellipse 38% 0.35% at center,white,transparent),radial-gradient(circle at center,#fff 0%,#8adaff 1%,#4335fe88 6%,transparent 18%)'}}/>
        </div>
        <div style={{...full,background:'black',opacity:ease(4.55,4.92)}}/>
      </div>
    </div>
  )
}
