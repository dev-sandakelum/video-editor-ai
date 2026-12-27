import project from './react-next.mjs'
export default {...project,seconds:9,layers:project.layers.filter(l=>l.start>=171).map(l=>({...l,start:l.start-171}))}
