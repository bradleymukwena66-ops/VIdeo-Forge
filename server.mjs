import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer as createViteServer } from 'vite'
import Stripe from 'stripe'
import { getPaymentProduct } from './payment-products.js'
import { databaseConfigured, getDatabase, listEntitlements, listSiteReviews, recordStripeEvent, saveCheckoutEntitlement, saveSiteReview, saveSubscriptionEntitlement } from './payment-db.js'

const root = resolve(fileURLToPath(new URL('.', import.meta.url)))
const port = Number(process.env.PORT || 3000)
const production = process.env.NODE_ENV === 'production' || process.env.SERVE_DIST === 'true'
const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null

const fallbackIdeas = [
  {
    title: 'Lighthouse Keeper',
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
    title: 'Pocket Weather Station',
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
    title: 'Garden of Small Machines',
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

const directVideos = [
  { title: 'How to make 3D Games in Godot', channel: 'Brackeys', url: 'https://www.youtube.com/watch?v=ke5KpqcoiIU', why: 'Greyboxing, physics, assets, scene workflows, collision, lighting, and cameras.', source: 'curated' },
  { title: 'How to Use SIGNALS Correctly in Godot 4', channel: 'DevWorm', url: 'https://www.youtube.com/watch?v=Q1w02E4H-as', why: 'Practical scene communication and custom signal patterns.', source: 'curated' },
  { title: 'Tilemap Tutorial — Create a 2D RPG in Godot 4', channel: 'Game Development Center', url: 'https://www.youtube.com/watch?v=-kfBkdv8Z2E', why: 'TileMapLayer, terrain sets, collisions, animation, and depth.', source: 'curated' }
]
const similarGames = [
  [
    { title: 'Outer Wilds', reason: 'Curiosity-led exploration and environmental clues.' },
    { title: 'The Witness', reason: 'A readable rule growing into a deep puzzle language.' },
    { title: 'Return of the Obra Dinn', reason: 'Investigation through small clues and deductions.' }
  ],
  [
    { title: 'Into the Breach', reason: 'Compact tactical choices and readable information.' },
    { title: 'Mini Metro', reason: 'Elegant resource routing with escalating clarity.' },
    { title: 'Papers, Please', reason: 'Information-driven decisions from simple tools.' }
  ],
  [
    { title: 'Factorio', reason: 'Automation chains and satisfying iteration.' },
    { title: 'Baba Is You', reason: 'Systems that let players recombine rules.' },
    { title: 'Opus Magnum', reason: 'Visual programming and shareable solutions.' }
  ]
]

async function fetchYoutubeVideos(input = {}) {
  const apiKey = process.env.YOUTUBE_API_KEY
  if (!apiKey) return null
  const query = `Godot 4 ${String(input.format || 'game development')} ${String(input.topic || '').slice(0, 90)} tutorial`.trim().slice(0, 180)
  const params = new URLSearchParams({ key: apiKey, part: 'snippet', q: query, type: 'video', maxResults: '3', order: 'relevance', relevanceLanguage: 'en', safeSearch: 'strict', videoDuration: 'medium' })
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 5000)
  try {
    const response = await fetch(`https://www.googleapis.com/youtube/v3/search?${params}`, { signal: controller.signal })
    const data = await response.json()
    if (!response.ok || data?.error) throw new Error(data?.error?.message || `YouTube request failed (${response.status})`)
    const videos = (Array.isArray(data.items) ? data.items : []).filter((item) => item?.id?.videoId && item?.snippet).slice(0, 3).map((item) => ({
      title: item.snippet.title,
      channel: item.snippet.channelTitle,
      url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
      why: `Live YouTube match for this Godot brief: ${item.snippet.description || 'Review the tutorial for implementation patterns.'}`,
      source: 'youtube-api'
    }))
    return videos.length ? videos : null
  } catch (error) {
    console.warn('[VideoForge] YouTube fallback:', error.message)
    return null
  } finally {
    clearTimeout(timeout)
  }
}

function fallbackFor(input = {}) {
  const topic = String(input.topic || 'your next creative project').trim().replace(/[.!?]+$/, '')
  const firstWords = topic.split(/\s+/).slice(0, 4).join(' ')
  const is3D = /3d/i.test(String(input.format || '')) || /\b3d\b/i.test(topic)
  return fallbackIdeas.map((idea, index) => ({
    ...idea,
    id: `fallback-${Date.now()}-${index}`,
    title: index === 0 ? `${firstWords}: Signal Repair` : index === 1 ? `${firstWords}: Forecast Loop` : `${firstWords}: Tiny Machines`,
    hook: index === 0 ? `What if ${topic.toLowerCase()} became a game mechanic players can feel in one minute?` : idea.hook,
    summary: index === 0 ? `A focused Godot prototype that turns ${topic.toLowerCase()} into a playable loop with a clear first win.` : idea.summary,
    angle: index === 1 ? `Make ${topic.toLowerCase()} the core loop, then keep the first playable version intentionally small.` : idea.angle,
    duration: input.duration || idea.duration,
    format: input.format || idea.format,
    videos: directVideos,
    similarGames: similarGames[index % similarGames.length],
    assets: idea.assets.map((group) => group.type === '2D art' && is3D ? { ...group, type: '3D art', items: ['Low-poly environment kit', 'Player character model', 'Three animation-ready props'] } : group.type === 'Godot features' && is3D ? { ...group, items: ['Camera3D + spring arm setup', 'CollisionShape3D physics', 'Resource-driven interaction data'] } : group),
    research: idea.research.map((item) => ({ ...item, query: `Godot 4 ${topic} ${item.query}` }))
  }))
}

function contentFromCompletion(data) {
  const content = data?.choices?.[0]?.message?.content
  if (typeof content !== 'string' || !content.trim()) throw new Error('No completion content')
  const clean = content.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim()
  const start = clean.indexOf('{')
  const end = clean.lastIndexOf('}')
  return JSON.parse(start >= 0 && end > start ? clean.slice(start, end + 1) : clean)
}

function sanitizeIdeas(value, input) {
  if (!value || !Array.isArray(value.ideas) || value.ideas.length < 3) throw new Error('Invalid idea list')
  return value.ideas.slice(0, 3).map((idea, index) => {
    const base = fallbackFor(input)[index]
    const assets = Array.isArray(idea.assets) ? idea.assets : base.assets
    const scenes = Array.isArray(idea.scenes) ? idea.scenes : base.scenes
    const research = Array.isArray(idea.research) ? idea.research : base.research
    const videos = Array.isArray(idea.videos) && idea.videos.length ? idea.videos : base.videos
    const games = Array.isArray(idea.similarGames) && idea.similarGames.length ? idea.similarGames : base.similarGames
    return {
      ...base,
      id: `ai-${Date.now()}-${index}`,
      title: String(idea.title || base.title).slice(0, 90),
      hook: String(idea.hook || base.hook).slice(0, 190),
      summary: String(idea.summary || base.summary).slice(0, 280),
      angle: String(idea.angle || base.angle).slice(0, 180),
      score: String(idea.score || base.score).slice(0, 30),
      why: String(idea.why || base.why).slice(0, 120),
      videos: videos.slice(0, 4).map((video, i) => ({ title: String(video.title || base.videos[i % base.videos.length].title).slice(0, 100), channel: String(video.channel || base.videos[i % base.videos.length].channel).slice(0, 80), url: String(video.url || base.videos[i % base.videos.length].url).slice(0, 240), why: String(video.why || base.videos[i % base.videos.length].why).slice(0, 180), source: video.source === 'youtube-api' ? 'youtube-api' : 'curated' })),
      similarGames: games.slice(0, 4).map((game, i) => ({ title: String(game.title || base.similarGames[i % base.similarGames.length].title).slice(0, 80), reason: String(game.reason || base.similarGames[i % base.similarGames.length].reason).slice(0, 180) })),
      scenes: scenes.slice(0, 6).map((scene, i) => ({ time: String(scene.time || base.scenes[i % base.scenes.length].time), title: String(scene.title || 'Beat'), detail: String(scene.detail || '').slice(0, 180) })),
      assets: assets.slice(0, 6).map((group, i) => ({ type: String(group.type || base.assets[i % base.assets.length].type), color: String(group.color || base.assets[i % base.assets.length].color), items: Array.isArray(group.items) ? group.items.slice(0, 5).map((item) => String(item).slice(0, 100)) : base.assets[i % base.assets.length].items })),
      research: research.slice(0, 4).map((item, i) => ({ title: String(item.title || base.research[i % base.research.length].title).slice(0, 90), query: String(item.query || base.research[i % base.research.length].query).slice(0, 180), purpose: String(item.purpose || base.research[i % base.research.length].purpose).slice(0, 180) }))
    }
  })
}

async function generateWithAI(input) {
  const apiUrl = process.env.BUILT_IN_FORGE_API_URL || process.env.MANUS_API_URL
  const apiKey = process.env.BUILT_IN_FORGE_API_KEY || process.env.MANUS_API_KEY
  if (!apiUrl || !apiKey) throw new Error('Managed AI credentials are not available')
  const prompt = `You are a sharp Godot 4 game designer and technical producer. Support both 2D and 3D prototypes. Create exactly 3 clearly different, buildable Godot game concepts from this brief. Return only valid JSON, with this shape: {"ideas":[{"title":"string","hook":"string","summary":"string","angle":"string","score":"short label","why":"string","scenes":[{"time":"00:00","title":"string","detail":"string"}],"assets":[{"type":"Godot scenes|2D art|3D art|Godot features|Audio|UI + polish","color":"green|blue|lilac|orange|pink","items":["string"]}],"research":[{"title":"string","query":"YouTube search query","purpose":"string"}],"videos":[{"title":"string","channel":"string","url":"https://www.youtube.com/watch?v=...","why":"string"}],"similarGames":[{"title":"string","reason":"string"}]}]}. Include 5 concise gameplay/implementation beats, 5 asset groups. For 3D briefs, use 3D art and Godot 3D features such as Camera3D, CharacterBody3D, CollisionShape3D, WorldEnvironment, Resources, and signals; for 2D briefs use matching 2D nodes and workflows, and 3 Godot-specific research items. Recommend Godot 4 nodes, scenes, scripts, Resources, signals, and practical prototype features. Research queries should point to Godot development videos, not generic video-production results. Any external assets must be licensed before reuse. Return no markdown fences and no trailing commas. Be specific and useful, not generic. Brief: ${JSON.stringify(input)}`
  const endpoint = `${apiUrl.replace(/\/$/, '')}/v1/chat/completions`
  const request = async (body) => {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 12000)
    try {
      const response = await fetch(endpoint, { method: 'POST', headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: controller.signal })
      const data = await response.json()
      if (!response.ok || data?.error) throw new Error(data?.error?.message || `AI request failed (${response.status})`)
      return data
    } finally {
      clearTimeout(timeout)
    }
  }
  const payload = { model: 'gemini-3.8-flash', max_tokens: 4096, messages: [{ role: 'system', content: 'Return concise, valid JSON only. Do not use markdown fences.' }, { role: 'user', content: prompt }] }
  return sanitizeIdeas(contentFromCompletion(await request(payload)), input)
}

async function addLiveVideos(ideas, input) {
  const liveVideos = await fetchYoutubeVideos(input)
  return liveVideos ? ideas.map((idea) => ({ ...idea, videos: liveVideos })) : ideas
}

function browserOrigin(req) {
  if (process.env.PUBLIC_APP_URL) return process.env.PUBLIC_APP_URL.replace(/\/$/, '')
  const host = String(req.headers['x-original-host'] || req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000').split(',')[0].trim()
  const forwardedProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim()
  const protocol = forwardedProto || (host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https')
  return `${protocol}://${host}`
}

function paymentSetupError() {
  if (!stripe) return new Error('Stripe is not configured for this environment')
  if (!databaseConfigured()) return new Error('Payment storage is not configured for this environment')
  return null
}

function normalizeReview(input = {}) {
  const customerKey = String(input.customerId || '').trim().slice(0, 191)
  const displayName = String(input.displayName || '').replace(/\s+/g, ' ').trim().slice(0, 80)
  const reviewText = String(input.review || '').replace(/\s+/g, ' ').trim().slice(0, 600)
  const rating = Number(input.rating)
  if (customerKey.length < 8) throw new Error('A browser review key is required')
  if (displayName.length < 2) throw new Error('Please enter a display name')
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new Error('Choose a rating from 1 to 5 stars')
  if (reviewText.length < 12) throw new Error('Please write at least 12 characters')
  return { customerKey, displayName, rating, reviewText }
}

async function createCheckoutSession(req, input = {}) {
  const setupError = paymentSetupError()
  if (setupError) throw setupError
  const product = getPaymentProduct(input.plan)
  if (!product) throw new Error('Unknown payment plan')
  const customerKey = String(input.customerId || '').trim().slice(0, 191)
  if (!customerKey) throw new Error('A browser customer ID is required')
  const metadata = { plan_key: product.key, customer_key: customerKey }
  const useTestCatalogPrice = String(process.env.STRIPE_SECRET_KEY || '').startsWith('sk_test_') && product.testPriceId
  const params = {
    mode: product.mode,
    line_items: [useTestCatalogPrice ? { price: product.testPriceId, quantity: 1 } : { price_data: { currency: product.currency, product_data: { name: product.name, description: product.description }, unit_amount: product.unitAmount, ...(product.cadence ? { recurring: { interval: product.cadence } } : {}) }, quantity: 1 }],
    allow_promotion_codes: true,
    client_reference_id: customerKey,
    metadata,
    success_url: `${browserOrigin(req)}/?checkout=success&plan=${encodeURIComponent(product.key)}`,
    cancel_url: `${browserOrigin(req)}/?checkout=cancelled&plan=${encodeURIComponent(product.key)}`
  }
  if (product.mode === 'subscription') params.subscription_data = { metadata }
  const session = await stripe.checkout.sessions.create(params)
  return { url: session.url, plan: product.key }
}

async function handleStripeWebhook(req) {
  if (!stripe || !process.env.STRIPE_WEBHOOK_SECRET) throw new Error('Stripe webhook is not configured')
  if (!databaseConfigured()) throw new Error('Payment storage is not configured')
  const rawBody = await readRawBody(req)
  const signature = req.headers['stripe-signature']
  const event = stripe.webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET)
  if (!(await recordStripeEvent(event))) return { received: true, duplicate: true }
  const object = event.data.object
  if (event.type === 'checkout.session.completed') {
    const planKey = object.metadata?.plan_key
    if (getPaymentProduct(planKey)) await saveCheckoutEntitlement(object, planKey)
  } else if (event.type.startsWith('customer.subscription.')) {
    const planKey = object.metadata?.plan_key
    if (getPaymentProduct(planKey)) await saveSubscriptionEntitlement(object, planKey)
  }
  return { received: true }
}

async function readBody(req) {
  let body = ''
  for await (const chunk of req) body += chunk
  return body ? JSON.parse(body) : {}
}

async function readRawBody(req) {
  const chunks = []
  for await (const chunk of req) chunks.push(Buffer.from(chunk))
  return Buffer.concat(chunks)
}

function json(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(JSON.stringify(data))
}

const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' }

async function serveStatic(req, res) {
  const pathname = new URL(req.url, 'http://localhost').pathname
  const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\//, '')
  const base = production ? join(root, 'dist') : root
  const safe = normalize(join(base, relative))
  if (!safe.startsWith(base)) return json(res, 403, { error: 'Forbidden' })
  try {
    const info = await stat(safe)
    if (info.isFile()) {
      let body = await readFile(safe)
      if (!production && relative === 'index.html') body = Buffer.from(body.toString().replace(/\s*<script type="module" src="\/\@vite\/client"><\/script>\s*/g, '\n'))
      res.writeHead(200, { 'Content-Type': mime[extname(safe)] || 'application/octet-stream' })
      res.end(body)
      return
    }
  } catch {}
  if (production) {
    const body = await readFile(join(base, 'index.html'))
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(body)
  } else {
    res.writeHead(404)
    res.end('Not found')
  }
}

const vite = production ? null : await createViteServer({ server: { middlewareMode: true, hmr: false }, appType: 'spa' })
const server = createServer(async (req, res) => {
  try {
    const pathname = new URL(req.url, 'http://localhost').pathname
    if (pathname === '/api/checkout' && req.method === 'POST') {
      try {
        return json(res, 200, await createCheckoutSession(req, await readBody(req)))
      } catch (error) {
        console.error('[VideoForge] Checkout error:', error.message)
        return json(res, /Unknown payment plan|customer ID/.test(error.message) ? 400 : 503, { error: error.message })
      }
    }
    if (pathname === '/api/entitlements' && req.method === 'GET') {
      const customerId = new URL(req.url, 'http://localhost').searchParams.get('customerId')
      return json(res, 200, { plans: await listEntitlements(customerId) })
    }
    if (pathname === '/api/reviews' && req.method === 'GET') {
      return json(res, 200, await listSiteReviews())
    }
    if (pathname === '/api/reviews' && req.method === 'POST') {
      try {
        return json(res, 201, await saveSiteReview(normalizeReview(await readBody(req))))
      } catch (error) {
        console.warn('[VideoForge] Review submission:', error.message)
        return json(res, /browser review key|display name|rating|characters/.test(error.message) ? 400 : 503, { error: error.message })
      }
    }
    if (pathname === '/api/stripe/webhook' && req.method === 'POST') {
      try {
        return json(res, 200, await handleStripeWebhook(req))
      } catch (error) {
        console.error('[VideoForge] Stripe webhook error:', error.message)
        return json(res, 400, { error: 'Webhook verification failed' })
      }
    }
    if (pathname === '/api/generate' && req.method === 'POST') {
      const input = await readBody(req)
      try {
        const ideas = await addLiveVideos(await generateWithAI(input), input)
        json(res, 200, { source: 'ai', ideas })
      } catch (error) {
        console.warn('[VideoForge] AI fallback:', error.message)
        json(res, 200, { source: 'fallback', ideas: await addLiveVideos(fallbackFor(input), input) })
      }
      return
    }
    if (pathname === '/api/health') return json(res, 200, { ok: true })
    if (!production && (pathname === '/' || pathname === '/index.html')) return serveStatic(req, res)
    if (!production) return vite.middlewares(req, res, () => serveStatic(req, res))
    await serveStatic(req, res)
  } catch (error) {
    console.error(error)
    if (!res.headersSent) json(res, 500, { error: 'Unexpected server error' })
  }
})

server.listen(port, '0.0.0.0', () => console.log(`VideoForge listening on http://0.0.0.0:${port}`))
