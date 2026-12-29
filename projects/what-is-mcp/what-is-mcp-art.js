import fs from 'node:fs'
import path from 'node:path'

const outDir = path.resolve('projects/what-is-mcp/assets')
fs.mkdirSync(outDir, { recursive: true })

const writeSvg = (name, body, w, h) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">\n${body}\n</svg>\n`
  fs.writeFileSync(path.join(outDir, name), svg, 'utf8')
  console.log('wrote', path.join('projects/what-is-mcp/assets', name))
}

// 1. Hero MCP Plug Emblem (universal bridge icon)
writeSvg('mcp-emblem.svg', `
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#2244e3"/>
      <stop offset="55%" stop-color="#1935bf"/>
      <stop offset="100%" stop-color="#0d1b7a"/>
    </linearGradient>
    <linearGradient id="hiGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
    <filter id="glow" x="-25%" y="-25%" width="150%" height="150%">
      <feDropShadow dx="0" dy="18" stdDeviation="20" flood-color="#1124b8" flood-opacity="0.32"/>
    </filter>
  </defs>
  <rect x="44" y="44" width="352" height="352" rx="92" fill="url(#bgGrad)" filter="url(#glow)"/>
  <rect x="44" y="44" width="352" height="176" rx="92" fill="url(#hiGrad)"/>
  <rect x="52" y="52" width="336" height="336" rx="84" fill="none" stroke="#8ea4ff" stroke-opacity="0.38" stroke-width="3"/>
  <!-- Connected interlocking arcs symbolizing Model <-> Context <-> Protocol -->
  <g fill="none" stroke="#ffffff" stroke-width="18" stroke-linecap="round" stroke-linejoin="round">
    <path d="M136 276 L208 156 A34 34 0 0 1 266 190 L194 310"/>
    <path d="M194 310 L266 190 A34 34 0 0 1 324 224 L252 344" opacity="0.55"/>
    <line x1="252" y1="296" x2="312" y2="296" stroke-width="16" stroke="#a6bcff"/>
  </g>
  <circle cx="136" cy="276" r="18" fill="#ffffff"/>
  <circle cx="252" cy="344" r="14" fill="#8ea4ff"/>
  <circle cx="316" cy="296" r="16" fill="#63e6be"/>
  <circle cx="236" cy="148" r="10" fill="#a6bcff" opacity="0.9"/>
`, 440, 440)

// 2. Tangled M x N Connectors Diagram
writeSvg('mcp-tangle.svg', `
  <defs>
    <filter id="cardSh" x="-15%" y="-15%" width="130%" height="135%">
      <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#111526" flood-opacity="0.09"/>
    </filter>
    <linearGradient id="redLine" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#e04335"/>
      <stop offset="100%" stop-color="#ff7a59"/>
    </linearGradient>
    <linearGradient id="ambLine" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#c9364a"/>
      <stop offset="100%" stop-color="#f2843a"/>
    </linearGradient>
  </defs>
  <!-- Background panel -->
  <rect x="24" y="24" width="852" height="532" rx="44" fill="#ffffff" stroke="#e4e7f2" stroke-width="3" filter="url(#cardSh)"/>
  <!-- Column labels -->
  <text x="150" y="84" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="24" font-weight="700" fill="#6a718a" letter-spacing="2">AI APPS (4)</text>
  <text x="750" y="84" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="24" font-weight="700" fill="#6a718a" letter-spacing="2">TOOLS (3)</text>
  <!-- 12 tangled spaghetti lines -->
  <g fill="none" stroke-linecap="round" opacity="0.82">
    <path d="M225 148 C390 120, 480 420, 675 186" stroke="url(#redLine)" stroke-width="6"/>
    <path d="M225 148 C410 260, 490 210, 675 314" stroke="#f05a46" stroke-width="5" stroke-dasharray="12 10"/>
    <path d="M225 148 C350 450, 520 350, 675 442" stroke="#d43424" stroke-width="6"/>
    <path d="M225 256 C390 240, 490 110, 675 186" stroke="#f0803c" stroke-width="5"/>
    <path d="M225 256 C390 420, 510 190, 675 314" stroke="url(#ambLine)" stroke-width="6"/>
    <path d="M225 256 C440 310, 480 490, 675 442" stroke="#e04335" stroke-width="5" stroke-dasharray="10 9"/>
    <path d="M225 364 C370 150, 530 280, 675 186" stroke="#c9364a" stroke-width="6"/>
    <path d="M225 364 C410 470, 510 260, 675 314" stroke="#e86f4c" stroke-width="5"/>
    <path d="M225 364 C420 280, 510 410, 675 442" stroke="url(#redLine)" stroke-width="6" stroke-dasharray="14 9"/>
    <path d="M225 472 C360 320, 500 130, 675 186" stroke="#f05a46" stroke-width="5"/>
    <path d="M225 472 C420 190, 510 420, 675 314" stroke="#d43424" stroke-width="6" stroke-dasharray="12 8"/>
    <path d="M225 472 C400 500, 520 390, 675 442" stroke="#e88a3a" stroke-width="5"/>
  </g>
  <!-- Center knot warning badge -->
  <circle cx="450" cy="306" r="54" fill="#fff2f0" stroke="#e04335" stroke-width="5"/>
  <text x="450" y="299" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="30" font-weight="800" fill="#d43424">4×3</text>
  <text x="450" y="330" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="20" font-weight="700" fill="#b42a1d">= 12</text>
  <!-- Left nodes: AI apps -->
  <g font-family="Inter,Segoe UI,Arial,sans-serif" font-size="22" font-weight="700" fill="#111526">
    <rect x="74" y="114" width="152" height="68" rx="22" fill="#f3f4fa" stroke="#cfd5e8" stroke-width="3"/>
    <text x="150" y="156" text-anchor="middle">Chat App</text>
    <rect x="74" y="222" width="152" height="68" rx="22" fill="#f3f4fa" stroke="#cfd5e8" stroke-width="3"/>
    <text x="150" y="264" text-anchor="middle">Code IDE</text>
    <rect x="74" y="330" width="152" height="68" rx="22" fill="#f3f4fa" stroke="#cfd5e8" stroke-width="3"/>
    <text x="150" y="372" text-anchor="middle">Agent</text>
    <rect x="74" y="438" width="152" height="68" rx="22" fill="#f3f4fa" stroke="#cfd5e8" stroke-width="3"/>
    <text x="150" y="480" text-anchor="middle">Desktop</text>
  </g>
  <!-- Right nodes: tools -->
  <g font-family="Inter,Segoe UI,Arial,sans-serif" font-size="22" font-weight="700" fill="#111526">
    <rect x="674" y="152" width="152" height="68" rx="22" fill="#fff4f2" stroke="#f0b6ad" stroke-width="3"/>
    <text x="750" y="194" text-anchor="middle">Files</text>
    <rect x="674" y="280" width="152" height="68" rx="22" fill="#fff4f2" stroke="#f0b6ad" stroke-width="3"/>
    <text x="750" y="322" text-anchor="middle">Database</text>
    <rect x="674" y="408" width="152" height="68" rx="22" fill="#fff4f2" stroke="#f0b6ad" stroke-width="3"/>
    <text x="750" y="450" text-anchor="middle">Slack</text>
  </g>
`, 900, 580)

// 3. USB-C Universal Plug Illustration
writeSvg('mcp-usbc.svg', `
  <defs>
    <linearGradient id="metal" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f2f4fa"/>
      <stop offset="50%" stop-color="#d2d8ea"/>
      <stop offset="100%" stop-color="#a8b2cc"/>
    </linearGradient>
    <linearGradient id="bodyBlue" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#2748eb"/>
      <stop offset="100%" stop-color="#1124b8"/>
    </linearGradient>
    <linearGradient id="cable" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1d2238"/>
      <stop offset="100%" stop-color="#0b0e1a"/>
    </linearGradient>
    <filter id="plugSh" x="-15%" y="-25%" width="130%" height="160%">
      <feDropShadow dx="0" dy="14" stdDeviation="16" flood-color="#1124b8" flood-opacity="0.22"/>
    </filter>
  </defs>
  <!-- Left cord -->
  <rect x="16" y="132" width="136" height="44" rx="22" fill="url(#cable)"/>
  <!-- Blue strain relief -->
  <rect x="132" y="114" width="60" height="80" rx="18" fill="#13269f"/>
  <!-- Plug shell -->
  <g filter="url(#plugSh)">
    <rect x="176" y="76" width="234" height="156" rx="34" fill="url(#bodyBlue)"/>
    <rect x="184" y="84" width="218" height="62" rx="24" fill="#ffffff" fill-opacity="0.14"/>
    <text x="293" y="168" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="54" font-weight="800" fill="#ffffff" letter-spacing="4">MCP</text>
  </g>
  <!-- Metallic universal tip -->
  <rect x="410" y="106" width="92" height="96" rx="18" fill="url(#metal)" stroke="#8893b2" stroke-width="3"/>
  <rect x="430" y="128" width="52" height="16" rx="8" fill="#3a435f"/>
  <rect x="430" y="164" width="52" height="16" rx="8" fill="#3a435f"/>
  <!-- Right receptacle port -->
  <rect x="572" y="62" width="268" height="184" rx="40" fill="#ffffff" stroke="#d5dcf0" stroke-width="4"/>
  <rect x="598" y="104" width="54" height="100" rx="22" fill="#0f173d"/>
  <rect x="615" y="136" width="20" height="36" rx="8" fill="#63e6be"/>
  <text x="742" y="144" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="30" font-weight="800" fill="#1935bf">ONE</text>
  <text x="742" y="182" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="30" font-weight="800" fill="#111526">PORT</text>
  <!-- Signal arrows between tip and port -->
  <path d="M518 154 L558 154 M544 138 L560 154 L544 170" fill="none" stroke="#1935bf" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
`, 860, 308)

// 4. Clean Architecture Diagram (Host -> Client -> Server)
writeSvg('mcp-arch.svg', `
  <defs>
    <filter id="sh2" x="-12%" y="-12%" width="124%" height="130%">
      <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#111526" flood-opacity="0.08"/>
    </filter>
    <linearGradient id="hubGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#2244e3"/>
      <stop offset="100%" stop-color="#1124b8"/>
    </linearGradient>
  </defs>
  <!-- Top: MCP Host -->
  <g filter="url(#sh2)">
    <rect x="90" y="34" width="720" height="176" rx="38" fill="#ffffff" stroke="#d5dcf0" stroke-width="3"/>
    <rect x="128" y="64" width="144" height="44" rx="22" fill="#e8edff"/>
    <text x="200" y="94" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="22" font-weight="800" fill="#1935bf">MCP HOST</text>
    <text x="128" y="152" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="34" font-weight="800" fill="#111526">AI App / Assistant / IDE</text>
    <text x="128" y="186" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="22" font-weight="500" fill="#5e657d">Coordinates models, UX &amp; permissions</text>
  </g>
  <!-- Connectors Host -> Clients -->
  <line x1="270" y1="210" x2="270" y2="278" stroke="#1935bf" stroke-width="6" stroke-linecap="round"/>
  <line x1="450" y1="210" x2="450" y2="278" stroke="#1935bf" stroke-width="6" stroke-linecap="round"/>
  <line x1="630" y1="210" x2="630" y2="278" stroke="#1935bf" stroke-width="6" stroke-linecap="round"/>
  <!-- Middle: MCP Clients -->
  <g filter="url(#sh2)">
    <rect x="150" y="278" width="204" height="92" rx="28" fill="url(#hubGrad)"/>
    <text x="252" y="320" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="24" font-weight="800" fill="#ffffff">Client 1</text>
    <text x="252" y="348" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="18" font-weight="500" fill="#cad6ff">1:1 Session</text>
    <rect x="348" y="278" width="204" height="92" rx="28" fill="url(#hubGrad)"/>
    <text x="450" y="320" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="24" font-weight="800" fill="#ffffff">Client 2</text>
    <text x="450" y="348" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="18" font-weight="500" fill="#cad6ff">1:1 Session</text>
    <rect x="546" y="278" width="204" height="92" rx="28" fill="url(#hubGrad)"/>
    <text x="648" y="320" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="24" font-weight="800" fill="#ffffff">Client 3</text>
    <text x="648" y="348" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="18" font-weight="500" fill="#cad6ff">1:1 Session</text>
  </g>
  <!-- Protocol band -->
  <rect x="114" y="408" width="672" height="46" rx="23" fill="#e8edff"/>
  <text x="450" y="439" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="21" font-weight="800" fill="#1935bf" letter-spacing="2">JSON-RPC 2.0  ·  STDIO OR STREAMABLE HTTP</text>
  <!-- Connectors Clients -> Servers -->
  <line x1="252" y1="370" x2="252" y2="408" stroke="#1935bf" stroke-width="5"/>
  <line x1="450" y1="370" x2="450" y2="408" stroke="#1935bf" stroke-width="5"/>
  <line x1="648" y1="370" x2="648" y2="408" stroke="#1935bf" stroke-width="5"/>
  <line x1="252" y1="454" x2="252" y2="492" stroke="#139a68" stroke-width="5"/>
  <line x1="450" y1="454" x2="450" y2="492" stroke="#139a68" stroke-width="5"/>
  <line x1="648" y1="454" x2="648" y2="492" stroke="#139a68" stroke-width="5"/>
  <!-- Bottom: MCP Servers -->
  <g filter="url(#sh2)">
    <rect x="116" y="492" width="212" height="128" rx="32" fill="#f3fbf7" stroke="#96dfc0" stroke-width="3"/>
    <text x="222" y="546" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="25" font-weight="800" fill="#0d5b3e">Files Server</text>
    <text x="222" y="582" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="20" font-weight="500" fill="#2c7a5c">Docs &amp; code</text>
    <rect x="344" y="492" width="212" height="128" rx="32" fill="#f3fbf7" stroke="#96dfc0" stroke-width="3"/>
    <text x="450" y="546" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="25" font-weight="800" fill="#0d5b3e">DB Server</text>
    <text x="450" y="582" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="20" font-weight="500" fill="#2c7a5c">SQL &amp; records</text>
    <rect x="572" y="492" width="212" height="128" rx="32" fill="#f3fbf7" stroke="#96dfc0" stroke-width="3"/>
    <text x="678" y="546" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="25" font-weight="800" fill="#0d5b3e">API Server</text>
    <text x="678" y="582" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="20" font-weight="500" fill="#2c7a5c">Git &amp; SaaS</text>
  </g>
`, 900, 650)

// 5. Three Primitives Icon Badges
writeSvg('mcp-resources.svg', `
  <rect x="12" y="12" width="136" height="136" rx="36" fill="#e8edff"/>
  <rect x="44" y="34" width="72" height="92" rx="14" fill="#ffffff" stroke="#1935bf" stroke-width="6"/>
  <line x1="60" y1="60" x2="100" y2="60" stroke="#1935bf" stroke-width="6" stroke-linecap="round"/>
  <line x1="60" y1="80" x2="100" y2="80" stroke="#7d95ff" stroke-width="6" stroke-linecap="round"/>
  <line x1="60" y1="100" x2="86" y2="100" stroke="#7d95ff" stroke-width="6" stroke-linecap="round"/>
`, 160, 160)

writeSvg('mcp-tools.svg', `
  <rect x="12" y="12" width="136" height="136" rx="36" fill="#e9f9f2"/>
  <path d="M98 44 A26 26 0 0 0 64 78 L42 100 A10 10 0 0 0 56 114 L78 92 A26 26 0 0 0 112 58 L97 73 L83 59 Z" fill="#139a68"/>
  <circle cx="50" cy="106" r="4" fill="#e9f9f2"/>
`, 160, 160)

writeSvg('mcp-prompts.svg', `
  <rect x="12" y="12" width="136" height="136" rx="36" fill="#fff3e6"/>
  <rect x="34" y="42" width="92" height="66" rx="20" fill="#e06d1b"/>
  <path d="M56 108 L50 124 L72 108 Z" fill="#e06d1b"/>
  <line x1="56" y1="66" x2="104" y2="66" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
  <line x1="56" y1="86" x2="88" y2="86" stroke="#ffd8b5" stroke-width="6" stroke-linecap="round"/>
`, 160, 160)

// 6. Clean M + N Comparison Diagram
writeSvg('mcp-mplusn.svg', `
  <defs>
    <filter id="sh3" x="-12%" y="-12%" width="124%" height="130%">
      <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#111526" flood-opacity="0.08"/>
    </filter>
  </defs>
  <!-- Top bar: Before M x N -->
  <g filter="url(#sh3)">
    <rect x="32" y="28" width="816" height="170" rx="38" fill="#fff4f2" stroke="#f2b8b0" stroke-width="3"/>
    <text x="80" y="90" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="24" font-weight="800" fill="#b42a1d" letter-spacing="1.5">WITHOUT MCP</text>
    <text x="80" y="150" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="56" font-weight="800" fill="#d43424">10 × 10 = 100</text>
    <text x="790" y="138" text-anchor="end" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="26" font-weight="700" fill="#a8362a">custom connectors</text>
  </g>
  <!-- Bottom bar: With MCP M + N -->
  <g filter="url(#sh3)">
    <rect x="32" y="232" width="816" height="184" rx="38" fill="#f1f5ff" stroke="#9ab0ff" stroke-width="4"/>
    <text x="80" y="294" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="24" font-weight="800" fill="#1935bf" letter-spacing="1.5">WITH MCP</text>
    <text x="80" y="362" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="60" font-weight="800" fill="#1935bf">10 + 10 = 20</text>
    <rect x="556" y="302" width="248" height="62" rx="31" fill="#139a68"/>
    <text x="680" y="342" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="26" font-weight="800" fill="#ffffff">80% fewer builds</text>
  </g>
`, 880, 444)
