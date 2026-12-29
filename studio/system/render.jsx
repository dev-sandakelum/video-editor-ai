import React from 'react'
import {registerRoot,Composition} from 'remotion'
import {Film} from '../motion/film.jsx'
import {blank as project} from './model.js'
registerRoot(()=> <Composition id="Editor" component={Film} defaultProps={{project}} width={1080} height={1920} fps={30} durationInFrames={360} calculateMetadata={({props})=>({durationInFrames:Math.round(props.project.seconds*30)})}/>)
