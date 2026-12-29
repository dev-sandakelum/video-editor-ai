// What is MCP? (Model Context Protocol) — 2m+ Studio Explainer
// Run from project root:
//   node studio.js build projects/what-is-mcp/main.js --out what-is-mcp-build
//   node studio.js render projects/what-is-mcp/exports/what-is-mcp-build/project.json --out what-is-mcp-final
import {
  blank,
  blue,
  layer,
  round,
  sound,
  narrate,
  dashboard,
  socialIcon,
  socialIcons,
  withBackgroundMusic,
} from '../../studio/system/api.js'

const SCOPE = 'what-is-mcp'
const VOICE = 'en-US-AndrewNeural'
const RATE = '+0%'
const ART = (name) => `projects/${SCOPE}/assets/${name}`
const SHARED = (name) => `assets/visuals/${name}`

let seq = 0
const id = (tag) => `mcp-${tag}-${++seq}`

const CHAPTERS = [
  {
    key: 'hook',
    eyebrow: 'EXPLAINER',
    title: 'What is MCP?',
    script:
      "You've probably heard developers talking about MCP. It stands for Model Context Protocol, and it's changing how AI apps connect to the real world.",
  },
  {
    key: 'isolated',
    eyebrow: 'THE PROBLEM',
    title: 'Trapped in a box',
    script:
      "On their own, language models are great at reasoning, yet trapped inside a chat box. They can't read your files, query your database, or message your team without custom glue code.",
  },
  {
    key: 'tangle',
    eyebrow: 'BEFORE MCP',
    title: 'M × N connectors',
    script:
      'Before MCP, every AI app needed its own custom integration for every single tool. Four apps times three services meant twelve fragile connectors. Scale that up, and teams drowned in maintenance.',
  },
  {
    key: 'usbc',
    eyebrow: 'THE ANALOGY',
    title: 'USB-C for AI',
    script:
      'MCP solves this the same way USB-C solved hardware cables. Instead of a drawer full of proprietary plugs, every AI app and every external tool agree to speak one universal standard.',
  },
  {
    key: 'arch',
    eyebrow: 'ARCHITECTURE',
    title: 'Host · Client · Server',
    script:
      'Under the hood, the design is remarkably clean. An MCP Host, like your AI assistant or code editor, creates an MCP Client. That client maintains a dedicated session with lightweight MCP Servers.',
  },
  {
    key: 'primitives',
    eyebrow: 'CORE BUILDING BLOCKS',
    title: 'Three primitives',
    script:
      'Every MCP server exposes three core building blocks. Resources let the model read context like documents or records. Tools let it take real actions, like running a query. And Prompts package reusable workflows.',
  },
  {
    key: 'flow',
    eyebrow: 'LIVE REQUEST',
    title: 'How a call flows',
    script:
      "Watch a single request flow. You ask your assistant to check today's failed builds. The host picks the right tool, sends a structured JSON-RPC request to the server, and streams the result right back.",
  },
  {
    key: 'transports',
    eyebrow: 'TRANSPORTS',
    title: 'Local & remote',
    script:
      'MCP works both locally and in the cloud. For apps running on your laptop, servers talk over standard input and output. For shared team tools, they connect remotely over Streamable HTTP.',
  },
  {
    key: 'ecosystem',
    eyebrow: 'ECOSYSTEM',
    title: 'One server, many apps',
    script:
      'The real magic is reuse. Write one MCP server for your calendar, docs, or chat platform, and any MCP-compatible assistant can immediately use it without rewriting a single line of glue code.',
  },
  {
    key: 'security',
    eyebrow: 'TRUST & SAFETY',
    title: 'You stay in control',
    script:
      'Because tools can touch real data, safety matters. MCP is built around explicit permissions. Your host asks before sensitive actions, scopes what each server can see, and keeps a human in charge.',
  },
  {
    key: 'scale',
    eyebrow: 'THE PAYOFF',
    title: 'From M×N to M+N',
    script:
      'That turns a tangled M times N problem into a clean M plus N network. Build once, connect everywhere, and swap models or tools freely whenever better ones arrive.',
  },
  {
    key: 'outro',
    eyebrow: 'SUMMARY',
    title: 'One open bridge',
    script:
      "So what is MCP? It's the open bridge connecting AI models to your real tools and data. One universal protocol, built for an ecosystem that keeps growing. Thanks for watching.",
  },
]

// Helper: chapter heading + progress pill (pinned above camera)
function header(num, total, eyebrow, title, start, dur) {
  const step = `${String(num).padStart(2, '0')} / ${String(total).padStart(2, '0')}`
  return [
    layer('Box', start, {
      id: id('pill'),
      x: 540,
      y: 232,
      width: 470,
      height: 54,
      radius: 27,
      fill: '#e8edff',
      shadow: false,
      screen: true,
      effect: 'Fade',
      exit: 'Fade',
      duration: dur,
    }),
    layer('Text', start, {
      id: id('eyebrow'),
      text: `${eyebrow}  ·  ${step}`,
      x: 540,
      y: 232,
      width: 450,
      size: 21,
      weight: 800,
      color: blue,
      align: 'center',
      screen: true,
      effect: 'Fade',
      exit: 'Fade',
      duration: dur,
    }),
    layer('Text', start + 0.06, {
      id: id('title'),
      text: title,
      x: 540,
      y: 332,
      width: 960,
      size: 74,
      weight: 800,
      color: '#111526',
      align: 'center',
      screen: true,
      effect: 'Rise',
      exit: 'Defocus',
      duration: round(dur - 0.06),
    }),
  ]
}

// Helper: thin progress bar along bottom edge (pinned)
function progressBar(start, totalSec) {
  return [
    layer('Box', start, {
      id: id('pbg'),
      x: 540,
      y: 1854,
      width: 920,
      height: 10,
      radius: 5,
      fill: '#e1e5f2',
      screen: true,
      duration: totalSec,
    }),
    layer('Box', start, {
      id: id('pfg'),
      x: 80,
      y: 1854,
      width: 2,
      height: 10,
      radius: 5,
      fill: blue,
      screen: true,
      duration: totalSec,
      keys: [
        { t: 0, x: 81, width: 2, ease: 'Linear' },
        { t: totalSec, x: 540, width: 920, ease: 'Linear' },
      ],
    }),
  ]
}

export default async function build() {
  const layers = []
  let t = 0
  const lead = 0.35
  const tail = 0.65

  // 1. Generate narration first and build every beat to real spoken durations
  const spoken = []
  for (let i = 0; i < CHAPTERS.length; i++) {
    const ch = CHAPTERS[i]
    const clipStart = round(t + lead)
    let result
    for (let attempt = 1; attempt <= 4; attempt++) {
      try {
        result = await narrate({
          text: ch.script,
          start: clipStart,
          engine: 'edge',
          voice: VOICE,
          rate: RATE,
          group: 3,
          volume: 1,
          scope: SCOPE,
          style: {
            y: 1470,
            width: 960,
            color: '#111526',
            accent: '#ffffff',
            highlight: blue,
          },
        })
        break
      } catch (err) {
        if (attempt === 4) throw err
        console.warn(`[MCP ${i + 1}] Edge TTS retry ${attempt}/3: ${err.message.split('\n')[0]}`)
        await new Promise((r) => setTimeout(r, 1500 * attempt))
      }
    }
    const voiceDur = result[0].duration
    const beatDur = round(lead + voiceDur + tail)
    spoken.push({ ch, index: i, start: round(t), dur: beatDur, voiceDur, result })
    console.log(
      `[MCP ${String(i + 1).padStart(2, '0')}] ${ch.key.padEnd(10)} start=${t.toFixed(2)}s voice=${voiceDur.toFixed(2)}s beat=${beatDur.toFixed(2)}s`,
    )
    t = round(t + beatDur)
  }

  const totalSeconds = round(t + 0.5)
  console.log(`[MCP TOTAL] ${totalSeconds.toFixed(2)}s (${(totalSeconds / 60).toFixed(2)} min)`)

  // Subtle ambient background glow & progress bar spanning whole film
  layers.push(
    layer('Vector', 0, {
      id: id('aurora'),
      art: SHARED('nova-aurora.svg'),
      x: 540,
      y: 960,
      width: 1080,
      opacity: 0.22,
      duration: totalSeconds,
      effect: 'None',
      exit: 'None',
    }),
  )

  for (const s of spoken) {
    const { ch, index, start, dur, voiceDur, result } = s
    const num = index + 1
    const fx = (name, rel, gain = 0.17) => {
      if (rel >= 0 && rel < dur - 0.1) layers.push(sound(name, round(start + rel), gain))
    }

    // Standard header for every chapter
    layers.push(...header(num, CHAPTERS.length, ch.eyebrow, ch.title, start, dur))

    // ── CHAPTER 1: HOOK ───────────────────────────────────────────────
    if (ch.key === 'hook') {
      layers.push(
        layer('Vector', start, {
          id: id('hook-ring'),
          art: SHARED('nova-ring.svg'),
          x: 540,
          y: 830,
          width: 660,
          opacity: 0.55,
          loop: 'Spin',
          period: 28,
          duration: dur,
          effect: 'Fade',
          exit: 'Defocus',
        }),
        layer('Vector', start + 0.1, {
          id: id('hook-emblem'),
          art: ART('mcp-emblem.svg'),
          x: 540,
          y: 830,
          width: 420,
          loop: 'Breathe',
          amount: 3,
          period: 3.4,
          duration: round(dur - 0.1),
          effect: 'Pop',
          exit: 'Defocus',
        }),
        layer('Bubble', start + 0.7, {
          id: id('hook-sub'),
          text: 'Model Context Protocol',
          x: 540,
          y: 1138,
          width: 610,
          size: 40,
          align: 'center',
          fill: '#ffffff',
          color: blue,
          pad: 22,
          radius: 40,
          shadow: true,
          effect: 'Rise',
          exit: 'Defocus',
          duration: round(dur - 0.7),
        }),
        layer('Bubble', start + voiceDur * 0.52, {
          id: id('hook-tag'),
          text: 'Open Standard · AI ↔ Real World',
          x: 540,
          y: 1244,
          width: 650,
          size: 31,
          align: 'center',
          fill: blue,
          color: '#ffffff',
          pad: 16,
          radius: 34,
          shadow: true,
          effect: 'Pop',
          exit: 'Fade',
          duration: round(dur - voiceDur * 0.52),
        }),
        layer('Camera', start, {
          id: id('cam-hook'),
          duration: dur,
          keys: [
            { t: 0, x: 540, y: 960, scale: 0.96, angle: 0, opacity: 1, blur: 0 },
            { t: dur * 0.75, x: 540, y: 940, scale: 1.03, angle: 0, opacity: 1, blur: 0 },
            { t: dur, x: 540, y: 930, scale: 1.08, angle: 0, opacity: 1, blur: 0 },
          ],
        }),
      )
      fx('pop', 0.12, 0.16)
      fx('notify', 0.72, 0.12)
      fx('sweep', dur - 0.6, 0.15)
    }

    // ── CHAPTER 2: THE PROBLEM (ISOLATED AI) ──────────────────────────
    if (ch.key === 'isolated') {
      const lockAt = round(dur * 0.42)
      layers.push(
        layer('Glow', start + lockAt - 0.1, {
          id: id('iso-glow'),
          color: '#e04335',
          opacity: 0.24,
          duration: round(dur - lockAt + 0.1),
          effect: 'Fade',
          exit: 'Fade',
        }),
        layer('Chat', start, {
          id: id('iso-chat'),
          text: "AI Assistant\n> Check my open bugs & draft a reply\nI can't access your files, database, or tools.",
          icon: 'Bot',
          width: 680,
          y: 910,
          speed: 1.35,
          duration: dur,
          effect: 'Rise',
          exit: 'Defocus',
        }),
        layer('Focus', start + lockAt, {
          id: id('iso-focus'),
          width: 760,
          height: 760,
          y: 910,
          blur: 14,
          radius: 44,
          duration: round(dur - lockAt),
          effect: 'Fade',
          exit: 'Fade',
        }),
        layer('Icon', start + lockAt + 0.08, {
          id: id('iso-lock'),
          icon: 'Lock',
          width: 148,
          y: 850,
          fill: '#d43424',
          color: '#ffffff',
          radius: 500,
          shadow: true,
          effect: 'Pop',
          exit: 'Shrink',
          duration: round(dur - lockAt - 0.08),
        }),
        layer('Bubble', start + lockAt + 0.25, {
          id: id('iso-badge'),
          text: 'No direct tool access',
          x: 540,
          y: 1020,
          width: 540,
          size: 40,
          align: 'center',
          fill: '#ffffff',
          color: '#b42a1d',
          pad: 22,
          radius: 38,
          shadow: true,
          effect: 'Pop',
          exit: 'Defocus',
          duration: round(dur - lockAt - 0.25),
        }),
      )
      fx('type', 0.15, 0.14)
      fx('pop', 1.4, 0.14)
      fx('lock', lockAt, 0.22)
    }

    // ── CHAPTER 3: M x N TANGLE ───────────────────────────────────────
    if (ch.key === 'tangle') {
      layers.push(
        layer('Vector', start, {
          id: id('tangle-svg'),
          art: ART('mcp-tangle.svg'),
          x: 540,
          y: 820,
          width: 920,
          duration: dur,
          effect: 'Pop',
          exit: 'Defocus',
          keys: [
            { t: 0, x: 540, y: 840, scale: 0.94, angle: 0, opacity: 1, blur: 0 },
            { t: 1.2, x: 540, y: 820, scale: 1.0, angle: 0, opacity: 1, blur: 0 },
            { t: dur * 0.65, x: 540, y: 820, scale: 1.02, angle: -0.6, opacity: 1, blur: 0 },
            { t: dur, x: 540, y: 820, scale: 1.0, angle: 0, opacity: 1, blur: 0 },
          ],
        }),
        layer('Counter', start + 0.8, {
          id: id('tangle-count'),
          text: 'Custom connectors',
          x: 540,
          y: 1236,
          from: 1,
          to: 12,
          color: '#d43424',
          fill: '#ffffff',
          width: 560,
          size: 70,
          pad: 26,
          shadow: true,
          speed: 0.62,
          duration: round(dur - 0.8),
          effect: 'Pop',
          exit: 'Defocus',
        }),
      )
      fx('rush', 0.2, 0.16)
      fx('stamp', round(dur * 0.48), 0.18)
      fx('sweep', dur - 0.55, 0.14)
    }

    // ── CHAPTER 4: USB-C ANALOGY ──────────────────────────────────────
    if (ch.key === 'usbc') {
      layers.push(
        layer('Vector', start + 0.1, {
          id: id('usbc-plug'),
          art: ART('mcp-usbc.svg'),
          x: 540,
          y: 820,
          width: 940,
          duration: round(dur - 0.1),
          effect: 'Pop',
          exit: 'Defocus',
          keys: [
            { t: 0, x: 460, y: 820, scale: 0.92, angle: 0, opacity: 1, blur: 0 },
            { t: 1.0, x: 540, y: 820, scale: 1.0, angle: 0, opacity: 1, blur: 0 },
            { t: 2.2, x: 552, y: 820, scale: 1.02, angle: 0, opacity: 1, blur: 0 },
            { t: 2.6, x: 540, y: 820, scale: 1.0, angle: 0, opacity: 1, blur: 0 },
            { t: dur - 0.1, x: 540, y: 820, scale: 1.0, angle: 0, opacity: 1, blur: 0 },
          ],
        }),
        layer('Bubble', start + 0.9, {
          id: id('usbc-b1'),
          text: 'One plug. Every device.',
          x: 540,
          y: 1126,
          width: 580,
          size: 40,
          align: 'center',
          fill: '#ffffff',
          color: '#111526',
          pad: 22,
          radius: 40,
          shadow: true,
          effect: 'Rise',
          exit: 'Defocus',
          duration: round(dur - 0.9),
        }),
        layer('Bubble', start + dur * 0.45, {
          id: id('usbc-b2'),
          text: 'One protocol. Every AI tool.',
          x: 540,
          y: 1236,
          width: 650,
          size: 36,
          align: 'center',
          fill: blue,
          color: '#ffffff',
          pad: 20,
          radius: 38,
          shadow: true,
          effect: 'Pop',
          exit: 'Fade',
          duration: round(dur * 0.55),
        }),
      )
      fx('sweep', 0.1, 0.15)
      fx('lock', 2.25, 0.19)
      fx('notify', round(dur * 0.45), 0.14)
    }

    // ── CHAPTER 5: ARCHITECTURE ───────────────────────────────────────
    if (ch.key === 'arch') {
      layers.push(
        layer('Vector', start, {
          id: id('arch-svg'),
          art: ART('mcp-arch.svg'),
          x: 540,
          y: 848,
          width: 930,
          duration: dur,
          effect: 'Rise',
          exit: 'Defocus',
          keys: [
            { t: 0, x: 540, y: 880, scale: 0.94, angle: 0, opacity: 1, blur: 0 },
            { t: 0.9, x: 540, y: 848, scale: 1.0, angle: 0, opacity: 1, blur: 0 },
            { t: dur * 0.55, x: 540, y: 836, scale: 1.03, angle: 0, opacity: 1, blur: 0 },
            { t: dur, x: 540, y: 848, scale: 1.0, angle: 0, opacity: 1, blur: 0 },
          ],
        }),
        layer('Bubble', start + dur * 0.3, {
          id: id('arch-chip'),
          text: '1 Client ↔ 1 Server Session',
          x: 540,
          y: 1262,
          width: 590,
          size: 32,
          align: 'center',
          fill: '#139a68',
          color: '#ffffff',
          pad: 16,
          radius: 34,
          shadow: true,
          effect: 'Pop',
          exit: 'Fade',
          duration: round(dur * 0.7),
        }),
      )
      fx('sweep', 0.1, 0.15)
      fx('pop', round(dur * 0.3), 0.14)
      fx('pop', round(dur * 0.66), 0.13)
    }

    // ── CHAPTER 6: THREE PRIMITIVES ───────────────────────────────────
    if (ch.key === 'primitives') {
      const cards = [
        {
          y: 620,
          art: 'mcp-resources.svg',
          title: '1. Resources',
          sub: 'Read-only context · files, docs, rows',
          accent: blue,
          at: 0.4,
        },
        {
          y: 890,
          art: 'mcp-tools.svg',
          title: '2. Tools',
          sub: 'Executable actions · query, edit, send',
          accent: '#139a68',
          at: round(dur * 0.38),
        },
        {
          y: 1160,
          art: 'mcp-prompts.svg',
          title: '3. Prompts',
          sub: 'Reusable templates · guided workflows',
          accent: '#e06d1b',
          at: round(dur * 0.68),
        },
      ]
      for (const c of cards) {
        const cdur = round(dur - c.at)
        layers.push(
          layer('Box', start + c.at, {
            id: id('prim-card'),
            x: 540,
            y: c.y,
            width: 890,
            height: 214,
            radius: 40,
            fill: '#ffffff',
            shadow: true,
            effect: 'Rise',
            exit: 'Defocus',
            duration: cdur,
          }),
          layer('Vector', start + c.at + 0.06, {
            id: id('prim-icon'),
            art: ART(c.art),
            x: 214,
            y: c.y,
            width: 146,
            effect: 'Pop',
            exit: 'Defocus',
            duration: round(cdur - 0.06),
          }),
          layer('Text', start + c.at + 0.1, {
            id: id('prim-t'),
            text: c.title,
            x: 618,
            y: c.y - 30,
            width: 600,
            size: 48,
            weight: 800,
            color: c.accent,
            align: 'left',
            effect: 'Rise',
            exit: 'Defocus',
            duration: round(cdur - 0.1),
          }),
          layer('Text', start + c.at + 0.14, {
            id: id('prim-s'),
            text: c.sub,
            x: 618,
            y: c.y + 34,
            width: 600,
            size: 29,
            weight: 600,
            color: '#4c536d',
            align: 'left',
            effect: 'Fade',
            exit: 'Fade',
            duration: round(cdur - 0.14),
          }),
        )
        fx('pop', c.at, 0.15)
      }
    }

    // ── CHAPTER 7: LIVE REQUEST FLOW ──────────────────────────────────
    if (ch.key === 'flow') {
      const routeAt = round(dur * 0.34)
      const doneAt = round(dur * 0.72)
      layers.push(
        layer('Chat', start, {
          id: id('flow-chat'),
          text: "Dev Assistant\n> Check today's failed CI runs\nCalling GitHub MCP tool…",
          icon: 'Terminal',
          width: 660,
          y: 905,
          speed: 1.5,
          duration: dur,
          effect: 'Rise',
          exit: 'Defocus',
        }),
        layer('Focus', start + routeAt, {
          id: id('flow-focus'),
          width: 980,
          height: 760,
          y: 905,
          blur: 14,
          radius: 40,
          duration: round(dur - routeAt),
          effect: 'Fade',
          exit: 'Fade',
        }),
        layer('Router', start + routeAt + 0.05, {
          id: id('flow-router'),
          text: 'JSON-RPC\nCI Tool\nStream Result',
          icon: 'Route',
          width: 920,
          y: 875,
          color: blue,
          speed: 0.72,
          duration: round(dur - routeAt - 0.05),
          effect: 'Pop',
          exit: 'Defocus',
        }),
        layer('Bubble', start + doneAt, {
          id: id('flow-done'),
          text: '✓  3 failed jobs returned in 420 ms',
          x: 540,
          y: 1272,
          width: 760,
          size: 36,
          align: 'center',
          fill: '#139a68',
          color: '#ffffff',
          pad: 22,
          radius: 38,
          shadow: true,
          effect: 'Pop',
          exit: 'Fade',
          duration: round(dur - doneAt),
        }),
      )
      fx('type', 0.15, 0.13)
      fx('sweep', routeAt, 0.16)
      fx('notify', doneAt, 0.16)
    }

    // ── CHAPTER 8: TRANSPORTS ─────────────────────────────────────────
    if (ch.key === 'transports') {
      const rightAt = round(dur * 0.48)
      layers.push(
        layer('Box', start + 0.1, {
          id: id('tr-local-box'),
          x: 540,
          y: 660,
          width: 890,
          height: 310,
          radius: 44,
          fill: '#ffffff',
          shadow: true,
          effect: 'Rise',
          exit: 'Defocus',
          duration: round(dur - 0.1),
        }),
        layer('Icon', start + 0.18, {
          id: id('tr-local-ico'),
          icon: 'Laptop',
          x: 225,
          y: 660,
          width: 140,
          fill: blue,
          color: '#ffffff',
          radius: 38,
          effect: 'Pop',
          exit: 'Defocus',
          duration: round(dur - 0.18),
        }),
        layer('Text', start + 0.2, {
          id: id('tr-local-t'),
          text: 'stdio  (Local)',
          x: 625,
          y: 612,
          width: 560,
          size: 50,
          weight: 800,
          color: blue,
          align: 'left',
          effect: 'Rise',
          exit: 'Defocus',
          duration: round(dur - 0.2),
        }),
        layer('Text', start + 0.26, {
          id: id('tr-local-s'),
          text: 'Runs as a local subprocess.\nFast, private, zero open ports.',
          x: 625,
          y: 700,
          width: 560,
          size: 32,
          weight: 600,
          color: '#4c536d',
          align: 'left',
          effect: 'Fade',
          exit: 'Fade',
          duration: round(dur - 0.26),
        }),
        layer('Box', start + rightAt, {
          id: id('tr-rem-box'),
          x: 540,
          y: 1050,
          width: 890,
          height: 310,
          radius: 44,
          fill: '#ffffff',
          shadow: true,
          effect: 'Rise',
          exit: 'Defocus',
          duration: round(dur - rightAt),
        }),
        layer('Icon', start + rightAt + 0.08, {
          id: id('tr-rem-ico'),
          icon: 'Cloud',
          x: 225,
          y: 1050,
          width: 140,
          fill: '#139a68',
          color: '#ffffff',
          radius: 38,
          effect: 'Pop',
          exit: 'Defocus',
          duration: round(dur - rightAt - 0.08),
        }),
        layer('Text', start + rightAt + 0.1, {
          id: id('tr-rem-t'),
          text: 'Streamable HTTP',
          x: 625,
          y: 1002,
          width: 560,
          size: 48,
          weight: 800,
          color: '#139a68',
          align: 'left',
          effect: 'Rise',
          exit: 'Defocus',
          duration: round(dur - rightAt - 0.1),
        }),
        layer('Text', start + rightAt + 0.16, {
          id: id('tr-rem-s'),
          text: 'Remote cloud & SaaS servers.\nShared across teams with OAuth.',
          x: 625,
          y: 1090,
          width: 560,
          size: 32,
          weight: 600,
          color: '#4c536d',
          align: 'left',
          effect: 'Fade',
          exit: 'Fade',
          duration: round(dur - rightAt - 0.16),
        }),
      )
      fx('pop', 0.16, 0.15)
      fx('pop', rightAt, 0.15)
    }

    // ── CHAPTER 9: ECOSYSTEM (SAFE APP CONSTELLATION) ─────────────────
    if (ch.key === 'ecosystem') {
      const apps = [
        { k: 'gmail', label: 'Gmail', x: 250, y: 610 },
        { k: 'google-drive', label: 'Drive', x: 830, y: 610 },
        { k: 'discord', label: 'Discord', x: 195, y: 860 },
        { k: 'youtube', label: 'YouTube', x: 885, y: 860 },
        { k: 'chrome', label: 'Chrome', x: 250, y: 1110 },
        { k: 'google-maps', label: 'Maps', x: 830, y: 1110 },
      ]
      layers.push(
        layer('Vector', start, {
          id: id('eco-ring'),
          art: SHARED('nova-ring.svg'),
          x: 540,
          y: 860,
          width: 680,
          opacity: 0.55,
          loop: 'Spin',
          period: 24,
          duration: dur,
          effect: 'Fade',
          exit: 'Defocus',
        }),
        layer('Vector', start + 0.1, {
          id: id('eco-hub'),
          art: ART('mcp-emblem.svg'),
          x: 540,
          y: 860,
          width: 240,
          loop: 'Breathe',
          amount: 3,
          period: 3.0,
          duration: round(dur - 0.1),
          effect: 'Pop',
          exit: 'Defocus',
        }),
        ...apps.flatMap((a, idx) => {
          const at = round(0.18 + idx * 0.22)
          const cd = round(dur - at)
          return [
            layer('Box', start + at, {
              id: id('eco-card'),
              x: a.x,
              y: a.y,
              width: 176,
              height: 176,
              radius: 40,
              fill: '#ffffff',
              shadow: true,
              effect: 'Pop',
              exit: 'Defocus',
              duration: cd,
            }),
            socialIcon(a.k, start + at + 0.04, {
              id: id('eco-ico'),
              x: a.x,
              y: a.y - 12,
              width: 108,
              effect: 'Pop',
              exit: 'Defocus',
              duration: round(cd - 0.04),
            }),
            layer('Text', start + at + 0.08, {
              id: id('eco-lbl'),
              text: a.label,
              x: a.x,
              y: a.y + 56,
              width: 160,
              size: 24,
              weight: 700,
              color: '#3c435c',
              align: 'center',
              effect: 'Fade',
              exit: 'Fade',
              duration: round(cd - 0.08),
            }),
          ]
        }),
        layer('Bubble', start + round(dur * 0.42), {
          id: id('eco-pill'),
          text: 'Write once · Use in any MCP app',
          x: 540,
          y: 1272,
          width: 680,
          size: 36,
          align: 'center',
          fill: blue,
          color: '#ffffff',
          pad: 20,
          radius: 38,
          shadow: true,
          effect: 'Pop',
          exit: 'Fade',
          duration: round(dur * 0.58),
        }),
      )
      fx('sweep', 0.1, 0.14)
      fx('pop', 0.5, 0.13)
      fx('notify', round(dur * 0.42), 0.14)
    }

    // ── CHAPTER 10: SECURITY & HUMAN CONTROL ──────────────────────────
    if (ch.key === 'security') {
      const clickAt = round(dur * 0.56)
      layers.push(
        layer('Box', start + 0.1, {
          id: id('sec-card'),
          x: 540,
          y: 860,
          width: 860,
          height: 620,
          radius: 48,
          fill: '#ffffff',
          shadow: true,
          effect: 'Rise',
          exit: 'Defocus',
          duration: round(dur - 0.1),
        }),
        layer('Icon', start + 0.16, {
          id: id('sec-shield'),
          icon: 'Shield',
          x: 540,
          y: 690,
          width: 152,
          fill: blue,
          color: '#ffffff',
          radius: 44,
          shadow: true,
          effect: 'Pop',
          exit: 'Defocus',
          duration: round(dur - 0.16),
        }),
        layer('Text', start + 0.22, {
          id: id('sec-h'),
          text: 'Permission required',
          x: 540,
          y: 836,
          width: 740,
          size: 48,
          weight: 800,
          color: '#111526',
          align: 'center',
          effect: 'Rise',
          exit: 'Defocus',
          duration: round(dur - 0.22),
        }),
        layer('Text', start + 0.28, {
          id: id('sec-body'),
          text: 'Allow "github-server" to open\nissue #42 in your repository?',
          x: 540,
          y: 938,
          width: 720,
          size: 34,
          weight: 500,
          color: '#4c536d',
          align: 'center',
          effect: 'Fade',
          exit: 'Fade',
          duration: round(dur - 0.28),
        }),
        layer('Box', start + 0.34, {
          id: id('sec-deny'),
          x: 365,
          y: 1072,
          width: 280,
          height: 88,
          radius: 44,
          fill: '#eef0f6',
          effect: 'Pop',
          exit: 'Fade',
          duration: round(dur - 0.34),
        }),
        layer('Text', start + 0.36, {
          id: id('sec-denyt'),
          text: 'Deny',
          x: 365,
          y: 1072,
          width: 240,
          size: 34,
          weight: 700,
          color: '#4c536d',
          align: 'center',
          effect: 'Fade',
          exit: 'Fade',
          duration: round(dur - 0.36),
        }),
        layer('Box', start + 0.34, {
          id: id('sec-allow'),
          x: 705,
          y: 1072,
          width: 310,
          height: 88,
          radius: 44,
          fill: '#139a68',
          effect: 'Pop',
          exit: 'Fade',
          duration: round(dur - 0.34),
        }),
        layer('Text', start + 0.36, {
          id: id('sec-allowt'),
          text: 'Allow once',
          x: 705,
          y: 1072,
          width: 280,
          size: 34,
          weight: 800,
          color: '#ffffff',
          align: 'center',
          effect: 'Fade',
          exit: 'Fade',
          duration: round(dur - 0.36),
        }),
        layer('Pointer', start + 0.6, {
          id: id('sec-ptr'),
          text: 'You',
          color: blue,
          x: 420,
          y: 1200,
          clickAt: round(clickAt - 0.6),
          duration: round(dur - 0.6),
          keys: [
            { t: 0, x: 420, y: 1230, scale: 1, angle: 0, opacity: 1, blur: 0 },
            { t: Math.max(0.2, clickAt - 0.8), x: 786, y: 1106, scale: 1, angle: 0, opacity: 1, blur: 0 },
            { t: round(dur - 0.6), x: 786, y: 1106, scale: 1, angle: 0, opacity: 1, blur: 0 },
          ],
        }),
        layer('Vector', start + clickAt + 0.12, {
          id: id('sec-tick'),
          art: SHARED('parts-tick.svg'),
          x: 862,
          y: 1020,
          width: 82,
          effect: 'Pop',
          exit: 'Fade',
          duration: round(dur - clickAt - 0.12),
        }),
      )
      fx('pop', 0.2, 0.14)
      fx('click', clickAt, 0.22)
      fx('lock', clickAt + 0.18, 0.15)
    }

    // ── CHAPTER 11: SCALE WITHOUT CHAOS (M+N) ─────────────────────────
    if (ch.key === 'scale') {
      layers.push(
        layer('Vector', start, {
          id: id('scale-svg'),
          art: ART('mcp-mplusn.svg'),
          x: 540,
          y: 710,
          width: 910,
          duration: dur,
          effect: 'Pop',
          exit: 'Defocus',
        }),
        layer('Orbit', start + 0.5, {
          id: id('scale-orbit'),
          icon: 'Layers',
          text: 'Files\nSQL\nGit\nDocs\nMail\nSlack',
          satellites: [
            socialIcons['google-drive'].src,
            null,
            null,
            socialIcons['medium'].src,
            socialIcons['gmail'].src,
            socialIcons['discord'].src,
          ],
          x: 540,
          y: 1135,
          width: 530,
          color: blue,
          speed: 0.75,
          duration: round(dur - 0.5),
          effect: 'Pop',
          exit: 'Defocus',
        }),
      )
      fx('sweep', 0.08, 0.15)
      fx('pop', 0.65, 0.14)
      fx('notify', round(dur * 0.52), 0.13)
    }

    // ── CHAPTER 12: SUMMARY & CLOSING ─────────────────────────────────
    if (ch.key === 'outro') {
      layers.push(
        layer('Vector', start, {
          id: id('outro-ring'),
          art: SHARED('nova-ring.svg'),
          x: 540,
          y: 625,
          width: 510,
          opacity: 0.5,
          loop: 'Spin',
          period: 32,
          duration: dur,
          effect: 'Fade',
          exit: 'Fade',
        }),
        layer('Vector', start + 0.08, {
          id: id('outro-emblem'),
          art: ART('mcp-emblem.svg'),
          x: 540,
          y: 625,
          width: 295,
          loop: 'Breathe',
          amount: 3,
          period: 3.6,
          duration: round(dur - 0.08),
          effect: 'Pop',
          exit: 'Fade',
        }),
        ...[
          { label: '✓  Standardized protocol', y: 900, at: 0.45 },
          { label: '✓  Build once, reuse everywhere', y: 1002, at: round(dur * 0.3) },
          { label: '✓  Explicit user permissions', y: 1104, at: round(dur * 0.52) },
        ].map((item) =>
          layer('Bubble', start + item.at, {
            id: id('outro-pill'),
            text: item.label,
            x: 540,
            y: item.y,
            width: 720,
            size: 38,
            align: 'center',
            fill: '#ffffff',
            color: '#111526',
            pad: 20,
            radius: 40,
            shadow: true,
            effect: 'Rise',
            exit: 'Fade',
            duration: round(dur - item.at),
          }),
        ),
        layer('Text', start + round(dur * 0.64), {
          id: id('outro-tag'),
          text: 'One protocol. Endless context.',
          x: 540,
          y: 1242,
          width: 900,
          size: 50,
          weight: 800,
          color: blue,
          align: 'center',
          effect: 'Rise',
          exit: 'Fade',
          duration: round(dur - round(dur * 0.64)),
        }),
      )
      fx('pop', 0.1, 0.15)
      fx('notify', round(dur * 0.3), 0.13)
      fx('stamp', round(dur * 0.66), 0.17)
    }

    // Add real narration audio + timed word-synced captions for this chapter
    layers.push(...result)
  }

  // Smooth progress bar pinned across entire film
  layers.push(...progressBar(0, totalSeconds))

  // Assemble project and attach private looping ambient bed with automatic Voice ducking
  const project = {
    ...blank,
    name: 'What is MCP? · Model Context Protocol',
    assetScope: SCOPE,
    bg: '#f6f7fb',
    dots: true,
    seconds: totalSeconds,
    mix: { Voice: 1, Effects: 1, Media: 1, Bed: 0.22 },
    layers,
  }

  return withBackgroundMusic(project, ART('mcp-ambient-bed.wav'), {
    max: 0.22,
    scope: SCOPE,
  })
}
