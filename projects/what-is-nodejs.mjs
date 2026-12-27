// What is Node.js? - A funny faceless explainer video
import { blank, layer, sound, narrate, blue, round } from '../studio/api.mjs'

// Scene 1: The questions (0:00–0:30)
const line1 = await narrate({ text: 'Quick question. What is Node?', start: 0.3 })
const line2 = await narrate({ text: 'Is it a programming language?', start: round(line1[0].duration + 0.6) })
const line3 = await narrate({ text: 'Is it a framework?', start: round(line2[0].start + line2[0].duration + 0.6) })
const line4 = await narrate({ text: 'Is it that circle in data structures that points to another circle? Not today. Sit down, linked list.', start: round(line3[0].start + line3[0].duration + 0.6) })
const line5 = await narrate({ text: 'And why is the node modules folder heavier than your laptop?', start: round(line4[0].start + line4[0].duration + 0.6) })
const scene1End = round(line5[0].start + line5[0].duration + 0.8)

// Scene 2: The big reveal (0:30–1:00)
const line6 = await narrate({ text: 'JavaScript used to live only inside the browser. Its whole life was buttons, pop-ups and annoying ads. It wanted to read files and talk to databases. The browser said no.', start: scene1End + 0.3 })
const line7 = await narrate({ text: 'Then in 2009 Ryan Dahl took Chrome\'s JavaScript engine, V8, and let it run outside the browser. That is Node.js: a runtime that runs JavaScript on your computer or on a server.', start: round(line6[0].start + line6[0].duration + 0.5) })
const scene2End = round(line7[0].start + line7[0].duration + 0.8)

// Scene 3: The waiter (1:00–1:50)
const line8 = await narrate({ text: 'This waiter takes one order and waits in the kitchen until it\'s cooked. Everyone else can enjoy starving.', start: scene2End + 0.3 })
const line9 = await narrate({ text: 'Node takes your order, hands it to the kitchen and moves to the next table. When the food is ready, he brings it. This is non-blocking I/O, and the event loop keeps it organized.', start: round(line8[0].start + line8[0].duration + 0.6) })
const line10 = await narrate({ text: 'His weak point. Your JavaScript runs on one main thread, so heavy calculation blocks everyone unless you move it to a worker thread.', start: round(line9[0].start + line9[0].duration + 0.6) })
const scene3End = round(line10[0].start + line10[0].duration + 0.8)

// Scene 4: Code example (1:50–2:20)
const line11 = await narrate({ text: 'A web server in a few lines.', start: scene3End + 0.3 })
const line12 = await narrate({ text: 'It worked on the first try. This is why we recorded it.', start: round(line11[0].start + line11[0].duration + 2.5) })
const scene4End = round(line12[0].start + line12[0].duration + 0.8)

// Scene 5: npm and goodbye (2:20–2:50)
const line13 = await narrate({ text: 'Node usually comes with npm, a giant store of ready-made code. You ask for one package. It brings its friends.', start: scene4End + 0.3 })
const line14 = await narrate({ text: 'So, what is Node? Not a language. Not a framework. It lets JavaScript leave the browser and get a real job.', start: round(line13[0].start + line13[0].duration + 0.6) })
const line15 = await narrate({ text: 'Like, subscribe, and please don\'t commit node modules to GitHub.', start: round(line14[0].start + line14[0].duration + 0.5) })
const totalSeconds = round(line15[0].start + line15[0].duration + 1)

export default {
  ...blank,
  name: 'What is Node.js?',
  seconds: totalSeconds,
  bg: '#f6f6f9',
  layers: [
    // Scene 1: The questions
    layer('Text', 0, {
      id: 'opening',
      text: 'What is Node?',
      size: 82,
      y: 360,
      color: blue,
      effect: 'Zoom',
      duration: line1[0].duration + 0.5,
    }),
    sound('pop', 0.2, 0.2),
    ...line1,

    // Question marks animation
    layer('Icon', line2[0].start, {
      id: 'question1',
      icon: 'HelpCircle',
      text: '?',
      y: 650,
      x: 400,
      width: 150,
      fill: '#ff523f',
      effect: 'Pop',
      exit: 'Fade',
      duration: 1,
    }),
    layer('Icon', line3[0].start, {
      id: 'question2',
      icon: 'HelpCircle',
      text: '?',
      y: 650,
      x: 680,
      width: 150,
      fill: '#ff523f',
      effect: 'Pop',
      exit: 'Fade',
      duration: 1,
    }),
    sound('click', line2[0].start + 0.1, 0.25),
    ...line2,
    sound('click', line3[0].start + 0.1, 0.3),
    ...line3,

    // Linked list joke
    layer('Text', line4[0].start, {
      id: 'linkedlist',
      text: 'Linked List',
      y: 850,
      size: 48,
      effect: 'Pop',
      exit: 'Shrink',
      duration: line4[0].duration + 0.3,
    }),
    sound('stamp', line4[0].start + 0.1, 0.2),
    ...line4,

    // Heavy folder
    layer('Icon', line5[0].start, {
      id: 'folder',
      icon: 'FolderOpen',
      text: 'node_modules',
      y: 850,
      width: 200,
      fill: '#1935bf',
      effect: 'Pop',
      keys: [{ t: 0.4, y: 850, scale: 1 }, { t: 0.8, y: 920, scale: 1.1 }],
      duration: line5[0].duration + 0.5,
    }),
    sound('stamp', line5[0].start + 0.4, 0.3),
    ...line5,

    // Scene 2: The big reveal
    layer('Box', scene1End, {
      id: 'browser',
      text: 'Browser Jail',
      width: 700,
      height: 400,
      y: 850,
      fill: '#ffffff',
      shadow: true,
      effect: 'Rise',
      duration: 7,
    }),
    layer('Icon', scene1End + 0.3, {
      id: 'js-locked',
      icon: 'Code',
      text: 'JS',
      y: 850,
      width: 180,
      fill: '#f7df1e',
      color: '#000000',
      effect: 'Pop',
      duration: 6,
    }),
    sound('lock', scene1End + 0.3, 0.25),
    ...line6,

    // JS breaking free
    layer('Icon', line7[0].start, {
      id: 'v8-engine',
      icon: 'Cpu',
      text: 'V8',
      y: 700,
      width: 160,
      fill: '#4285f4',
      effect: 'Pop',
      duration: 4,
    }),
    layer('Icon', line7[0].start + 1, {
      id: 'js-free',
      icon: 'Code',
      text: 'Node.js',
      y: 1000,
      width: 200,
      fill: '#68a063',
      color: '#ffffff',
      effect: 'Zoom',
      keys: [{ t: 1, scale: 1 }, { t: 2, scale: 1.2 }],
      duration: line7[0].duration - 0.5,
    }),
    sound('sweep', line7[0].start + 1, 0.3),
    ...line7,

    // Scene 3: The waiter analogy
    layer('Text', scene2End, {
      id: 'restaurant',
      text: 'Restaurant Analogy',
      y: 360,
      size: 60,
      color: blue,
      effect: 'Rise',
      duration: 4,
    }),
    
    // Blocking waiter
    layer('Chat', line8[0].start, {
      id: 'blocking',
      text: 'Waiter 1\nOne order\n> Waiting...\n> Still waiting...',
      y: 850,
      width: 650,
      speed: 0.6,
      effect: 'Rise',
      duration: line8[0].duration + 0.5,
    }),
    sound('type', line8[0].start + 0.2, 0.15),
    ...line8,

    // Non-blocking Node
    layer('Icon', line9[0].start, {
      id: 'node-waiter',
      icon: 'Zap',
      text: 'Node',
      y: 650,
      width: 180,
      fill: '#68a063',
      effect: 'Pop',
      duration: 8,
    }),
    layer('Router', line9[0].start + 0.5, {
      id: 'event-loop',
      icon: 'Route',
      text: 'Request 1\nRequest 2\nRequest 3',
      y: 1000,
      width: 900,
      color: blue,
      effect: 'Pop',
      duration: 7,
    }),
    sound('sweep', line9[0].start + 0.5, 0.25),
    ...line9,

    // Blocking calculation
    layer('Text', line10[0].start, {
      id: 'blocking-calc',
      text: 'Heavy Calculation',
      y: 850,
      size: 52,
      color: '#ff523f',
      effect: 'Pop',
      duration: line10[0].duration + 0.5,
    }),
    layer('Icon', line10[0].start + 0.4, {
      id: 'frozen',
      icon: 'AlertTriangle',
      y: 1050,
      width: 150,
      fill: '#ff523f',
      effect: 'Pop',
      duration: line10[0].duration,
    }),
    sound('lock', line10[0].start + 0.4, 0.3),
    ...line10,

    // Scene 4: Code example
    layer('Text', scene3End, {
      id: 'code-title',
      text: 'Simple Web Server',
      y: 360,
      size: 60,
      color: blue,
      effect: 'Rise',
      duration: 4,
    }),
    
    layer('Box', line11[0].start, {
      id: 'code-bg',
      text: 'Code',
      width: 900,
      height: 600,
      y: 950,
      fill: '#1e1e1e',
      radius: 20,
      effect: 'Rise',
      duration: line11[0].duration + 2.5,
    }),
    layer('Text', line11[0].start + 0.4, {
      id: 'code-text',
      text: 'const http = require(\'node:http\');\n\nhttp.createServer((req, res) => {\n  res.end(\'Hello from Node!\');\n}).listen(3000);',
      y: 950,
      width: 850,
      size: 32,
      color: '#d4d4d4',
      align: 'left',
      effect: 'Type',
      duration: line11[0].duration + 2,
    }),
    sound('type', line11[0].start + 0.4, 0.2),
    ...line11,

    layer('Icon', line12[0].start, {
      id: 'success',
      icon: 'CheckCircle',
      text: 'Works!',
      y: 1200,
      width: 180,
      fill: '#22c55e',
      effect: 'Zoom',
      duration: line12[0].duration + 0.5,
    }),
    sound('notify', line12[0].start, 0.3),
    ...line12,

    // Scene 5: npm and goodbye
    layer('Icon', scene4End, {
      id: 'npm-logo',
      icon: 'Package',
      text: 'npm',
      y: 650,
      width: 200,
      fill: '#cb3837',
      effect: 'Pop',
      duration: 6,
    }),
    
    layer('Storm', line13[0].start + 0.3, {
      id: 'packages',
      text: 'package',
      y: 1050,
      count: 50,
      speed: 0.8,
      color: blue,
      effect: 'Pop',
      duration: line13[0].duration,
    }),
    sound('rush', line13[0].start + 0.3, 0.2),
    ...line13,

    // Final message
    layer('Icon', line14[0].start, {
      id: 'nodejs-final',
      icon: 'Server',
      text: 'Node.js',
      y: 750,
      width: 220,
      fill: '#68a063',
      effect: 'Zoom',
      duration: line14[0].duration + 0.5,
    }),
    layer('Text', line14[0].start + 0.5, {
      id: 'summary',
      text: 'JavaScript Runtime',
      y: 1050,
      size: 48,
      color: blue,
      effect: 'Rise',
      duration: line14[0].duration,
    }),
    ...line14,

    // Call to action
    layer('Text', line15[0].start, {
      id: 'cta',
      text: 'Like • Subscribe • Share',
      y: 850,
      size: 52,
      color: blue,
      effect: 'Pop',
      duration: line15[0].duration + 0.8,
    }),
    layer('Bubble', line15[0].start + 0.5, {
      id: 'warning',
      text: 'Don\'t commit node_modules!',
      y: 1150,
      fill: '#fef3c7',
      color: '#92400e',
      size: 36,
      effect: 'Pop',
      duration: line15[0].duration + 0.3,
    }),
    sound('notify', line15[0].start + 0.5, 0.25),
    ...line15,
  ],
}
