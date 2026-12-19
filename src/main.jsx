import { useEffect, useMemo, useState } from 'react'
import './styles.css'

const DEFAULT_FORM = {
  topic: 'A small 2D Godot game about rebuilding a lighthouse',
  audience: 'Players who like cozy puzzle games',
  platform: 'PC + Web',
  tone: 'Smart + practical',
  format: '2D puzzle prototype',
  duration: '1–2 week build'
}

const PAYMENT_PLANS = [
  { key: 'prototype_pack', name: 'Prototype Launch Pack', price: '$4.99', cadence: 'one time', summary: 'A focused boost for your next Godot prototype.', bullets: ['25 premium generations', '3D Godot planning', 'Export-ready build plans'] },
  { key: 'forge_pro', name: 'Forge Pro', price: '$7.99', cadence: 'per month', summary: 'A deeper planning desk for consistent development.', bullets: ['100 generations monthly', 'Live YouTube research', 'Saved history + ad-free studio'] }
]

const FALLBACK_IDEAS = [
  {
    id: 'godot-01', title: 'Lighthouse Keeper',
    hook: 'Rebuild a storm-battered lighthouse one tiny repair at a time — but every light you restore changes the island.',
    summary: 'A cozy 2D puzzle prototype where players route power, repair rooms, and choose which parts of the island wake up first.',
    angle: 'A compact resource-routing loop with strong atmosphere and readable progression.', duration: '1–2 week build', format: '2D puzzle prototype', score: 'High signal', why: 'Small scope, clear loop, and a strong visual identity.',
    scenes: [
      { time: '00:00', title: 'Player promise', detail: 'Move through a dark lighthouse and restore one working beam.' },
      { time: '00:30', title: 'Core loop', detail: 'Explore, collect parts, connect power nodes, then test the light.' },
      { time: '02:00', title: 'First choice', detail: 'Let the player choose between the harbor, greenhouse, or radio room.' },
      { time: '04:00', title: 'Escalation', detail: 'Add storms that scramble routes and force a faster repair decision.' },
      { time: '06:00', title: 'Prototype win', detail: 'End with a lit island silhouette and one unlocked story beat.' }
    ],
    assets: [
      { type: 'Godot scenes', items: ['Main.tscn level scene', 'Modular lighthouse room scenes', 'Reusable interactable scene'], color: 'green' },
      { type: '2D art', items: ['16x16 tileset', 'Keeper character spritesheet', 'Three repair-state props'], color: 'blue' },
      { type: 'Godot features', items: ['Grid-based power nodes', 'Resource signals', 'Save state with Resource'], color: 'lilac' },
      { type: 'Audio', items: ['Storm ambience', 'Switch and repair SFX', 'Short discovery stinger'], color: 'orange' },
      { type: 'UI + polish', items: ['Repair radial menu', 'Objective tracker', 'Colorblind-safe power paths'], color: 'pink' }
    ],
    research: [
      { title: 'Godot 2D puzzle architecture', query: 'Godot 4 2D puzzle game architecture signals grid', purpose: 'Study scene composition, signals, and a clean reusable interactable pattern.' },
      { title: 'Godot TileMap workflow', query: 'Godot 4 TileMap layered tileset tutorial', purpose: 'Reference a lightweight tileset workflow for a small prototype.' },
      { title: 'Godot save systems', query: 'Godot 4 save game Resource tutorial', purpose: 'Compare simple save approaches before adding persistence.' }
    ]
  },
  {
    id: 'godot-02', title: 'Pocket Weather Station',
    hook: 'Predict the next storm with three instruments, one tiny island, and data that keeps changing.',
    summary: 'A top-down observation game where reading wind, cloud, and tide signals lets the player plan safe routes for island residents.',
    angle: 'Make information the mechanic: the player wins by noticing patterns, not by moving faster.', duration: '1–2 week build', format: 'Top-down observation prototype', score: 'Clear loop', why: 'A satisfying information mechanic with minimal art requirements.',
    scenes: [
      { time: '00:00', title: 'Read the island', detail: 'Show three instruments and a boat waiting at the dock.' },
      { time: '00:45', title: 'Make a forecast', detail: 'Let the player compare wind direction, cloud color, and tide level.' },
      { time: '02:00', title: 'Commit a route', detail: 'Choose which delivery boat can safely leave before the storm.' },
      { time: '04:00', title: 'Learn the pattern', detail: 'Introduce one false signal and a more reliable visual clue.' },
      { time: '06:00', title: 'Score the forecast', detail: 'Reward correct predictions with new instruments and island reactions.' }
    ],
    assets: [
      { type: 'Godot scenes', items: ['Island map scene', 'Instrument panel scene', 'Boat route scene'], color: 'green' },
      { type: '2D art', items: ['Top-down island tileset', 'Animated weather icons', 'Three boat sprites'], color: 'blue' },
      { type: 'Godot features', items: ['Autoload weather state', 'Timer-driven forecast cycle', 'Data-driven Resource instruments'], color: 'lilac' },
      { type: 'Audio', items: ['Wind intensity layers', 'Instrument click SFX', 'Soft success cue'], color: 'orange' },
      { type: 'UI + polish', items: ['Forecast timeline', 'Accessible icon legend', 'End-of-day summary panel'], color: 'pink' }
    ],
    research: [
      { title: 'Godot autoload state', query: 'Godot 4 autoload game state tutorial', purpose: 'Learn a small, maintainable state layer for changing weather data.' },
      { title: 'Godot timers and signals', query: 'Godot 4 Timer signals gameplay tutorial', purpose: 'Reference clean time-based events for forecast cycles.' },
      { title: 'Godot data driven design', query: 'Godot 4 custom Resource data driven game design', purpose: 'See how to keep instruments and rules editable without hardcoding.' }
    ]
  },
  {
    id: 'godot-03', title: 'Garden of Small Machines',
    hook: 'Grow a tiny mechanical garden by programming friendly robots with only three commands.',
    summary: 'A cozy automation puzzle where players place simple instructions, watch the machines work, and redesign the garden when the system breaks.',
    angle: 'A friendly first programming game with visual feedback and a deliberately tiny command set.', duration: '1 month vertical slice', format: 'Cozy automation prototype', score: 'Best learning loop', why: 'Teaches one mechanic at a time and creates shareable solutions.',
    scenes: [
      { time: '00:00', title: 'The tiny machine', detail: 'Place a robot beside a seed and give it one command.' },
      { time: '00:40', title: 'Three commands', detail: 'Introduce move, water, and turn as the entire first level vocabulary.' },
      { time: '02:00', title: 'A broken garden', detail: 'Let the player debug a loop by watching the robot repeat a mistake.' },
      { time: '04:00', title: 'Share the solution', detail: 'Show a compact replay card that can be saved or shared as text.' },
      { time: '06:00', title: 'Vertical slice', detail: 'End with a greenhouse upgrade and a new puzzle modifier.' }
    ],
    assets: [
      { type: 'Godot scenes', items: ['Level scene with grid', 'Robot character scene', 'Command palette scene'], color: 'green' },
      { type: '2D art', items: ['Modular garden tiles', 'Four-frame robot animation', 'Seed and plant states'], color: 'blue' },
      { type: 'Godot features', items: ['Command queue Resource', 'Grid movement tween', 'Undo with state snapshots'], color: 'lilac' },
      { type: 'Audio', items: ['Soft robot motor loop', 'Plant growth chime', 'Error beep with pitch shift'], color: 'orange' },
      { type: 'UI + polish', items: ['Drag-and-drop command row', 'Step-through debug button', 'Level complete card'], color: 'pink' }
    ],
    research: [
      { title: 'Godot grid movement', query: 'Godot 4 grid based movement 2D puzzle tutorial', purpose: 'Study predictable grid movement and tween timing.' },
      { title: 'Godot undo systems', query: 'Godot 4 undo redo state snapshots puzzle game', purpose: 'Compare simple snapshot approaches for forgiving puzzle design.' },
      { title: 'Godot drag and drop UI', query: 'Godot 4 drag and drop Control nodes tutorial', purpose: 'Reference a command palette that feels good on desktop and web.' }
    ]
  }
]

function Icon({ name, size = 18 }) {
  const paths = {
    spark: <><path d="m12 2 1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2Z" /><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" /></>,
    play: <path d="m9 5 10 7-10 7V5Z" fill="currentColor" stroke="none" />,
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    copy: <><rect x="8" y="8" width="11" height="11" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>,
    external: <><path d="M14 5h5v5" /><path d="m19 5-8 8" /><path d="M18 13v4a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" /></>,
    clock: <><circle cx="12" cy="12" r="8" /><path d="M12 8v4l2.5 1.5" /></>,
    video: <><rect x="3" y="6" width="13" height="12" rx="2" /><path d="m16 10 5-3v10l-5-3" /></>,
    layers: <><path d="m12 3 8 4-8 4-8-4 8-4Z" /><path d="m4 12 8 4 8-4" /><path d="m4 16 8 4 8-4" /></>,
    film: <><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 4v16M16 4v16M4 8h4M16 8h4M4 16h4M16 16h4" /></>,
    refresh: <><path d="M20 11a8 8 0 0 0-14.7-4L4 9" /><path d="M4 4v5h5" /><path d="M4 13a8 8 0 0 0 14.7 4L20 15" /><path d="M20 20v-5h-5" /></>,
    bookmark: <path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18l-6-4-6 4V4Z" />,
    sliders: <><path d="M4 6h8" /><path d="M16 6h4" /><path d="M4 12h3" /><path d="M11 12h9" /><path d="M4 18h9" /><path d="M17 18h3" /><circle cx="14" cy="6" r="2" /><circle cx="9" cy="12" r="2" /><circle cx="15" cy="18" r="2" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>
  }
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}

function getStoredSession() {
  try {
    const session = JSON.parse(localStorage.getItem('videoforge-session'))
    return session?.version === 2 ? session : null
  } catch {
    return null
  }
}

const DEFAULT_UI_SETTINGS = {
  font: 'inter',
  accent: '#c8f35a',
  ink: '#080c12',
  panel: '#0d131c',
  text: '#eef1e9',
  radius: 'sharp',
  density: 'comfortable',
  adPlacement: 'monetization'
}

const FONT_OPTIONS = [
  { key: 'inter', label: 'Inter', value: "'Inter', ui-sans-serif, system-ui, sans-serif" },
  { key: 'system', label: 'System sans', value: 'ui-sans-serif, system-ui, sans-serif' },
  { key: 'mono', label: 'IBM Plex Mono', value: "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace" },
  { key: 'serif', label: 'Readable serif', value: 'Georgia, Cambria, "Times New Roman", serif' }
]

const AD_PLACEMENTS = [
  { key: 'monetization', label: 'Monetization panel', detail: 'Near the plan cards, where free-tier context is clearest.' },
  { key: 'brief', label: 'After creative brief', detail: 'Between the brief controls and generated ideas.' },
  { key: 'ideas', label: 'Below idea shelf', detail: 'After the idea cards, before the saved-session notice.' },
  { key: 'board', label: 'Production board', detail: 'At the end of the selected Godot build plan.' },
  { key: 'footer', label: 'Footer', detail: 'At the bottom of the workspace, away from creation controls.' },
  { key: 'hidden', label: 'Off / hidden', detail: 'Keep the free-tier placeholder hidden until a network is ready.' }
]

function getStoredUiSettings() {
  try {
    const settings = JSON.parse(localStorage.getItem('videoforge-ui-settings'))
    return settings ? { ...DEFAULT_UI_SETTINGS, ...settings } : DEFAULT_UI_SETTINGS
  } catch {
    return DEFAULT_UI_SETTINGS
  }
}

function youtubeUrl(query) {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`
}

function getCustomerId() {
  try {
    const saved = localStorage.getItem('videoforge-customer-id')
    if (saved) return saved
    const created = globalThis.crypto?.randomUUID?.() || `vf-${Date.now()}-${Math.random().toString(36).slice(2)}`
    localStorage.setItem('videoforge-customer-id', created)
    return created
  } catch {
    return `vf-session-${Date.now()}`
  }
}

const DIRECT_VIDEO_LIBRARY = [
  { title: 'How to make 3D Games in Godot', channel: 'Brackeys', url: 'https://www.youtube.com/watch?v=ke5KpqcoiIU', why: 'A complete 3D pass covering greyboxing, physics, assets, scene workflows, collision, lighting, and cameras.', source: 'curated' },
  { title: 'How to Use SIGNALS Correctly in Godot 4', channel: 'DevWorm', url: 'https://www.youtube.com/watch?v=Q1w02E4H-as', why: 'A practical signals walkthrough for making scenes and gameplay systems communicate cleanly.', source: 'curated' },
  { title: 'Tilemap Tutorial — Create a 2D RPG in Godot 4', channel: 'Game Development Center', url: 'https://www.youtube.com/watch?v=-kfBkdv8Z2E', why: 'A Godot 4 TileMapLayer workflow with terrain sets, collisions, animation, and depth.', source: 'curated' }
]

const SIMILAR_GAME_LIBRARY = [
  [
    { title: 'Outer Wilds', reason: 'Study curiosity-led exploration, environmental clues, and a world that rewards observation.' },
    { title: 'The Witness', reason: 'Study how one readable rule can grow into a deep puzzle language.' },
    { title: 'Return of the Obra Dinn', reason: 'Study investigation through small clues and player-made deductions.' }
  ],
  [
    { title: 'Into the Breach', reason: 'Study compact tactical choices, readable information, and small-board clarity.' },
    { title: 'Mini Metro', reason: 'Study elegant resource routing and a loop that stays understandable as it grows.' },
    { title: 'Papers, Please', reason: 'Study information-driven decisions and feedback from simple tools.' }
  ],
  [
    { title: 'Factorio', reason: 'Study automation chains, readable production feedback, and satisfying iteration.' },
    { title: 'Baba Is You', reason: 'Study systems that let players understand and recombine rules.' },
    { title: 'Opus Magnum', reason: 'Study visual programming, iteration, and shareable solutions.' }
  ]
]

function referenceData(index = 0, is3D = false) {
  const videos = is3D ? [DIRECT_VIDEO_LIBRARY[0], DIRECT_VIDEO_LIBRARY[1], DIRECT_VIDEO_LIBRARY[2]] : [DIRECT_VIDEO_LIBRARY[2], DIRECT_VIDEO_LIBRARY[1], DIRECT_VIDEO_LIBRARY[0]]
  return { videos, similarGames: SIMILAR_GAME_LIBRARY[index % SIMILAR_GAME_LIBRARY.length] }
}

function localIdeas(form) {
  const topic = form.topic.trim() || 'your next creative project'
  const topicShort = topic.replace(/[.!?]+$/, '')
  const is3D = /3d/i.test(form.format) || /\b3d\b/i.test(topic)
  return FALLBACK_IDEAS.map((idea, index) => ({
    ...idea,
    id: `local-${Date.now()}-${index}`,
    title: index === 0 ? `${topicShort.split(' ').slice(0, 3).join(' ')}: Signal Repair` : index === 1 ? `${topicShort}: Forecast Loop` : `${topicShort}: Tiny Machines`,
    hook: index === 0 ? `What if ${topicShort.toLowerCase()} became a game mechanic players can feel in one minute?` : idea.hook,
    summary: index === 0 ? `A focused Godot prototype that turns ${topicShort.toLowerCase()} into a playable loop with a clear first win.` : idea.summary,
    angle: index === 1 ? `Make ${topicShort.toLowerCase()} the core loop, then keep the first playable version intentionally small.` : idea.angle,
    format: form.format,
    duration: form.duration,
    assets: idea.assets.map((group) => group.type === '2D art' && is3D ? { ...group, type: '3D art', items: ['Low-poly environment kit', 'Player character model', 'Three animation-ready props'] } : group.type === 'Godot features' && is3D ? { ...group, items: ['Camera3D + spring arm setup', 'CollisionShape3D physics', 'Resource-driven interaction data'] } : group),
    ...referenceData(index, is3D),
    research: idea.research.map((item) => ({ ...item, query: `Godot 4 ${topicShort} ${item.query}` }))
  }))
}

function Field({ label, children, hint }) {
  return <label className="field"><span className="field-label">{label}</span>{children}{hint && <span className="field-hint">{hint}</span>}</label>
}

function Tag({ children, tone = 'default' }) {
  return <span className={`tag tag-${tone}`}>{children}</span>
}

function IdeaCard({ idea, index, selected, onSelect }) {
  return <article className={`idea-card ${selected ? 'is-selected' : ''}`} style={{ '--delay': `${index * 45}ms` }}>
    <div className="card-topline"><span className="eyebrow mono">0{index + 1} / CONCEPT</span><Tag tone={selected ? 'green' : 'muted'}>{selected ? 'Selected' : idea.score}</Tag></div>
    <h3>{idea.title}</h3>
    <p className="hook">“{idea.hook}”</p>
    <p className="summary">{idea.summary}</p>
    <p className="angle"><span className="mono">CORE LOOP</span>{idea.angle}</p>
    <div className="idea-meta"><span><Icon name="clock" size={14} /> {idea.duration}</span><span><Icon name="film" size={14} /> {idea.format}</span></div>
    <div className="card-footer"><span className="why"><span className="signal-dot" /> {idea.why}</span><button className={selected ? 'button button-selected' : 'button button-ghost'} onClick={() => onSelect(idea.id)}>{selected ? <><Icon name="check" size={15} /> On board</> : <>Select idea <Icon name="arrow" size={15} /></>}</button></div>
  </article>
}

function AssetGroup({ group }) {
  return <div className="asset-group">
    <div className="asset-heading"><span className={`asset-dot asset-${group.color}`} /><span>{group.type}</span><span className="asset-count">{group.items.length} items</span></div>
    <ul>{group.items.map((item) => <li key={item}><span className="check-box"><Icon name="check" size={12} /></span>{item}</li>)}</ul>
  </div>
}

function ProductionBoard({ idea, form, onCopy, adSlot }) {
  const videos = idea?.videos || referenceData(0, /3d/i.test(form.format)).videos
  const similarGames = idea?.similarGames || referenceData(0, /3d/i.test(form.format)).similarGames
  if (!idea) return <aside className="board empty-board"><div className="empty-icon"><Icon name="bookmark" size={23} /></div><span className="eyebrow mono">SELECT AN IDEA</span><h2>Your Godot board is waiting.</h2><p>Choose the strongest game signal from the shelf and this column will turn it into a buildable Godot plan.</p></aside>
  return <aside className="board">
    <div className="board-head"><div><span className="eyebrow mono"><span className="signal-dot" /> SELECTED GODOT SIGNAL</span><h2>{idea.title}</h2></div><button className="button button-ghost board-copy" title="Copy Godot build plan" onClick={() => onCopy(idea)}><Icon name="copy" size={15} /> Copy plan</button></div>
    <p className="board-summary">{idea.angle}</p>
    <div className="board-stats"><div><span className="stat-label mono">FORMAT</span><strong>{form.format}</strong></div><div><span className="stat-label mono">SCOPE</span><strong>{form.duration}</strong></div><div><span className="stat-label mono">PLATFORM</span><strong>{form.platform}</strong></div></div>
    <section className="board-section"><div className="section-title"><span className="section-number">01</span><div><span className="eyebrow mono">BUILD MAP</span><h3>Godot build outline</h3></div></div><div className="scene-list">{idea.scenes.map((scene) => <div className="scene" key={scene.time}><span className="scene-time mono">{scene.time}</span><div><strong>{scene.title}</strong><p>{scene.detail}</p></div></div>)}</div></section>
    <section className="board-section"><div className="section-title"><span className="section-number">02</span><div><span className="eyebrow mono">GODOT KIT</span><h3>Assets + features to build</h3></div></div><div className="asset-list">{idea.assets.map((group) => <AssetGroup key={group.type} group={group} />)}</div></section>
    <section className="board-section"><div className="section-title"><span className="section-number">03</span><div><span className="eyebrow mono">GODOT VIDEO SHELF</span><h3>Watch these first</h3></div></div><p className="board-note">{videos.some((video) => video.source === 'youtube-api') ? 'Live YouTube API matches for this Godot brief. Open one to learn the exact feature behind the concept.' : 'Direct Godot tutorial videos are ready. Live YouTube search is optional; curated links stay available when it is not configured.'}</p><div className="research-list">{videos.map((video) => <a className="research-card video-card" href={video.url} target="_blank" rel="noreferrer" key={video.url}><div className="research-icon"><Icon name="play" size={13} /></div><div className="research-copy"><strong>{video.title}</strong><span>{video.why}</span><small className="mono">{video.channel} / {video.source === 'youtube-api' ? 'LIVE YOUTUBE' : 'CURATED VIDEO'}</small></div><Icon name="external" size={15} /></a>)}</div><div className="section-title similar-title"><span className="section-number">04</span><div><span className="eyebrow mono">INSPIRATION CHECK</span><h3>Similar games to study</h3></div></div><p className="board-note">Borrow patterns, not content. Use these references to understand what makes the loop readable and memorable.</p><div className="similar-list">{similarGames.map((game) => <div className="similar-card" key={game.title}><strong>{game.title}</strong><span>{game.reason}</span></div>)}</div><div className="section-title similar-title"><span className="section-number">05</span><div><span className="eyebrow mono">SEARCH BACKUP</span><h3>More Godot references</h3></div></div><div className="research-list">{idea.research.map((item) => <a className="research-card" href={youtubeUrl(item.query)} target="_blank" rel="noreferrer" key={item.title}><div className="research-icon"><Icon name="play" size={13} /></div><div className="research-copy"><strong>{item.title}</strong><span>{item.purpose}</span><small className="mono">YT SEARCH / {item.query}</small></div><Icon name="external" size={15} /></a>)}</div></section>
    <div className="next-step"><span className="next-icon"><Icon name="arrow" size={16} /></span><div><span className="eyebrow mono">NEXT MOVE</span><strong>Build the core loop before polishing the menu.</strong></div></div>{adSlot}
  </aside>
}

function AdSlot({ placement }) {
  const location = AD_PLACEMENTS.find((item) => item.key === placement)
  return <section className="ad-slot" aria-label={`Free tier sponsor space preview: ${location?.label || 'selected placement'}`}>
    <div className="ad-slot-topline"><span className="eyebrow mono">FREE STUDIO / SPONSOR SPACE</span><span className="tag tag-muted">PLACEMENT PREVIEW</span></div>
    <strong>Free users can keep generating.</strong>
    <span>This is a non-live placeholder at the selected location. Connect an approved publisher ID before serving network ads.</span>
  </section>
}

function CustomizePanel({ settings, onChange, onSave, onReset, onClose }) {
  return <section className="customize-panel">
    <div className="customize-head"><div><span className="eyebrow mono">STUDIO CONTROL / UI CUSTOMIZER</span><h2>Make the workspace yours.</h2><p>These settings are saved in this browser and apply to your VideoForge owner view.</p></div><button className="icon-button" onClick={onClose} aria-label="Close customization panel">×</button></div>
    <div className="customize-grid">
      <div className="customize-section"><div className="customize-section-title"><span className="section-number">01</span><div><span className="eyebrow mono">VISUAL SYSTEM</span><h3>Type, color, and shape</h3></div></div><div className="customize-fields">
        <Field label="Interface font"><select value={settings.font} onChange={(event) => onChange('font', event.target.value)}>{FONT_OPTIONS.map((font) => <option key={font.key} value={font.key}>{font.label}</option>)}</select></Field>
        <Field label="Accent color"><div className="color-control"><input type="color" value={settings.accent} onChange={(event) => onChange('accent', event.target.value)} /><span className="mono">{settings.accent.toUpperCase()}</span></div></Field>
        <Field label="Background color"><div className="color-control"><input type="color" value={settings.ink} onChange={(event) => onChange('ink', event.target.value)} /><span className="mono">{settings.ink.toUpperCase()}</span></div></Field>
        <Field label="Panel color"><div className="color-control"><input type="color" value={settings.panel} onChange={(event) => onChange('panel', event.target.value)} /><span className="mono">{settings.panel.toUpperCase()}</span></div></Field>
        <Field label="Text color"><div className="color-control"><input type="color" value={settings.text} onChange={(event) => onChange('text', event.target.value)} /><span className="mono">{settings.text.toUpperCase()}</span></div></Field>
        <Field label="Corner style"><select value={settings.radius} onChange={(event) => onChange('radius', event.target.value)}><option value="sharp">Sharp / studio</option><option value="soft">Soft / friendly</option></select></Field>
        <Field label="Content density"><select value={settings.density} onChange={(event) => onChange('density', event.target.value)}><option value="compact">Compact</option><option value="comfortable">Comfortable</option><option value="spacious">Spacious</option></select></Field>
      </div></div>
      <div className="customize-section"><div className="customize-section-title"><span className="section-number">02</span><div><span className="eyebrow mono">FREE-TIER SUPPORT</span><h3>Choose the sponsor location</h3></div></div><p className="customize-note">This controls only the labeled free-tier placeholder. Forge Pro stays ad-free regardless of the selected location.</p><div className="placement-list">{AD_PLACEMENTS.map((placement) => <label className={`placement-option ${settings.adPlacement === placement.key ? 'is-selected' : ''}`} key={placement.key}><input type="radio" name="ad-placement" value={placement.key} checked={settings.adPlacement === placement.key} onChange={() => onChange('adPlacement', placement.key)} /><span><strong>{placement.label}</strong><small>{placement.detail}</small></span><span className="placement-check">{settings.adPlacement === placement.key ? 'ON' : ''}</span></label>)}</div><details className="ad-guide"><summary>Ad setup guide</summary><ol><li>Choose a network such as Google AdSense and review its current publisher and site-approval requirements.</li><li>Create and verify the publisher account, then add the production domain.</li><li>Copy the publisher ID and the ad-unit or slot ID supplied after approval.</li><li>Replace this placeholder with the network's approved script/component on the server-rendered ad slot; keep secrets and consent logic out of client-only storage.</li><li>Label ads clearly, never encourage accidental clicks, respect privacy/consent requirements, and test with the network's test mode first.</li><li>Keep the Forge Pro branch ad-free and re-check layout on mobile before going live.</li></ol></details></div>
    </div>
    <div className="customize-actions"><span className="customize-save-note"><span className="signal-dot" /> Apply changes to this browser only.</span><div><button className="button button-ghost" onClick={onReset}>Reset defaults</button><button className="button button-primary" onClick={onSave}>Save and apply <Icon name="check" size={14} /></button></div></div>
  </section>
}

function MonetizationPanel({ plans, onCheckout, checkoutBusy, adPlacement }) {
  const forgePro = plans.includes('forge_pro')
  return <section className="monetization-panel">
    <div className="monetization-head"><div><span className="eyebrow mono">STUDIO ACCESS</span><h2>Keep building, your way.</h2></div><span className="payment-badge mono">STRIPE TEST MODE</span></div>
    <p className="monetization-copy">Free planning stays available with a small sponsor space. Paid plans fund the tools and remove the limits that matter during development.</p>
    <div className="plan-grid">{PAYMENT_PLANS.map((plan) => {
      const active = plans.includes(plan.key)
      return <article className={`plan-card ${active ? 'plan-active' : ''}`} key={plan.key}><div className="plan-top"><span className="plan-name">{plan.name}</span>{active && <span className="tag tag-green">Active</span>}</div><div className="plan-price">{plan.price}<small>{plan.cadence}</small></div><p>{plan.summary}</p><ul>{plan.bullets.map((bullet) => <li key={bullet}><span className="check-box"><Icon name="check" size={11} /></span>{bullet}</li>)}</ul><button className={active ? 'button button-selected plan-button' : 'button button-primary plan-button'} disabled={active || checkoutBusy} onClick={() => onCheckout(plan.key)}>{active ? 'Unlocked' : checkoutBusy ? 'Opening checkout…' : 'Choose plan'}{!active && <Icon name="arrow" size={14} />}</button></article>
    })}</div>
    {!forgePro && adPlacement === 'monetization' && <AdSlot placement={adPlacement} />}
  </section>
}

function ReviewStars({ value, onChange }) {
  const interactive = typeof onChange === 'function'
  return <div className={`review-stars ${interactive ? 'review-stars-input' : ''}`} role={interactive ? 'radiogroup' : undefined} aria-label={interactive ? 'Choose a star rating' : `${value} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((star) => interactive
      ? <button type="button" key={star} className={star <= value ? 'is-filled' : ''} onClick={() => onChange(star)} aria-label={`${star} star${star === 1 ? '' : 's'}`} aria-pressed={star === value}>★</button>
      : <span key={star} className={star <= value ? 'is-filled' : ''}>★</span>)}
  </div>
}

function reviewDate(value) {
  try {
    return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value))
  } catch {
    return 'Recently'
  }
}

function SiteReviews({ reviews, stats, form, onFormChange, onSubmit, submitting }) {
  return <section className="reviews-section" id="reviews">
    <div className="section-header"><div><span className="eyebrow mono">03 / SITE SIGNAL</span><h2>What builders say <span className="count-badge">{stats.count}</span></h2></div><div className="review-summary"><strong>{stats.count ? stats.average.toFixed(1) : '—'}</strong><ReviewStars value={Math.round(stats.average || 0)} /><span>{stats.count ? `${stats.count} ${stats.count === 1 ? 'review' : 'reviews'}` : 'Be the first to leave a signal'}</span></div></div>
    <div className="review-layout">
      <div className="review-list">{reviews.length ? reviews.map((review) => <article className="review-card" key={review.id}><div className="review-card-head"><div><strong>{review.displayName}</strong><span className="review-date mono">{reviewDate(review.createdAt)}</span></div><ReviewStars value={review.rating} /></div><p>“{review.review}”</p></article>) : <div className="review-empty"><span className="empty-icon"><Icon name="spark" size={18} /></span><strong>No public reviews yet.</strong><span>Your first note can help other Godot builders decide whether VideoForge fits their workflow.</span></div>}</div>
      <form className="review-form" onSubmit={onSubmit}><div><span className="eyebrow mono">LEAVE A SIGNAL</span><h3>Share your experience</h3><p className="review-form-note">No email or password required. Keep it useful and avoid personal information.</p></div><label className="field"><span className="field-label">Display name</span><input required maxLength={80} value={form.displayName} onChange={(event) => onFormChange('displayName', event.target.value)} placeholder="Your name" /></label><div className="review-rating-field"><span className="field-label">Rating</span><ReviewStars value={form.rating} onChange={(value) => onFormChange('rating', value)} /></div><label className="field"><span className="field-label">Review</span><textarea required maxLength={600} minLength={12} value={form.review} onChange={(event) => onFormChange('review', event.target.value)} placeholder="What helped, what could be better?" /><span className="field-hint">{form.review.length}/600 characters</span></label><button className="button button-primary review-submit" type="submit" disabled={submitting}>{submitting ? 'Saving review…' : <>Publish review <Icon name="arrow" size={15} /></>}</button></form>
    </div>
  </section>
}

export default function App() {
  const stored = getStoredSession()
  const storedUi = getStoredUiSettings()
  const [form, setForm] = useState(stored?.form || DEFAULT_FORM)
  const [ideas, setIdeas] = useState(stored?.ideas || FALLBACK_IDEAS)
  const [selectedId, setSelectedId] = useState(stored?.selectedId || FALLBACK_IDEAS[0].id)
  const [generating, setGenerating] = useState(false)
  const [notice, setNotice] = useState(stored ? 'Restored your last studio session.' : 'Ready when you are. Tune the brief, then generate.')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [customerId] = useState(getCustomerId)
  const [entitlementPlans, setEntitlementPlans] = useState([])
  const [checkoutBusy, setCheckoutBusy] = useState(false)
  const [uiSettings, setUiSettings] = useState(storedUi)
  const [draftUiSettings, setDraftUiSettings] = useState(storedUi)
  const [customizeOpen, setCustomizeOpen] = useState(false)
  const [reviews, setReviews] = useState([])
  const [reviewStats, setReviewStats] = useState({ average: 0, count: 0 })
  const [reviewForm, setReviewForm] = useState({ displayName: '', rating: 5, review: '' })
  const [reviewSubmitting, setReviewSubmitting] = useState(false)
  const selectedIdea = useMemo(() => ideas.find((idea) => idea.id === selectedId) || ideas[0], [ideas, selectedId])
  const forgePro = entitlementPlans.includes('forge_pro')
  const font = FONT_OPTIONS.find((option) => option.key === uiSettings.font) || FONT_OPTIONS[0]
  const uiStyle = { '--font-ui': font.value, '--chartreuse': uiSettings.accent, '--ink': uiSettings.ink, '--panel': uiSettings.panel, '--text': uiSettings.text, '--radius': uiSettings.radius === 'soft' ? '11px' : '3px', '--density-scale': uiSettings.density === 'compact' ? '.88' : uiSettings.density === 'spacious' ? '1.12' : '1' }
  const showAd = (placement) => !forgePro && uiSettings.adPlacement === placement

  useEffect(() => {
    localStorage.setItem('videoforge-session', JSON.stringify({ version: 2, form, ideas, selectedId }))
  }, [form, ideas, selectedId])

  useEffect(() => {
    localStorage.setItem('videoforge-ui-settings', JSON.stringify(uiSettings))
  }, [uiSettings])

  useEffect(() => {
    fetch(`/api/entitlements?customerId=${encodeURIComponent(customerId)}`).then((response) => response.ok ? response.json() : { plans: [] }).then((data) => setEntitlementPlans((data.plans || []).map((plan) => plan.plan_key))).catch(() => {})
    fetch('/api/reviews').then((response) => response.ok ? response.json() : { reviews: [], average: 0, count: 0 }).then((data) => { setReviews(Array.isArray(data.reviews) ? data.reviews : []); setReviewStats({ average: Number(data.average) || 0, count: Number(data.count) || 0 }) }).catch(() => {})
    const checkout = new URLSearchParams(window.location.search).get('checkout')
    if (checkout === 'success') setNotice('Checkout returned successfully. Your entitlement will appear after Stripe confirms the payment.')
    if (checkout === 'cancelled') setNotice('Checkout cancelled. Your free studio remains available.')
  }, [customerId])

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const applyPreset = (preset) => {
    setForm((current) => ({ ...current, ...preset }))
    setNotice('Preset loaded. Generate ideas when you are ready.')
  }

  const updateUiSetting = (key, value) => setDraftUiSettings((current) => ({ ...current, [key]: value }))
  const saveUiSettings = () => {
    setUiSettings(draftUiSettings)
    setCustomizeOpen(false)
    setNotice(draftUiSettings.adPlacement === 'hidden' ? 'Workspace styling saved. Free-tier sponsor space is hidden.' : 'Workspace styling and sponsor placement saved in this browser.')
  }
  const resetUiSettings = () => {
    setDraftUiSettings(DEFAULT_UI_SETTINGS)
    setUiSettings(DEFAULT_UI_SETTINGS)
    setNotice('VideoForge visual defaults restored.')
  }

  const jumpToBrief = () => {
    setMobileOpen(false)
    document.querySelector('.brief-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const jumpToReviews = () => {
    setMobileOpen(false)
    document.querySelector('.reviews-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const resetStudio = () => {
    setForm(DEFAULT_FORM)
    setIdeas(FALLBACK_IDEAS)
    setSelectedId(FALLBACK_IDEAS[0].id)
    localStorage.removeItem('videoforge-session')
    setNotice('Starter brief restored and local session cleared.')
    jumpToBrief()
  }

  async function startCheckout(planKey) {
    if (checkoutBusy) return
    const checkoutWindow = window.open('about:blank', '_blank', 'noopener,noreferrer')
    setCheckoutBusy(true)
    setNotice('Opening secure Stripe checkout in a new tab…')
    try {
      const response = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ plan: planKey, customerId }) })
      const data = await response.json()
      if (!response.ok || !data.url) throw new Error(data.error || 'Checkout unavailable')
      if (checkoutWindow) checkoutWindow.location.href = data.url
      else window.location.href = data.url
    } catch (error) {
      checkoutWindow?.close()
      setNotice(error.message || 'Checkout is unavailable right now. Free studio access is still active.')
    } finally {
      setCheckoutBusy(false)
    }
  }

  async function submitReview(event) {
    event.preventDefault()
    setReviewSubmitting(true)
    setNotice('Saving your site review…')
    try {
      const response = await fetch('/api/reviews', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...reviewForm, customerId }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Review could not be saved')
      setReviews(Array.isArray(data.reviews) ? data.reviews : [])
      setReviewStats({ average: Number(data.average) || 0, count: Number(data.count) || 0 })
      setReviewForm({ displayName: '', rating: 5, review: '' })
      setNotice('Thanks — your review is now live.')
    } catch (error) {
      setNotice(error.message || 'Review could not be saved. Please try again.')
    } finally {
      setReviewSubmitting(false)
    }
  }

  async function generateIdeas() {
    setGenerating(true)
    setNotice('Reading the brief and finding the strongest creative angles…')
    try {
      const response = await fetch('/api/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      if (!response.ok) throw new Error('AI unavailable')
      const data = await response.json()
      if (!Array.isArray(data.ideas) || data.ideas.length < 3) throw new Error('Incomplete response')
      setIdeas(data.ideas)
      setSelectedId(data.ideas[0].id)
      setNotice(data.source === 'fallback' ? 'Studio mode is active — showing a local concept set.' : 'Three concepts forged. Pick the one with the clearest signal.')
    } catch {
      const nextIdeas = localIdeas(form)
      setIdeas(nextIdeas)
      setSelectedId(nextIdeas[0].id)
      setNotice('AI is taking a breather, so VideoForge built a local concept set instead. You can keep working.')
    } finally {
      setGenerating(false)
    }
  }

  async function copyBoard(idea) {
    const text = [`VIDEOFORGE / ${idea.title}`, 'GODOT 4 BUILD PLAN', '', `Hook: ${idea.hook}`, `Core loop: ${idea.angle}`, '', 'BUILD MAP', ...idea.scenes.map((scene) => `${scene.time}  ${scene.title} — ${scene.detail}`), '', 'GODOT KIT', ...idea.assets.flatMap((group) => [`${group.type}:`, ...group.items.map((item) => `- ${item}`)]), '', 'GODOT RESEARCH', ...idea.research.map((item) => `- ${item.title}: ${item.query}`)].join('\n')
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable')
      await navigator.clipboard.writeText(text)
      setNotice('Production board copied to your clipboard.')
    } catch {
      setNotice('Clipboard access is blocked here. Select the board text and copy it manually.')
    }
  }

  return <div className="app-shell" style={uiStyle}>
    <header className="mobile-header"><button className="icon-button" onClick={() => setMobileOpen(!mobileOpen)}><Icon name="menu" /></button><div className="brand"><span className="brand-mark">VF</span><span>VideoForge</span></div><span className="live-badge"><span className="signal-dot" /> LIVE</span></header>
    <aside className={`side-rail ${mobileOpen ? 'rail-open' : ''}`}>
      <div className="brand"><span className="brand-mark">VF</span><span className="brand-name">VideoForge</span></div>
      <div className="rail-rule" />
      <nav className="rail-nav"><button className="rail-item active" onClick={jumpToBrief}><Icon name="spark" size={18} /><span>Idea studio</span></button><button className="rail-item" onClick={() => { setNotice('Your current session is saved locally in this browser.'); jumpToBrief() }}><Icon name="layers" size={18} /><span>Sessions</span></button><button className="rail-item" onClick={() => { applyPreset({ topic: 'A small 3D Godot exploration game about discovering a floating ruin', audience: 'Players who like atmospheric exploration', format: '3D exploration prototype' }); jumpToBrief() }}><Icon name="bookmark" size={18} /><span>Templates</span></button><button className="rail-item" onClick={jumpToReviews}><Icon name="check" size={18} /><span>Reviews</span></button><button className={`rail-item ${customizeOpen ? 'active' : ''}`} onClick={() => { setDraftUiSettings(uiSettings); setCustomizeOpen(true); setMobileOpen(false) }}><Icon name="sliders" size={18} /><span>Customize</span></button></nav>
      <div className="rail-bottom"><div className="rail-status"><span className="signal-dot" /><span><strong>Studio mode</strong><small>AI + local fallback / Godot</small></span></div><span className="mono version">v0.1</span></div>
    </aside>
    <main className="main-content">
      <div className="topbar"><div><span className="eyebrow mono">IDEA STUDIO / 001</span><h1>Turn a loose thought into a <em>buildable</em> plan.</h1></div><div className="topbar-right"><span className="connection"><span className="signal-dot" /> Godot-aware AI connected</span><button className="button button-ghost refresh-button" onClick={() => { setDraftUiSettings(uiSettings); setCustomizeOpen(true) }}><Icon name="sliders" size={15} /> Customize</button><button className="button button-ghost refresh-button" onClick={resetStudio}><Icon name="refresh" size={15} /> Reset</button></div></div>
      {customizeOpen && <CustomizePanel settings={draftUiSettings} onChange={updateUiSetting} onSave={saveUiSettings} onReset={resetUiSettings} onClose={() => setCustomizeOpen(false)} />}
      <MonetizationPanel plans={entitlementPlans} onCheckout={startCheckout} checkoutBusy={checkoutBusy} adPlacement={uiSettings.adPlacement} />
      <section className="brief-panel"><div className="panel-heading"><div><span className="eyebrow mono">01 / CREATIVE BRIEF</span><h2>Set the signal</h2></div><div className="panel-tools"><span className="engine-lock"><span className="signal-dot" /> GODOT 4 ONLY</span><span className="panel-note">{form.topic.length}/120</span></div></div><div className="brief-grid"><Field label="Game premise"><textarea maxLength="120" value={form.topic} onChange={(event) => update('topic', event.target.value)} placeholder="What game do you want to build?" /></Field><Field label="Player audience"><input value={form.audience} onChange={(event) => update('audience', event.target.value)} placeholder="Who should care?" /></Field><Field label="Target platform"><select value={form.platform} onChange={(event) => update('platform', event.target.value)}><option>PC + Web</option><option>PC only</option><option>Android</option><option>Web export</option><option>Desktop + mobile</option></select></Field><Field label="Tone"><select value={form.tone} onChange={(event) => update('tone', event.target.value)}><option>Smart + practical</option><option>Warm + personal</option><option>Bold + contrarian</option><option>Playful + fast</option><option>Cinematic + reflective</option></select></Field><Field label="Game genre / scope"><select value={form.format} onChange={(event) => update('format', event.target.value)}><option>2D puzzle prototype</option><option>3D exploration prototype</option><option>3D action prototype</option><option>3D puzzle prototype</option><option>Top-down action prototype</option><option>Platformer vertical slice</option><option>Cozy management prototype</option><option>UI-heavy strategy prototype</option></select></Field><Field label="Prototype size"><select value={form.duration} onChange={(event) => update('duration', event.target.value)}><option>Weekend prototype</option><option>1–2 week build</option><option>1 month vertical slice</option><option>Small polished demo</option></select></Field></div><div className="preset-row"><span className="preset-label mono">QUICK START</span><button className="preset" onClick={() => applyPreset({ topic: 'A cozy 2D puzzle game about restoring a lighthouse', audience: 'Players who like cozy puzzle games', format: '2D puzzle prototype' })}>Cozy puzzle</button><button className="preset" onClick={() => applyPreset({ topic: 'A fast top-down game where every dash changes the arena', audience: 'Players who like short action runs', format: 'Top-down action prototype' })}>Action loop</button><button className="preset" onClick={() => applyPreset({ topic: 'A tiny robot garden that players program with three commands', audience: 'Players who enjoy creative problem solving', format: 'Cozy management prototype' })}>System toy</button></div><div className="brief-actions"><span className="helper-text"><span className="signal-dot" /> AI will return 3 distinct game directions, not three versions of the same idea.</span><button className="button button-primary" onClick={generateIdeas} disabled={generating}>{generating ? <><span className="spinner" /> Forging ideas…</> : <><Icon name="spark" size={16} /> Generate ideas <Icon name="arrow" size={16} /></>}</button></div></section>
      {showAd('brief') && <AdSlot placement="brief" />}
      <section className="ideas-section"><div className="section-header"><div><span className="eyebrow mono">02 / IDEA SHELF</span><h2>Pick the strongest game signal <span className="count-badge">{ideas.length}</span></h2></div><span className="section-caption">Compare by hook, core loop, and how realistic it is to build in Godot.</span></div><div className="idea-grid">{ideas.map((idea, index) => <IdeaCard key={idea.id} idea={idea} index={index} selected={idea.id === selectedId} onSelect={setSelectedId} />)}</div></section>
      {showAd('ideas') && <AdSlot placement="ideas" />}
      <div className="notice"><span className="notice-mark"><Icon name="spark" size={14} /></span><span>{notice}</span></div>
      <SiteReviews reviews={reviews} stats={reviewStats} form={reviewForm} onFormChange={(key, value) => setReviewForm((current) => ({ ...current, [key]: value }))} onSubmit={submitReview} submitting={reviewSubmitting} />
      <footer><span>VideoForge / a focused planning desk for independent Godot developers</span><span className="mono">GODOT RESEARCH LINKS / YOUTUBE API OPTIONAL</span></footer>
      {showAd('footer') && <AdSlot placement="footer" />}
    </main>
    <ProductionBoard idea={selectedIdea} form={form} onCopy={copyBoard} adSlot={showAd('board') && <AdSlot placement="board" />} />
  </div>
}

import { createRoot } from 'react-dom/client'

createRoot(document.getElementById('root')).render(<App />)
