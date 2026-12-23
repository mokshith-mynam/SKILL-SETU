import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { createBrowserRouter, Link, Outlet, RouterProvider, ScrollRestoration, useLocation, useMatches, useNavigate, useOutletContext } from 'react-router'

const paths: Record<string, ReactNode> = {
  bridge: <><path d="M3 17h18M5 17V8m14 9V8M5 12c3 0 4-5 7-5s4 5 7 5M9 10v7m6-7v7"/></>,
  home: <><path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 21v-7h6v7"/></>,
  clipboard: <><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6m-6 4h6"/></>,
  sparkle: <><path d="M12 2c0 6-3 9-9 10 6 1 9 4 9 10 1-6 4-9 10-10-6-1-9-4-10-10ZM5 3v4M3 5h4m12 12v4m-2-2h4"/></>,
  help: <><circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 4m0 4h.01"/></>,
  pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-12 9h12m-8 3a2 2 0 0 0 4 0"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  chevron: <path d="m9 6 6 6-6 6"/>,
  drop: <path d="M12 2C9 7 5 10 5 15a7 7 0 1 0 14 0c0-5-4-8-7-13Zm-4 14a4 4 0 0 0 3 3"/>,
  bolt: <path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z"/>,
  hammer: <path d="m13 9-8 12-3-3L12 8m1 1 3 2 5-5-3-3-3 2-3-2-4 2 5 4Z"/>,
  snow: <path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-.8-1-4m10 14-1-4 4-.8m0-4-4-.8 1-4M4 14l4 .8-1 4"/>,
  appliance: <><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M5 8h14M8 5.5h.01m3 0h.01"/><circle cx="12" cy="14" r="3.2"/></>,
  paint: <><rect x="3" y="4" width="13" height="6" rx="1.5"/><path d="M16 7h4v5l-8 2v3"/><rect x="10" y="17" width="4" height="5" rx="1"/></>,
  camera: <><path d="M4 7h4l2-3h4l2 3h4a1 1 0 0 1 1 1v11H3V8a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="3"/></>,
  mic: <><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2m-7 9v3m-3 0h6"/></>,
  stop: <rect x="6" y="6" width="12" height="12" rx="2"/>,
  send: <path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13"/>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  shield: <><path d="m12 2 8 4v6c0 5-4 8-8 10-4-2-8-5-8-10V6z"/><path d="m8 12 3 3 5-6"/></>,
  case: <><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3M3 12c5 3 13 3 18 0m-9 1v3"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  check: <path d="m5 12 4 4L19 6"/>,
  menu: <path d="M4 6h16M4 12h16M4 18h16"/>,
  moon: <path d="M20.8 14.1A9 9 0 0 1 9.9 3.2 9 9 0 1 0 20.8 14.1Z"/>,
  sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/></>,
  external: <path d="M13 4h7v7m0-7-9 9m7 1v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>,
  leaf: <><path d="M20 4c-10 0-15 3-15 10a5 5 0 0 0 5 5c7 0 10-5 10-15ZM4 21l10-10"/></>,
  bug: <><rect x="7" y="7" width="10" height="13" rx="5"/><path d="M9 8 7 4m8 4 2-4m-5 8v8M7 11l-4-2m4 6H3m4 3-3 3m13-10 4-2m-4 6h4m-4 3 3 3"/></>,
  truck: <><path d="M3 17V6h11v11m0-8h4l3 4v4h-2M7 17h8M3 17h1"/><circle cx="6" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></>,
  lock: <><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/></>,
  brick: <><rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 12h18M9 5v7m6 0v7"/></>,
}

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">{paths[name]}</svg>
}

const trades = [
  { name: 'Plumbing', icon: 'drop', color: 'bg-[#e3f0ff] text-[#245f99] dark:bg-[#203e5a] dark:text-[#b4dcff]', words: /leak|pipe|tap|drain|toilet|plumb|sink/ },
  { name: 'Electrical', icon: 'bolt', color: 'bg-warn-fill text-warn', words: /wiring|switch|bulb|electric|socket|light|fan/ },
  { name: 'Carpentry', icon: 'hammer', color: 'bg-[#f7eee4] text-[#80512e] dark:bg-[#48362c] dark:text-[#ffd5b1]', words: /door|wood|cabinet|furniture|carpent/ },
  { name: 'AC repair', icon: 'snow', color: 'bg-[#dceff2] text-[#226773] dark:bg-[#20454b] dark:text-[#ace7ec]', words: /\bac\b|air condition|cooling/ },
  { name: 'Appliances', icon: 'appliance', color: 'bg-[#eee7fc] text-[#6145a0] dark:bg-[#403459] dark:text-[#e1ceff]', words: /washing|fridge|refrigerator|machine|appliance/ },
  { name: 'Painting', icon: 'paint', color: 'bg-[#fbece6] text-[#9a4a35] dark:bg-[#503436] dark:text-[#ffc5b7]', words: /paint|wall|coat/ },
  { name: 'Home cleaning', icon: 'sparkle', color: 'bg-[#dceff2] text-[#226773] dark:bg-[#20454b] dark:text-[#ace7ec]', words: /\bclean(?:ing|er)?\b|sweep|mop/ },
  { name: 'Pest control', icon: 'bug', color: 'bg-warn-fill text-warn', words: /termite|cockroach|rodent|bed[ -]?bug|pest/ },
  { name: 'Gardening', icon: 'leaf', color: 'bg-tint text-brand', words: /garden|lawn|hedge|prun(?:e|ing)/ },
  { name: 'Moving help', icon: 'truck', color: 'bg-[#e3f0ff] text-[#245f99] dark:bg-[#203e5a] dark:text-[#b4dcff]', words: /moving|relocat|packers|movers/ },
  { name: 'Locksmith', icon: 'lock', color: 'bg-[#eee7fc] text-[#6145a0] dark:bg-[#403459] dark:text-[#e1ceff]', words: /\block(?:s|ed|smith)?\b|lost (?:my )?keys?/ },
  { name: 'Masonry', icon: 'brick', color: 'bg-[#f7eee4] text-[#80512e] dark:bg-[#48362c] dark:text-[#ffd5b1]', words: /brick|masonry|cement|concrete|tiling/ },
]
const CUSTOM_SERVICE = 'Custom service'
const SERVICE_LIMIT = 60
type ServiceArea = { city: string; region?: string }
const cityOptions: ServiceArea[] = [
  { city: 'Kurnool', region: 'Andhra Pradesh' },
  { city: 'Nandyal', region: 'Andhra Pradesh' },
  { city: 'Hyderabad', region: 'Telangana' },
  { city: 'Bengaluru', region: 'Karnataka' },
]
const sampleArea = cityOptions[0]
const areaLabel = ({ city, region }: ServiceArea) => [city, region].filter(Boolean).join(', ')
const areaKey = (value: string) => value.trim().normalize('NFKC').toLowerCase()
function sameArea(first: ServiceArea, second: ServiceArea) {
  return areaKey(first.city) === areaKey(second.city) && (!first.region || !second.region || areaKey(first.region) === areaKey(second.region))
}
type Quote = { name: string; amount: number; note: string }
type Job = { id: number; title: string; trade: string; customService?: string; description: string; status: 'Open' | 'Scheduled' | 'Completed' | 'Cancelled'; sample?: boolean; created: number; quotes: Quote[]; accepted?: number; source: 'customer' | 'market'; photos?: File[]; area?: ServiceArea }
type Draft = { title: string; trade: string; customService: string; description: string }

const initialJobs: Job[] = [
  { id: 1, title: 'Leaking kitchen tap', trade: 'Plumbing', description: 'The kitchen tap keeps dripping even when it is fully closed.', status: 'Open', sample: true, created: Date.now(), source: 'customer', quotes: [{ name: 'Ravi K.', amount: 450, note: 'I can inspect the tap and replace a worn washer if needed.' }, { name: 'Suresh M.', amount: 550, note: 'Includes an inspection and basic fittings.' }] },
  { id: 2, title: 'Bathroom light replacement', trade: 'Electrical', description: 'The bathroom ceiling light needs to be replaced.', status: 'Completed', sample: true, created: Date.now() - 86400000 * 3, source: 'customer', quotes: [] },
  { id: 3, title: 'Wash basin drain blocked', trade: 'Plumbing', description: 'Water is draining slowly from the wash basin.', status: 'Open', sample: true, created: Date.now(), source: 'market', quotes: [] },
  { id: 4, title: 'Bedroom door needs adjustment', trade: 'Carpentry', description: 'The door scrapes the floor and is difficult to close.', status: 'Open', sample: true, created: Date.now() - 86400000, source: 'market', quotes: [] },
]
const blank: Draft = { title: '', trade: '', customService: '', description: '' }
const solid = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-action px-4 font-bold text-on-action transition hover:bg-action-hover focus-visible:outline-brand'
const outline = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-glass px-4 font-bold text-ink shadow-frost transition hover:bg-paper'
const inputStyle = 'w-full rounded-xl border border-line bg-field px-3 py-3 text-ink placeholder:text-muted'
const frosted = 'border-line bg-glass shadow-frost backdrop-blur-xl'
const panel = `rounded-[20px] border ${frosted}`
type Theme = 'light' | 'dark'
const THEME_KEY = 'skill-setu-theme'
const systemTheme = () => window.matchMedia('(prefers-color-scheme: dark)')

function readTheme(): Theme | null {
  try {
    const mode = window.localStorage.getItem(THEME_KEY)
    return mode === 'light' || mode === 'dark' ? mode : null
  } catch {
    return null
  }
}

function ThemeToggle() {
  const [preference, setPreference] = useState(readTheme)
  const [systemDark, setSystemDark] = useState(() => systemTheme().matches)
  const dark = (preference ?? (systemDark ? 'dark' : 'light')) === 'dark'

  useEffect(() => {
    const query = systemTheme()
    const update = (event: MediaQueryListEvent) => setSystemDark(event.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  useLayoutEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light' }, [dark])

  function toggle() {
    const next = dark ? 'light' : 'dark'
    setPreference(next)
    try { window.localStorage.setItem(THEME_KEY, next) } catch { /* preference still works until reload */ }
  }

  return <button type="button" aria-label="Dark mode" aria-pressed={dark} onClick={toggle} className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-line bg-glass px-2.5 text-sm font-bold text-ink transition hover:bg-paper sm:px-3">
    <Icon name={dark ? 'sun' : 'moon'} size={18}/><span aria-hidden="true" className="hidden sm:inline">Dark mode</span>
  </button>
}

function HeroArt() {
  return <svg aria-hidden="true" viewBox="0 0 470 244" className="h-full w-full" fill="none">
    <defs>
      <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#a7d0a9" opacity=".28"/></pattern>
      <linearGradient id="disc" x1="230" y1="0" x2="385" y2="220" gradientUnits="userSpaceOnUse"><stop stopColor="#7eac83" stopOpacity=".38"/><stop offset="1" stopColor="#528b68" stopOpacity=".1"/></linearGradient>
    </defs>
    <path d="M15 0h455v244H15z" fill="url(#dots)"/>
    <circle cx="282" cy="129" r="102" fill="url(#disc)" stroke="#92bb94" strokeOpacity=".24"/>
    <circle cx="282" cy="129" r="125" stroke="#9bba93" strokeOpacity=".2"/>
    <circle cx="282" cy="129" r="148" stroke="#9bba93" strokeOpacity=".15"/>
    <path d="M41 222c49-18 97-26 141-14s80 9 128-4 92-10 151 7M68 236c57-17 97-15 138-8s84 2 124-7 83-5 129 5" stroke="#9dc49c" strokeOpacity=".38"/>
    <path d="M102 178c38-1 64-31 79-73 24 49 56 68 101 68s79-19 103-68c15 42 41 72 75 73" stroke="#e5eecb" strokeWidth="2.5"/>
    <path d="M131 169v18m23-39v39m55-42v42m24-22v22m25-15v15m48-15v15m25-22v22m24-42v42m57-39v39m23-19v19" stroke="#b3d1a1" strokeWidth="1.5"/>
    <path d="M175 187V91l6-8 6 8v96m192 0V91l6-8 6 8v96" fill="#dbe9bb" stroke="#e7f0ce" strokeWidth="2"/>
    <path d="M105 188h350" stroke="#ebf1d2" strokeWidth="4" strokeLinecap="round"/>
    <path d="M157 198h254" stroke="#9fc293" strokeWidth="2" strokeLinecap="round"/>
    <g transform="translate(103 57) rotate(-11 25 25)"><rect width="50" height="50" rx="13" fill="#d7e9c1"/><path d="M26 11c-4 7-10 12-10 18a10 10 0 1 0 20 0c0-6-6-11-10-18Zm-5 18c0 3 2 5 4 6" stroke="#265b41" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></g>
    <g transform="translate(321 42) rotate(12 23 23)"><rect width="48" height="48" rx="13" fill="#f5e4ac"/><path d="m25 11-9 14h8l-1 12 11-16h-10l1-10Z" stroke="#574620" strokeWidth="2" strokeLinejoin="round"/></g>
    <g transform="translate(226 92) rotate(-8 23 23)"><rect width="45" height="45" rx="12" fill="#b7d8a7"/><path d="M22 10c-1 8-5 12-12 13 7 1 11 5 12 12 1-7 5-11 12-12-7-1-11-5-12-13Z" stroke="#24563c" strokeWidth="2" strokeLinejoin="round"/></g>
    <path d="M202 46v14m-7-7h14m203 65v12m-6-6h12m-110-12v9m-4-4h8M88 140v10m-5-5h10" stroke="#d8e8b9" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="271" cy="49" r="2" fill="#d8e8b9"/><circle cx="140" cy="122" r="2" fill="#d8e8b9"/><circle cx="433" cy="66" r="2.5" fill="#d8e8b9"/>
  </svg>
}

const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const DESCRIPTION_LIMIT = 500

function PhotoPreview({ file, remove }: { file: File; remove?: () => void }) {
  const [src, setSrc] = useState('')
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const url = URL.createObjectURL(file)
    setSrc(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  return <li className="flex min-w-0 items-center gap-2 rounded-xl border border-line bg-paper p-1.5">
    {src && !failed ? <img src={src} alt="" onError={() => setFailed(true)} className="size-11 shrink-0 rounded-lg object-cover"/> : <span aria-label="No image preview" className="grid size-11 shrink-0 place-items-center rounded-lg bg-tint text-brand"><Icon name="camera" size={18}/></span>}
    <span title={file.name} className="min-w-0 flex-1 truncate px-1 text-sm text-ink">{file.name}</span>
    {remove && <button type="button" aria-label={`Remove ${file.name}`} onClick={remove} className="grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-glass"><Icon name="close" size={16}/></button>}
  </li>
}

function PhotoList({ files, onChange }: { files: File[]; onChange?: (files: File[]) => void }) {
  return <ul aria-label="Attached photos" className="grid gap-2 sm:grid-cols-2">
    {files.map((file, index) => <PhotoPreview key={`${file.name}-${file.size}-${file.lastModified}`} file={file} remove={onChange ? () => onChange(files.filter((_, i) => i !== index)) : undefined}/>)}
  </ul>
}

function PhotoButton({ files, onChange }: { files: File[]; onChange: (files: File[]) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')
  return <div className="min-w-0">
    <input ref={input} type="file" multiple accept={PHOTO_TYPES.join(',')} hidden onChange={event => {
      const picked = Array.from(event.currentTarget.files ?? [])
      event.currentTarget.value = ''
      if (!picked.length) return
      const next = [...files]
      for (const file of picked) {
        if (!next.some(item => item.name === file.name && item.size === file.size && item.lastModified === file.lastModified)) next.push(file)
      }
      if (next.length > 3 || picked.some(file => !PHOTO_TYPES.includes(file.type) || file.size > 8 * 1024 * 1024)) {
        setError('Choose up to 3 JPG, PNG, or WebP photos, no larger than 8 MB each.')
        return
      }
      onChange(next)
      setError('')
    }}/>
    <button type="button" className={`${outline} px-3 text-sm`} onClick={() => { setError(''); input.current?.click() }}><Icon name="camera" size={18}/> Add photo</button>
    {error && <p role="alert" className="mt-2 max-w-60 text-sm text-danger">{error}</p>}
  </div>
}

type SpeechResult = { isFinal: boolean; 0: { transcript: string } }
type SpeechSession = {
  lang: string
  onstart: (() => void) | null
  onresult: ((event: { resultIndex: number; results: ArrayLike<SpeechResult> }) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}
type SpeechWindow = Window & { SpeechRecognition?: new () => SpeechSession; webkitSpeechRecognition?: new () => SpeechSession }

function RequestIntake({ text, setText, files, setFiles, continueRequest }: {
  text: string
  setText: React.Dispatch<React.SetStateAction<string>>
  files: File[]
  setFiles: (files: File[]) => void
  continueRequest: () => void
}) {
  const statusId = useId()
  const input = useRef<HTMLTextAreaElement>(null)
  const recognition = useRef<SpeechSession | null>(null)
  const [phase, setPhase] = useState<'idle' | 'starting' | 'listening' | 'stopping'>('idle')
  const [status, setStatus] = useState('')
  useEffect(() => () => {
    const session = recognition.current
    if (session) {
      session.onstart = session.onresult = session.onerror = session.onend = null
      session.abort()
      recognition.current = null
    }
  }, [])

  function dictate() {
    if (recognition.current) {
      recognition.current.stop()
      setPhase('stopping')
      setStatus('Finishing dictation…')
      return
    }
    if (text.length >= DESCRIPTION_LIMIT) {
      setStatus('The description is full. Shorten it before adding more.')
      input.current?.focus()
      return
    }
    const browser = window as SpeechWindow
    const Recognition = browser.SpeechRecognition ?? browser.webkitSpeechRecognition
    if (!Recognition) {
      setStatus('Voice input isn’t supported in this browser. You can still type or add a photo.')
      input.current?.focus()
      return
    }
    const session = new Recognition()
    session.lang = 'en-IN'
    let finished = false
    session.onstart = () => { setPhase('listening'); setStatus('Listening… describe the issue in English.') }
    session.onresult = event => {
      const transcript = Array.from(event.results).slice(event.resultIndex).filter(result => result.isFinal).map(result => result[0].transcript.trim()).filter(Boolean).join(' ')
      if (transcript) {
        setText(previous => [previous.trim(), transcript].filter(Boolean).join(' ').slice(0, DESCRIPTION_LIMIT))
        setStatus('Voice added. You can edit the text before continuing.')
        finished = true
      }
    }
    session.onerror = ({ error }) => {
      finished = true
      setStatus(error === 'not-allowed' || error === 'service-not-allowed'
        ? 'Microphone access is blocked. Allow it in your browser or type instead.'
        : 'No voice text was captured. Try again, type, or add a photo.')
    }
    session.onend = () => {
      recognition.current = null
      setPhase('idle')
      if (!finished) setStatus('No voice text was captured. Try again or type instead.')
    }
    try {
      recognition.current = session
      setPhase('starting')
      setStatus('Starting microphone…')
      session.start()
    } catch {
      recognition.current = null
      setPhase('idle')
      setStatus('The microphone couldn’t start. You can still type or add a photo.')
    }
  }

  return <form className="space-y-3 rounded-[19px] border border-edge bg-field p-3 text-ink shadow-frost sm:p-4" onSubmit={event => {
    event.preventDefault()
    if (phase === 'idle' && (text.trim() || files.length)) continueRequest()
  }}>
    <label htmlFor="home-description" className="sr-only">Describe your problem</label>
    <textarea id="home-description" ref={input} value={text} maxLength={DESCRIPTION_LIMIT} rows={3} placeholder="e.g. The kitchen tap keeps leaking, even when it’s turned off." onChange={event => setText(event.target.value)} className="block min-h-21 w-full resize-y rounded-xl border border-line bg-paper px-3 py-3 text-sm leading-6 text-ink placeholder:text-muted sm:text-base"/>
    {files.length > 0 && <PhotoList files={files} onChange={setFiles}/>}
    <div className="flex flex-wrap items-start gap-2">
      <button type="button" onClick={dictate} disabled={phase === 'starting' || phase === 'stopping'} aria-describedby={statusId} className={`${outline} px-3 text-sm ${phase === 'listening' ? 'border-brand bg-tint' : ''}`}><Icon name={phase === 'idle' ? 'mic' : 'stop'} size={18}/> {phase === 'idle' ? 'Use voice' : phase === 'listening' ? 'Stop voice' : phase === 'starting' ? 'Starting…' : 'Finishing…'}</button>
      <PhotoButton files={files} onChange={setFiles}/>
      <button type="submit" disabled={phase !== 'idle' || (!text.trim() && files.length === 0)} className={`${solid} w-full text-sm disabled:border disabled:border-line disabled:bg-paper disabled:text-muted sm:ml-auto sm:w-auto`}>Continue <Icon name="arrow" size={17}/></button>
    </div>
    <p id={statusId} role="status" className="text-sm leading-5 text-muted">{status || 'Voice uses your browser. Photos stay in this demo session.'}</p>
  </form>
}

function serviceLabel(item: { trade: string; customService?: string }, worker = false) {
  return (!worker && item.trade === CUSTOM_SERVICE && item.customService?.trim()) || item.trade
}

function CustomServicePicker({ value, onChange, area }: { value: string; onChange: (name: string) => void; area: ServiceArea | null }) {
  const hint = useId()
  const input = useRef<HTMLInputElement>(null)
  const request = useRef<AbortController | null>(null)
  const [ideas, setIdeas] = useState<string[]>([])
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(false)
  const term = value.trim()
  const maps = area ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${term} in ${areaLabel(area)}`)}` : ''

  useEffect(() => () => {
    const active = request.current
    request.current = null
    active?.abort()
  }, [])

  function change(name: string) {
    request.current?.abort()
    request.current = null
    setLoading(false)
    setIdeas([])
    setStatus('')
    onChange(name)
  }

  async function search() {
    if (term.length < 2) return
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    const timer = window.setTimeout(() => controller.abort(), 8000)
    setIdeas([])
    setLoading(true)
    setStatus('Looking up related service terms…')
    const params = new URLSearchParams({ action: 'opensearch', format: 'json', origin: '*', namespace: '0', limit: '6', search: term })
    try {
      const response = await fetch(`https://en.wikipedia.org/w/api.php?${params}`, { signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer' })
      if (!response.ok) throw new Error('Service lookup unavailable')
      const data: unknown = await response.json()
      if (!Array.isArray(data) || !Array.isArray(data[1])) throw new Error('Unexpected service lookup response')
      const matches = [...new Set<string>(data[1].filter((item: unknown): item is string => typeof item === 'string' && item.length <= SERVICE_LIMIT && !item.endsWith('(disambiguation)')))]
      if (request.current !== controller) return
      setIdeas(matches)
      setStatus(matches.length ? 'Related terms from Wikipedia. Select one to use it.' : 'No related terms found. You can keep your wording or look for providers on Maps.')
    } catch {
      if (request.current === controller) setStatus('Online suggestions are unavailable. You can keep your wording or look for providers on Maps.')
    } finally {
      window.clearTimeout(timer)
      if (request.current === controller) {
        request.current = null
        setLoading(false)
      }
    }
  }

  return <div className="space-y-2.5 rounded-xl border border-line bg-paper p-3">
    <label className="block space-y-1.5 text-sm font-bold">Custom service name<input ref={input} required maxLength={SERVICE_LIMIT} className={inputStyle} aria-describedby={hint} placeholder="e.g. Bicycle repair" value={value} onChange={event => change(event.target.value)}/></label>
    <p id={hint} className="text-sm leading-5 text-muted">Use a service name only. Google Maps searches use the service name and selected city, not your notes or photos.</p>
    <div className="flex flex-wrap gap-2">
      <button type="button" className={`${outline} text-sm disabled:bg-paper disabled:text-muted`} disabled={term.length < 2 || loading} onClick={search}><Icon name="search" size={17}/> {loading ? 'Searching…' : 'Find online suggestions'}</button>
      {term.length >= 2 && area && <a className={`${outline} text-sm`} href={maps} target="_blank" rel="noopener noreferrer" aria-label={`Find providers in ${area.city} (opens Google Maps in a new tab)`}><Icon name="pin" size={17}/> Find providers <Icon name="external" size={15}/></a>}
    </div>
    {term.length >= 2 && !area && <p className="text-sm text-muted">Choose a service city to find providers on Maps.</p>}
    <p role="status" className="text-sm text-muted empty:m-0">{status}</p>
    {ideas.length > 0 && <ul aria-label="Online service suggestions" className="flex flex-wrap gap-2">{ideas.map(idea => <li key={idea} className="min-w-0 max-w-full"><button type="button" className={`${outline} max-w-full [overflow-wrap:anywhere] text-left text-sm`} onClick={() => { change(idea); input.current?.focus() }}>{idea}</button></li>)}</ul>}
  </div>
}

function Modal({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const el = ref.current; el?.showModal(); return () => el?.close() }, [])
  return <dialog ref={ref} aria-label={title} onCancel={event => { event.preventDefault(); close() }} className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-[22px] border border-line bg-field/95 p-5 text-ink shadow-frost backdrop-blur-2xl backdrop:bg-[#101e23]/55 backdrop:backdrop-blur-sm sm:p-6">
    <div className="mb-5 flex items-center justify-between gap-2"><h2 className="font-display text-xl font-extrabold">{title}</h2><button type="button" aria-label="Close dialog" className="grid size-11 shrink-0 place-items-center rounded-xl hover:bg-paper" onClick={close}><Icon name="close"/></button></div>
    {children}
  </dialog>
}

type GeolocationPolicy = { allowsFeature: (feature: string) => boolean }
const locationPromptParam = 'choose-location'

function canRequestGeolocation() {
  const doc = document as Document & { permissionsPolicy?: GeolocationPolicy; featurePolicy?: GeolocationPolicy }
  return (doc.permissionsPolicy ?? doc.featurePolicy)?.allowsFeature('geolocation') !== false
}

function LocationPicker({ current, onSelect, close }: { current: ServiceArea | null; onSelect: (area: ServiceArea) => void; close: () => void }) {
  const [query, setQuery] = useState(current ? areaLabel(current) : '')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [permissionBlocked, setPermissionBlocked] = useState(false)
  const lookup = useRef<AbortController | null>(null)
  const manualInput = useRef<HTMLInputElement>(null)
  const manualHint = useId()
  const parts = query.split(',').map(part => part.trim())
  const [city = '', region = ''] = parts
  const valid = parts.length <= 2 && /\p{L}/u.test(city) && /^[\p{L}\p{M}\p{Zs}.'’()-]+$/u.test(city) && (!region || /^[\p{L}\p{M}\p{Zs}.'’()-]+$/u.test(region))
  const canOpenDirectly = window.self !== window.top
  const directUrl = new URL(window.location.href)
  directUrl.searchParams.set(locationPromptParam, '1')

  useEffect(() => () => lookup.current?.abort(), [])

  function setManual(value: string) {
    lookup.current?.abort()
    lookup.current = null
    setBusy(false)
    setStatus('')
    setPermissionBlocked(false)
    setQuery(value)
  }

  function locate() {
    if (lookup.current) return
    setPermissionBlocked(false)
    if (!canRequestGeolocation()) {
      setPermissionBlocked(true)
      setStatus(canOpenDirectly ? 'This preview can’t show the browser’s location prompt.' : 'This page is not allowed to ask for location access. Enter your city below.')
      return
    }
    if (!navigator.geolocation || !window.isSecureContext) {
      setPermissionBlocked(canOpenDirectly)
      setStatus('Device location isn’t available on this page. Enter your city or town instead.')
      return
    }
    const controller = new AbortController()
    lookup.current = controller
    setBusy(true)
    setStatus('Look for the location permission popup near the address bar and choose Allow.')
    const finish = (message: string, focusCity = false) => {
      if (lookup.current !== controller || controller.signal.aborted) return
      lookup.current = null
      setBusy(false)
      setStatus(message)
      if (focusCity) manualInput.current?.focus()
    }
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      if (controller.signal.aborted) return
      setStatus('Finding the city near your device…')
      const timeout = window.setTimeout(() => {
        finish('City lookup timed out. Enter your city or town instead.')
        controller.abort()
      }, 8000)
      try {
        const params = new URLSearchParams({ latitude: coords.latitude.toFixed(2), longitude: coords.longitude.toFixed(2), localityLanguage: 'en' })
        const response = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?${params}`, { signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer' })
        if (!response.ok) throw new Error('City lookup failed')
        const result = await response.json() as { city?: unknown; locality?: unknown; principalSubdivision?: unknown }
        if (controller.signal.aborted) return
        const foundCity = [result.city, result.locality].find((name): name is string => typeof name === 'string' && Boolean(name.trim()))
        if (!foundCity) throw new Error('City not found')
        const foundRegion = typeof result.principalSubdivision === 'string' ? result.principalSubdivision.trim() : ''
        setQuery(areaLabel({ city: foundCity.trim(), region: foundRegion }))
        finish('City detected. Check or edit it, then select Use this city.', true)
      } catch {
        finish('We couldn’t identify your city. Enter your city or town instead.')
      } finally {
        window.clearTimeout(timeout)
      }
    }, error => {
      if (lookup.current !== controller || controller.signal.aborted) return
      if (error.code === 1) {
        setPermissionBlocked(true)
        finish('Location permission was denied or blocked. To try again, open the site settings beside the address bar, allow Location, then press Use my location again.')
      } else {
        finish('We couldn’t get your location. Check that device location is on, or enter your city below.')
      }
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 })
  }

  return <Modal title="Choose your location" close={close}>
    <p className="mb-4 text-sm leading-6 text-muted">Choose a city or town for local jobs and provider searches. You can use your device location or enter it yourself.</p>
    <button type="button" className={`${outline} w-full text-sm disabled:bg-paper disabled:text-muted`} disabled={busy} onClick={locate}><Icon name="pin" size={18}/> {busy ? 'Finding your location…' : 'Use my location'}</button>
    <p className="mt-2 text-sm leading-5 text-muted">If you allow access, an approximate position is sent to BigDataCloud to identify the city. Skill Setu keeps only the city and region for this session.</p>
    <p role="status" className="mt-2 text-sm leading-5 font-semibold text-brand">{status}</p>
    {permissionBlocked && canOpenDirectly && <div className="mt-2 rounded-xl border border-line bg-paper p-3">
      <p className="mb-2 text-sm leading-5 text-muted">Open Skill Setu in its own tab, then press <strong>Use my location</strong> there. You can also choose a city here without granting access.</p>
      <a href={directUrl.href} target="_blank" rel="noopener noreferrer" className={`${outline} text-sm`}>Open Skill Setu in a new tab <Icon name="external" size={16}/></a>
    </div>}
    <form className="mt-4 space-y-3 border-t border-line pt-4" onSubmit={event => {
      event.preventDefault()
      if (!valid) return
      const known = cityOptions.find(option => areaKey(option.city) === areaKey(city))
      onSelect({ city: known?.city ?? city, region: region || known?.region || undefined })
    }}>
      <label className="block space-y-1.5 text-sm font-bold">City or town<input ref={manualInput} required maxLength={110} aria-describedby={manualHint} className={inputStyle} placeholder="e.g. Kurnool, Andhra Pradesh" value={query} onChange={event => setManual(event.target.value)}/></label>
      <p id={manualHint} className="text-sm text-muted">Enter a city, with an optional state or region after a comma. Don’t enter a street address.</p>
      <div className="flex flex-wrap gap-2" aria-label="Suggested cities">{cityOptions.map(option => <button key={option.city} type="button" className={`${outline} text-sm`} onClick={() => setManual(areaLabel(option))}>{option.city}</button>)}</div>
      <button type="submit" disabled={!valid} className={`${solid} w-full text-sm disabled:bg-paper disabled:text-muted`}>Use this city <Icon name="check" size={17}/></button>
    </form>
  </Modal>
}

function dateLabel(created: number) {
  const value = new Date(created)
  return value.toDateString() === new Date().toDateString() ? 'Today' : new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' }).format(value)
}

function jobTitle(job: Job, worker: boolean) {
  return worker && !job.sample ? `${serviceLabel(job, true)} request` : job.title
}

function JobRow({ job, open, worker = false }: { job: Job; open: () => void; worker?: boolean }) {
  const trade = trades.find(item => item.name === job.trade)
  return <button type="button" onClick={open} className="flex min-h-[79px] w-full items-center gap-3 border-b border-line px-4 py-3 text-left last:border-b-0 hover:bg-paper sm:gap-4 sm:px-5">
    <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${trade?.color ?? 'bg-paper text-brand'}`}><Icon name={trade?.icon ?? 'clipboard'}/></span>
    <span className="min-w-0 flex-1"><span className="block break-words font-bold">{jobTitle(job, worker)}</span><span className="block break-words text-sm text-muted">{worker ? 'Private service area' : `${serviceLabel(job)} · ${dateLabel(job.created)}`}{job.sample && ' · Sample'}</span></span>
    <span className={`max-w-[7rem] rounded-full px-2.5 py-1 text-center text-xs font-bold ${job.status === 'Cancelled' ? 'bg-paper text-muted' : job.status === 'Open' ? 'bg-warn-fill text-warn' : 'bg-tint text-brand'}`}>{worker && job.quotes.some(q => q.name === 'You (worker demo)') ? 'Quote sent' : job.status === 'Open' && !worker ? (job.quotes.length ? `${job.quotes.length} quotes` : 'Awaiting quotes') : job.status}</span>
    <span className="hidden text-muted sm:block"><Icon name="chevron" size={16}/></span>
  </button>
}

type Role = 'customer' | 'worker'
type WorkspacePage = 'home' | 'jobs' | 'quotes' | 'assistant' | 'help'
type WorkspaceRoute = { id: WorkspacePage; segment: string; label: string; icon: string }
const helpRoute: WorkspaceRoute = { id: 'help', segment: 'help', label: 'Help & support', icon: 'help' }
const workspaceRoutes: Record<Role, WorkspaceRoute[]> = {
  customer: [
    { id: 'home', segment: '', label: 'Overview', icon: 'home' },
    { id: 'jobs', segment: 'requests', label: 'My requests', icon: 'clipboard' },
    { id: 'assistant', segment: 'assistant', label: 'Setu Assistant', icon: 'sparkle' },
    helpRoute,
  ],
  worker: [
    { id: 'home', segment: '', label: 'Overview', icon: 'home' },
    { id: 'jobs', segment: 'jobs', label: 'Find jobs', icon: 'case' },
    { id: 'quotes', segment: 'quotes', label: 'My quotes', icon: 'clipboard' },
    { id: 'assistant', segment: 'assistant', label: 'Setu Assistant', icon: 'sparkle' },
    helpRoute,
  ],
}

function workspacePath(role: Role, route: WorkspaceRoute) {
  return route.segment ? `/${role}/${route.segment}` : `/${role}`
}

const roleChoices = [
  { id: 'customer', name: 'Customer', title: 'Find local help', description: 'Describe what needs fixing, compare quotes, and manage your service requests.', icon: 'home', accent: 'bg-tint text-brand' },
  { id: 'worker', name: 'Worker', title: 'Find local work', description: 'Browse nearby jobs, send quotes, and let customers know when you’re available.', icon: 'case', accent: 'bg-[#eee7fc] text-[#6145a0] dark:bg-[#403459] dark:text-[#e1ceff]' },
] as const

function RoleSelection() {
  return <div className="flex min-h-dvh flex-col">
    <header className={`${frosted} border-b`}>
      <div className="mx-auto flex min-h-[72px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-8">
        <div className="flex items-center gap-2.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-action text-on-action"><Icon name="bridge" size={25}/></span>
          <span className="font-display text-[22px] font-extrabold tracking-[-.06em]">Skill<span className="text-brand"> Setu</span></span>
        </div>
        <ThemeToggle/>
      </div>
    </header>
    <main tabIndex={-1} aria-labelledby="role-selection-title" className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-7 sm:px-8 sm:py-12">
      <div className={`${panel} overflow-hidden`}>
        <div className="relative isolate overflow-hidden border-b border-edge bg-linear-to-br from-[#174235] via-[#205849] to-[#425b79] px-5 py-7 text-white sm:px-9 sm:py-10 dark:from-[#142f34] dark:via-[#18493f] dark:to-[#333862]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_0%,#b0f4d844,transparent_57%)]"/>
          <div className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-[48%] md:block"><HeroArt/></div>
          <div className="md:max-w-[58%]">
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-3 py-1.5 text-xs font-bold tracking-[.12em] text-[#e4f2d8] uppercase"><Icon name="pin" size={15}/> Local services</p>
            <h1 id="role-selection-title" className="font-display text-[34px] leading-[1.12] font-extrabold tracking-[-.045em] sm:text-5xl">How would you like to continue?</h1>
            <p className="mt-3 max-w-sm text-sm leading-6 text-[#e2efe3] sm:text-base">Choose your role to get started with Skill Setu.</p>
          </div>
        </div>
        <div className="grid gap-3 p-4 sm:grid-cols-2 sm:gap-4 sm:p-6">
          {roleChoices.map(choice => <section key={choice.id} className="flex min-w-0 flex-col items-start rounded-2xl border border-line bg-glass p-4 shadow-frost sm:p-5">
            <div className="mb-3 flex items-center gap-2.5"><span className={`grid size-11 shrink-0 place-items-center rounded-xl ${choice.accent}`}><Icon name={choice.icon} size={22}/></span><p className="text-sm font-bold text-muted">{choice.name}</p></div>
            <h2 className="font-display text-xl font-extrabold tracking-tight sm:text-2xl">{choice.title}</h2>
            <p className="mt-1.5 mb-4 text-sm leading-6 text-muted">{choice.description}</p>
            <Link to={`/${choice.id}`} className={`${choice.id === 'customer' ? solid : outline} mt-auto w-full justify-between text-sm sm:w-auto`}>Continue as {choice.name.toLowerCase()} <Icon name="arrow" size={17}/></Link>
          </section>)}
        </div>
      </div>
      <p className="mt-4 text-center text-sm text-muted">Demo access · No account needed</p>
    </main>
  </div>
}

type DemoSession = {
  area: ServiceArea | null
  setArea: (area: ServiceArea) => void
  jobs: Job[]
  setJobs: React.Dispatch<React.SetStateAction<Job[]>>
  availability: boolean
  setAvailability: React.Dispatch<React.SetStateAction<boolean>>
  documents: boolean
  setDocuments: React.Dispatch<React.SetStateAction<boolean>>
}

function DemoLayout() {
  const [area, setArea] = useState<ServiceArea | null>(null)
  const [jobs, setJobs] = useState(initialJobs)
  const [availability, setAvailability] = useState(true)
  const [documents, setDocuments] = useState(false)
  const { pathname } = useLocation()
  const previousPath = useRef(pathname)
  const match = useMatches().at(-1)?.handle as { title: string } | undefined

  useLayoutEffect(() => {
    document.title = match ? `${match.title} | Skill Setu` : 'Skill Setu'
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    document.querySelector<HTMLElement>('main')?.focus({ preventScroll: true })
  }, [match, pathname])

  return <><Outlet context={{ area, setArea, jobs, setJobs, availability, setAvailability, documents, setDocuments } satisfies DemoSession}/><ScrollRestoration/></>
}

function NotFound() {
  return <main tabIndex={-1} aria-labelledby="not-found-title" className="mx-auto grid min-h-dvh max-w-xl place-items-center px-4 py-8">
    <section className={`${panel} w-full p-6 sm:p-8`}>
      <p className="mb-2 text-sm font-bold text-brand">404 · Skill Setu</p>
      <h1 id="not-found-title" className="font-display text-3xl font-extrabold">Page not found</h1>
      <p className="mt-2 mb-5 text-muted">This link doesn’t match a Skill Setu page.</p>
      <Link className={solid} to="/">Go to role selection <Icon name="arrow" size={17}/></Link>
    </section>
  </main>
}

function Workspace({ role, route }: { role: Role; route: WorkspaceRoute }) {
  const page = route.id
  const heading = route.label
  const worker = role === 'worker'
  const navigate = useNavigate()
  const location = useLocation()
  const openLocationOnArrival = new URLSearchParams(location.search).has(locationPromptParam)
  const { area, setArea, jobs, setJobs, availability, setAvailability, documents, setDocuments } = useOutletContext<DemoSession>()
  const [mobileNav, setMobileNav] = useState(false)
  const [filter, setFilter] = useState('All')
  const [modal, setModal] = useState<'request' | 'review' | 'job' | 'notifications' | 'documents' | 'location' | null>(null)
  const locationBack = useRef<'request' | null>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const [draft, setDraft] = useState<Draft>(blank)
  const [photos, setPhotos] = useState<File[]>([])
  const [intakeText, setIntakeText] = useState('')
  const [intakePhotos, setIntakePhotos] = useState<File[]>([])
  const [fromIntake, setFromIntake] = useState(false)
  const [notice, setNotice] = useState('')
  const [notifications, setNotifications] = useState<string[]>([])
  const [assistantText, setAssistantText] = useState('')
  const [messages, setMessages] = useState<{ text: string; mine?: boolean }[]>([])
  const [quoteAmount, setQuoteAmount] = useState('')
  const [quoteNote, setQuoteNote] = useState('')
  const chatScroll = useRef<HTMLDivElement>(null)
  const activeJob = jobs.find(job => job.id === selected)
  const customerJobs = jobs.filter(job => job.source === 'customer')
  const opportunities = area ? jobs.filter(job => {
    const jobArea = job.area ?? (job.sample ? sampleArea : null)
    return job.status === 'Open' && jobArea && sameArea(area, jobArea)
  }) : []
  const submitted = jobs.filter(job => job.quotes.some(quote => quote.name === 'You (worker demo)'))
  const navItems = workspaceRoutes[role].filter(item => item.id !== 'help')

  useEffect(() => { if (chatScroll.current) chatScroll.current.scrollTop = chatScroll.current.scrollHeight }, [messages, page])
  useLayoutEffect(() => { setFilter('All'); setMobileNav(false); setModal(openLocationOnArrival ? 'location' : null) }, [page, openLocationOnArrival])
  function go(next: WorkspacePage) {
    const target = workspaceRoutes[role].find(item => item.id === next)
    if (target && page !== next) void navigate(workspacePath(role, target))
  }
  function announce(text: string) { setNotice(text); setNotifications(previous => [text, ...previous]) }
  function openLocation(back: 'request' | null = null) { locationBack.current = back; setModal('location') }
  function closeLocation() {
    setModal(locationBack.current)
    locationBack.current = null
    if (openLocationOnArrival) {
      const search = new URLSearchParams(location.search)
      search.delete(locationPromptParam)
      void navigate({ pathname: location.pathname, search: search.toString(), hash: location.hash }, { replace: true, preventScrollReset: true })
    }
  }
  function startRequest(trade = '', text = '', files: File[] = [], home = false) {
    const matches = trades.filter(item => item.words.test(text))
    setDraft({ ...blank, title: text.trim().split(/\s+/).slice(0, 7).join(' ').replace(/[.!?]+$/, '').slice(0, 75), trade: trade || (matches.length === 1 ? matches[0].name : ''), description: text.slice(0, DESCRIPTION_LIMIT) })
    setPhotos(files); setFromIntake(home); setModal('request')
  }
  function openJob(id: number) { setSelected(id); setQuoteAmount(''); setQuoteNote(''); setModal('job') }
  function updateJob(id: number, update: (job: Job) => Job) { setJobs(previous => previous.map(job => job.id === id ? update(job) : job)) }
  function send(text: string) {
    const value = text.trim()
    if (!value) return
    const trade = trades.find(item => item.words.test(value))
    const reply = worker
      ? 'Open Find jobs to see current requests. A useful quote includes your price, what it covers, and when you can help. Only the private service area is shown.'
      : trade ? `This sounds like ${trade.name.toLowerCase()}. You can use this description to start a draft, then check the category and details before posting.`
      : 'Tell me what needs fixing and what you’ve noticed. You can also start a draft and choose the service yourself.'
    setMessages(previous => [...previous, { text: value, mine: true }, { text: reply }]); setAssistantText('')
  }
  function postRequest() {
    if (!area) return
    setJobs(previous => [{ ...draft, customService: draft.trade === CUSTOM_SERVICE ? draft.customService.trim() : undefined, title: draft.title.trim() || `${serviceLabel(draft)} request`, description: draft.description.trim(), area, photos, id: Date.now(), created: Date.now(), status: 'Open', quotes: [], source: 'customer' }, ...previous])
    if (fromIntake) { setIntakeText(''); setIntakePhotos([]) }
    setModal(null); setPhotos([]); go('jobs'); announce('Request posted in this demo.')
  }
  function submitQuote(event: FormEvent, job: Job) {
    event.preventDefault()
    if (!quoteNote.trim() || Number(quoteAmount) <= 0) return
    updateJob(job.id, item => ({ ...item, quotes: [...item.quotes, { name: 'You (worker demo)', amount: Number(quoteAmount), note: quoteNote.trim() }] }))
    setModal(null); go('quotes'); announce('Quote sent in this demo.')
  }
  const lastMessage = [...messages].reverse().find(message => message.mine)?.text ?? ''
  const canReview = Boolean(area && draft.trade && (draft.trade !== CUSTOM_SERVICE || draft.customService.trim()) && (draft.description.trim() || photos.length))
  const noLocalJobs = area ? `No open demo jobs in ${area.city} right now.` : 'Choose a location to see open jobs in your city.'
  const shown = page === 'quotes' ? submitted : worker
    ? opportunities.filter(job => filter === 'All' || job.trade === filter)
    : customerJobs.filter(job => filter === 'All' || job.status === filter)

  function renderAssistant(full = false) {
    return <section className={`${panel} overflow-hidden`} aria-label="Setu Assistant">
      <div className="flex items-center gap-3 border-b border-line bg-linear-to-r from-tint to-glass px-4 py-4 sm:px-5">
        <span className="grid size-11 place-items-center rounded-xl bg-action text-on-action"><Icon name="sparkle" size={23}/></span>
        <div><h2 className="font-display text-base font-extrabold">Setu Assistant</h2><p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted"><span className="size-1.5 rounded-full bg-brand"/> Your service guide</p></div>
      </div>
      <div className="p-4 sm:p-5">
        <div ref={chatScroll} aria-live="polite" className={`space-y-3 overflow-y-auto ${full ? 'max-h-[45vh]' : 'max-h-56'}`}>
          <p className="rounded-xl rounded-tl-sm bg-paper p-3 text-sm leading-6 text-ink">{worker ? 'Hi! I can help you find jobs and put together a clear quote. What would you like to know?' : 'Hi there! Tell me what needs fixing, and I’ll help you turn it into a service request.'}</p>
          {messages.map((message, index) => <p key={index} className={`break-words rounded-xl p-3 text-sm leading-6 ${message.mine ? 'ml-5 bg-tint' : 'bg-paper'}`}>{message.text}</p>)}
        </div>
        {!messages.length && <div className="mt-3 flex flex-wrap gap-2">
          {(worker ? ['How do I send a quote?', 'What can I see?'] : ['I have a leaking tap', 'My AC isn’t cooling']).map(prompt => <button key={prompt} className="min-h-11 rounded-full border border-line bg-glass px-3 text-sm font-semibold text-brand hover:bg-tint" onClick={() => send(prompt)}>{prompt}</button>)}
        </div>}
        {lastMessage && !worker && <button className="mt-2 min-h-11 text-sm font-bold text-brand hover:underline" onClick={() => startRequest(trades.find(item => item.words.test(lastMessage))?.name ?? '', lastMessage)}>Use this description <span aria-hidden="true">→</span></button>}
        <form onSubmit={event => { event.preventDefault(); send(assistantText) }} className="mt-4 flex items-center gap-1 rounded-xl border border-line bg-field p-1 focus-within:border-brand focus-within:ring-1 focus-within:ring-brand">
          <input className="min-h-11 min-w-0 flex-1 bg-transparent px-2 text-sm outline-none! placeholder:text-muted" aria-label="Message Setu Assistant" placeholder="Type a message…" value={assistantText} onChange={event => setAssistantText(event.target.value)}/>
          <button type="submit" aria-label="Send message" className="grid size-11 shrink-0 place-items-center rounded-lg bg-action text-on-action hover:bg-action-hover focus-visible:outline-brand"><Icon name="send" size={17}/></button>
        </form>
        <p className="mt-3 text-sm text-muted">{worker ? 'Demo guide · You control every quote' : 'Demo guide · You review before posting'}</p>
      </div>
    </section>
  }

  return <div className="min-h-screen lg:grid lg:grid-cols-[236px_minmax(0,1fr)]">
    <aside id="sidebar" className={`${mobileNav ? 'flex' : 'hidden'} ${frosted} flex-col border-b px-4 py-5 lg:sticky lg:top-3 lg:m-3 lg:mr-0 lg:flex lg:h-[calc(100dvh-1.5rem)] lg:overflow-y-auto lg:rounded-[20px] lg:border lg:px-4 lg:py-6`}>
      <Link to={`/${role}`} onClick={() => setMobileNav(false)} className="mb-7 flex min-h-11 items-center gap-2.5 self-start rounded-lg text-left lg:mb-10">
        <span className="grid size-10 place-items-center rounded-xl bg-action text-on-action"><Icon name="bridge" size={25}/></span>
        <span className="font-display text-[22px] font-extrabold tracking-[-.06em]">Skill<span className="text-brand"> Setu</span><span className="block text-xs leading-4 font-bold tracking-[.13em] text-muted uppercase">Local services</span></span>
      </Link>
      <p className="mb-2 px-3 text-xs font-bold tracking-[.15em] text-muted uppercase">Workspace</p>
      <nav aria-label="Workspace" className="space-y-1">
        {navItems.map(item => <Link key={item.id} to={workspacePath(role, item)} onClick={() => setMobileNav(false)} aria-current={page === item.id ? 'page' : undefined} className={`flex min-h-11 w-full items-center gap-3 rounded-xl border px-3 text-left text-sm font-bold ${page === item.id ? 'border-line bg-tint text-brand shadow-frost' : 'border-transparent text-muted hover:bg-paper'}`}><Icon name={item.icon} size={19}/>{item.label}</Link>)}
      </nav>
      <div className="mt-7 border-t border-line pt-4 lg:mt-auto">
        <Link to={workspacePath(role, helpRoute)} onClick={() => setMobileNav(false)} aria-current={page === 'help' ? 'page' : undefined} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-bold text-muted hover:bg-paper"><Icon name="help" size={19}/>Help & support</Link>
        <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-line bg-glass p-2.5"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-tint text-sm font-bold text-brand">{worker ? 'W' : 'C'}</span><span className="text-sm font-bold">{worker ? 'Worker' : 'Customer'}<span className="block text-sm font-normal text-muted">Demo workspace</span></span></div>
      </div>
    </aside>
    <div className="min-w-0">
      <header className={`${frosted} flex h-[70px] items-center justify-between gap-2 border-b px-4 sm:px-7 xl:px-10`}>
        <div className="flex min-w-0 items-center gap-3"><button type="button" aria-label={mobileNav ? 'Close navigation' : 'Open navigation'} aria-expanded={mobileNav} aria-controls="sidebar" className="grid size-11 shrink-0 place-items-center rounded-xl border border-line lg:hidden" onClick={() => setMobileNav(!mobileNav)}><Icon name={mobileNav ? 'close' : 'menu'}/></button><p className="font-display text-base font-extrabold">{heading}</p></div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button type="button" aria-label={area ? `Change location: ${areaLabel(area)}` : 'Set location'} onClick={() => openLocation()} className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl border border-line bg-glass px-2 text-sm font-bold text-brand hover:bg-tint sm:px-3"><Icon name="pin" size={17}/><span className="hidden max-w-32 truncate min-[400px]:inline">{area?.city ?? 'Set location'}</span></button>
          <ThemeToggle/><button type="button" aria-label="Notifications" onClick={() => setModal('notifications')} className="relative grid size-11 place-items-center rounded-xl border border-line bg-glass text-ink hover:bg-paper"><Icon name="bell" size={18}/>{notifications.length > 0 && <span className="absolute top-2 right-2 size-2 rounded-full border border-field bg-brand"/>}</button>
        </div>
      </header>
      <main tabIndex={-1} aria-label={`${worker ? 'Worker' : 'Customer'} workspace: ${heading}`} className="mx-auto max-w-[1500px] px-4 pt-6 pb-10 sm:px-7 lg:pt-8 xl:px-10">
        <div role="status">{notice && <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-line bg-tint px-4 text-sm font-semibold text-brand"><span>{notice}</span><button className="grid size-11 place-items-center" aria-label="Dismiss update" onClick={() => setNotice('')}><Icon name="close" size={16}/></button></div>}</div>
        {worker && !area && (page === 'home' || page === 'jobs') && <section aria-label="Choose a service area" className={`${panel} mb-5 flex flex-wrap items-center justify-between gap-3 p-4`}><div><p className="font-bold">Where would you like to work?</p><p className="mt-0.5 text-sm text-muted">Use your device location or choose your city manually.</p></div><button type="button" className={`${solid} text-sm`} onClick={() => openLocation()}><Icon name="pin" size={17}/> Set location</button></section>}
        {page === 'home' && <>
          {worker && <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div><p className="mb-1.5 text-xs font-bold tracking-[.16em] text-brand uppercase">Worker workspace</p><h1 className="font-display text-[32px] leading-tight font-extrabold tracking-[-.045em] sm:text-[38px]">Welcome to Skill Setu</h1><p className="mt-2 text-sm text-muted sm:text-base">Find local work, send quotes, and manage your availability.</p></div>
            <button role="switch" aria-checked={availability} className={outline} onClick={() => setAvailability(!availability)}><span className={`size-2 rounded-full ${availability ? 'bg-brand' : 'bg-muted'}`}/>{availability ? 'Available for work' : 'Unavailable'}</button>
          </div>}
          <section className="relative isolate mb-7 flex min-h-[236px] items-center overflow-hidden rounded-[23px] border border-[#92d8bd]/45 bg-linear-to-br from-[#174235]/95 via-[#205849]/95 to-[#425b79]/85 px-4 py-5 text-white shadow-frost backdrop-blur-xl sm:px-8 sm:py-7 dark:from-[#142f34]/95 dark:via-[#18493f]/90 dark:to-[#333862]/85">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_0%,#b0f4d844,transparent_57%)]"/>
            <div className={`pointer-events-none absolute inset-y-0 right-0 -z-10 hidden ${worker ? 'w-[53%] sm:block' : 'w-[42%] min-[1170px]:block'}`}><HeroArt/></div>
            {worker ? <div className="max-w-[460px] sm:max-w-[51%]">
              <p className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/35 bg-white/10 px-2.5 py-1 text-xs font-bold tracking-[.09em] text-[#e4f2d8] uppercase backdrop-blur-md"><Icon name="sparkle" size={14}/> Local opportunities</p>
              <h2 className="font-display text-[29px] leading-[1.12] font-extrabold tracking-[-.04em] sm:text-[35px] xl:text-[39px]">Put your skills<br/> to work.</h2>
              <p className="mt-2.5 max-w-[355px] text-sm leading-6 text-[#e2efe3]">Browse service requests in your selected city and send a quote for work that matches your skills.</p>
              <button onClick={() => go('jobs')} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#e7efc8] px-4 text-sm font-extrabold text-[#1d4532] hover:bg-white">Explore jobs <Icon name="arrow" size={17}/></button>
            </div> : <div className="w-full max-w-[620px] min-[1170px]:max-w-[60%]">
              <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold tracking-[.12em] text-[#e4f2d8] uppercase"><Icon name="sparkle" size={15}/> Start a service request</p>
              <h1 className="font-display text-[30px] leading-tight font-extrabold tracking-[-.045em] sm:text-[39px]">
                <span className="mb-1 block text-lg leading-snug font-bold tracking-normal text-[#bff1d8] sm:text-xl">Welcome to Skill Setu...</span>{' '}
                What needs fixing?
              </h1>
              <p className="mt-1.5 mb-4 text-sm leading-6 text-[#e2efe3] sm:text-base">Type it, say it, or show us a photo. You’ll review the details before posting.</p>
              <RequestIntake text={intakeText} setText={setIntakeText} files={intakePhotos} setFiles={setIntakePhotos} continueRequest={() => startRequest('', intakeText, intakePhotos, true)}/>
            </div>}
          </section>
          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
            <div className="min-w-0 space-y-6">
              {!worker ? <section className={`${panel} p-4 sm:p-5`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div><h2 className="font-display text-xl font-extrabold tracking-[-.025em]">Browse services</h2><p className="mt-1 text-sm text-muted">Pick a category or enter your own.</p></div>
                  <button type="button" onClick={() => startRequest(CUSTOM_SERVICE)} className={`${outline} text-sm`}><Icon name="plus" size={17}/> Custom service</button>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2.5 min-[430px]:grid-cols-3 min-[1050px]:grid-cols-6">
                  {trades.map(trade => <button key={trade.name} onClick={() => startRequest(trade.name)} className="flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-xl border border-line bg-glass p-2 text-center text-sm font-bold shadow-frost transition hover:border-brand hover:bg-tint"><span className={`grid size-9 place-items-center rounded-[10px] ${trade.color}`}><Icon name={trade.icon} size={19}/></span>{trade.name}</button>)}
                </div>
              </section> : <section className={`${panel} p-4 sm:p-5`}><h2 className="font-display text-xl font-extrabold">Worker overview</h2><div className="mt-4 grid gap-3 sm:grid-cols-3">{[{ name: 'Open jobs', value: opportunities.length, action: () => go('jobs'), icon: 'case' }, { name: 'Quotes sent', value: submitted.length, action: () => go('quotes'), icon: 'clipboard' }, { name: 'Verification', value: documents ? 'Pending' : 'Not started', action: () => setModal('documents'), icon: 'shield' }].map(item => <button key={item.name} onClick={item.action} className="rounded-xl border border-line p-3 text-left hover:bg-paper"><Icon name={item.icon}/><span className="mt-2 block text-lg font-extrabold">{item.value}</span><span className="text-sm text-muted">{item.name}</span></button>)}</div></section>}
              <section className={`${panel} overflow-hidden`}>
                <div className="flex flex-wrap items-center justify-between gap-x-3 border-b border-line px-4 py-2 sm:px-5"><h2 className="font-display text-xl font-extrabold tracking-[-.025em]">{worker ? 'Open jobs' : 'Recent requests'}</h2><button className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-brand hover:underline" onClick={() => go('jobs')}>View all <Icon name="arrow" size={16}/></button></div>
                {(worker ? opportunities : customerJobs).slice(0, 3).map(job => <JobRow key={job.id} job={job} worker={worker} open={() => openJob(job.id)}/>)}
                {worker && !opportunities.length && <p className="break-words p-5 text-sm text-muted">{noLocalJobs}</p>}
              </section>
            </div>
            <div className="space-y-4">
              {renderAssistant()}
              <section className={`flex items-start gap-3 p-4 ${panel}`}><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-tint text-brand"><Icon name="shield" size={18}/></span><div><h2 className="text-sm font-extrabold">Privacy comes first</h2><p className="mt-1 text-sm leading-5 text-muted">Workers never see your exact address.</p></div></section>
            </div>
          </div>
        </>}
        {(page === 'jobs' || page === 'quotes') && <section>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h1 className="font-display text-3xl font-extrabold">{heading}</h1><p className="mt-2 break-words text-muted">{page === 'quotes' ? 'Track the quotes you’ve sent.' : worker ? (area ? `Showing open demo requests in ${area.city}. Exact addresses are never shown.` : 'Choose your city to see local requests. Exact addresses are never shown.') : 'Track your jobs, compare quotes, and choose a worker.'}</p></div>{!worker && <button className={solid} onClick={() => startRequest()}><Icon name="plus"/> New request</button>}</div>
          {page === 'jobs' && (worker ? <label className="mb-4 block max-w-xs space-y-1 text-sm font-bold">Filter by service<select className={inputStyle} value={filter} onChange={event => setFilter(event.target.value)}><option value="All">All services</option>{trades.map(trade => <option key={trade.name}>{trade.name}</option>)}<option>{CUSTOM_SERVICE}</option></select></label> : <div className="mb-4 flex flex-wrap gap-2">{['All', 'Open', 'Scheduled', 'Completed', 'Cancelled'].map(item => <button key={item} aria-pressed={filter === item} className={filter === item ? solid : outline} onClick={() => setFilter(item)}>{item}</button>)}</div>)}
          <div className={`${panel} overflow-hidden`}>{shown.length ? shown.map(job => <JobRow key={job.id} job={job} worker={worker} open={() => openJob(job.id)}/>) : <p className="break-words p-6 text-muted">{page === 'quotes' ? 'You haven’t sent any quotes yet.' : worker && !opportunities.length ? noLocalJobs : 'No requests match this filter.'}</p>}</div>
        </section>}
        {page === 'assistant' && <div className="max-w-2xl"><h1 className="font-display text-3xl font-extrabold">Setu Assistant</h1><p className="mt-2 mb-6 text-muted">{worker ? 'Get help navigating jobs and quotes.' : 'Describe what you need, or fill in the request yourself.'}</p>{renderAssistant(true)}{!worker && <button className={`${outline} mt-4`} onClick={() => startRequest()}>Fill in a request manually <Icon name="arrow" size={16}/></button>}</div>}
        {page === 'help' && <section className={`${panel} max-w-2xl space-y-4 p-6`}><h1 className="font-display text-3xl font-extrabold">Help & support</h1><p className="text-muted">Skill Setu connects customers with local service workers. This preview uses sample data and keeps changes only until you reload.</p><h2 className="font-bold">What stays private?</h2><p className="text-muted">Exact addresses are never collected or shown in this demo. Photos and verification files are not uploaded. Please use sample files only.</p><button className={outline} onClick={() => go('assistant')}>Open Setu Assistant <Icon name="arrow" size={16}/></button></section>}
      </main>
    </div>
    {modal === 'location' && <LocationPicker current={area} close={closeLocation} onSelect={chosen => { setArea(chosen); setFilter('All'); closeLocation() }}/>}
    {modal === 'request' && <Modal title="Request details" close={() => setModal(null)}>
      <form className="space-y-4" onSubmit={event => { event.preventDefault(); if (canReview) setModal('review') }}>
        {fromIntake && <p className="text-sm leading-6 text-muted">{photos.length > 0 && !draft.description.trim() ? 'Choose the service that matches your photo. Photos aren’t automatically analysed in this demo.' : 'Check the category and edit any details before reviewing your request.'}</p>}
        <label className="block space-y-1.5 text-sm font-bold">Service category<select required className={inputStyle} value={draft.trade} onChange={event => setDraft({ ...draft, trade: event.target.value })}><option value="">Choose a service</option>{trades.map(trade => <option key={trade.name}>{trade.name}</option>)}<option>{CUSTOM_SERVICE}</option></select></label>
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-paper p-3"><div className="min-w-0"><p className="text-sm font-bold">Service city</p><p className="break-words text-sm text-muted">{area ? areaLabel(area) : 'Choose a city before reviewing your request.'}</p></div><button type="button" className={`${outline} text-sm`} onClick={() => openLocation('request')}><Icon name="pin" size={17}/> {area ? 'Change city' : 'Choose city'}</button></div>
        {draft.trade === CUSTOM_SERVICE && <CustomServicePicker area={area} value={draft.customService} onChange={name => setDraft(previous => ({ ...previous, customService: name }))}/>}
        <label className="block space-y-1.5 text-sm font-bold">Request title (optional)<input maxLength={75} className={inputStyle} placeholder={draft.trade ? `${serviceLabel(draft)} request` : 'e.g. Leaking kitchen tap'} value={draft.title} onChange={event => setDraft({ ...draft, title: event.target.value })}/></label>
        <label className="block space-y-1.5 text-sm font-bold">Describe the issue{photos.length > 0 && ' (optional)'}<textarea required={!photos.length} rows={3} maxLength={DESCRIPTION_LIMIT} className={inputStyle} placeholder="What needs fixing? Leave out your exact address." value={draft.description} onChange={event => setDraft({ ...draft, description: event.target.value })}/></label>
        {photos.length > 0 && <PhotoList files={photos} onChange={setPhotos}/>}
        <PhotoButton files={photos} onChange={setPhotos}/>
        <button type="submit" disabled={!canReview} className={`${solid} w-full disabled:bg-paper disabled:text-muted`}>Review request <Icon name="arrow" size={17}/></button>
      </form>
    </Modal>}
    {modal === 'review' && <Modal title="Check your request" close={() => setModal(null)}>
      <p className="mb-4 text-sm text-muted">Make sure these details are correct. Nothing is posted until you confirm.</p>
      <div className="space-y-2 rounded-xl bg-paper p-4"><p className="break-words text-sm font-bold text-brand">{serviceLabel(draft)}</p><h3 className="break-words font-bold">{draft.title.trim() || `${serviceLabel(draft)} request`}</h3>{area && <p className="break-words text-sm text-muted">Service city: {areaLabel(area)}</p>}{draft.description.trim() && <p className="break-words text-sm text-muted">{draft.description}</p>}{photos.length > 0 && <><PhotoList files={photos}/><p className="text-sm text-muted">Photos are visible only in your customer view for this session. They aren’t uploaded or shared.</p></>}</div>
      <div className="mt-5 flex flex-wrap gap-2"><button className={outline} onClick={() => setModal('request')}>Edit request</button><button className={solid} onClick={postRequest}><Icon name="check" size={17}/> Confirm and post</button></div>
    </Modal>}
    {modal === 'job' && activeJob && <Modal title={jobTitle(activeJob, worker)} close={() => setModal(null)}>
      <p className="break-words text-sm font-bold text-brand">{serviceLabel(activeJob, worker)} · {activeJob.status}{activeJob.sample && ' · Sample'}</p><p className="my-3 break-words text-muted">{worker && !activeJob.sample ? 'Customer notes are private in this demo. Only the service category is shared.' : activeJob.description || 'No text description added.'}</p>
      {!worker && (activeJob.area || activeJob.sample) && <p className="mb-4 break-words text-sm text-muted">Service city: {areaLabel(activeJob.area ?? sampleArea)}</p>}
      {!worker && Boolean(activeJob.photos?.length) && <PhotoList files={activeJob.photos ?? []}/>}
      {worker ? <>
        <p className="mb-4 flex items-center gap-2 text-sm text-muted"><Icon name="pin" size={17}/> Private service area</p>
        {activeJob.quotes.some(quote => quote.name === 'You (worker demo)') ? <div className="space-y-2 rounded-xl bg-paper p-4 text-sm"><p className="font-bold">Your quote: ₹{activeJob.quotes.find(quote => quote.name === 'You (worker demo)')?.amount.toLocaleString('en-IN')}</p><p className="break-words text-muted">{activeJob.quotes.find(quote => quote.name === 'You (worker demo)')?.note}</p></div> : activeJob.status === 'Open' && (availability ? <form onSubmit={event => submitQuote(event, activeJob)} className="space-y-3 border-t border-line pt-4">
          <h3 className="font-bold">Send a demo quote</h3>
          <label className="block text-sm font-bold">Quote amount (₹)<input className={`${inputStyle} mt-1`} type="number" min="1" max="999999" required value={quoteAmount} onChange={event => setQuoteAmount(event.target.value)}/></label>
          <div>
            <label htmlFor="worker-quote-note" className="block text-sm font-bold">What will you do for this price?</label>
            <p id="worker-quote-note-hint" className="mt-1 text-sm text-muted">Mention the work you’ll do and whether materials or spare parts cost extra.</p>
            <textarea id="worker-quote-note" aria-describedby="worker-quote-note-hint" className={`${inputStyle} mt-2`} required maxLength={300} rows={3} placeholder="I’ll fix the leaking tap. Labour is included; replacement parts cost extra." value={quoteNote} onChange={event => setQuoteNote(event.target.value)}/>
          </div>
          <button className={solid} type="submit">Send quote</button>
        </form> : <p className="rounded-xl bg-paper p-4 text-sm text-muted">Set your availability to “Available for work” on Overview to send a quote.</p>)}
      </> : <>
        <h3 className="mt-5 mb-2 font-bold">Quotes</h3>
        {!activeJob.quotes.length && <p className="rounded-xl bg-paper p-4 text-sm text-muted">{activeJob.status === 'Open' ? 'No quotes yet.' : 'No quotes on this request.'}</p>}
        <div className="space-y-2">{activeJob.quotes.map((quote, index) => <div key={index} className="rounded-xl border border-line p-3"><div className="flex flex-wrap justify-between gap-2 font-bold"><span>{quote.name}</span><span>₹{quote.amount.toLocaleString('en-IN')}</span></div><p className="mt-1 break-words text-sm text-muted">{quote.note}</p>{activeJob.status === 'Open' && <button className={`${outline} mt-3 text-sm`} onClick={() => { updateJob(activeJob.id, job => ({ ...job, status: 'Scheduled', accepted: index })); announce('Quote accepted. Your request is now scheduled.') }}>Accept quote</button>}{activeJob.accepted === index && <p className="mt-2 text-sm font-bold text-brand">Accepted quote</p>}</div>)}</div>
        {(activeJob.status === 'Open' || activeJob.status === 'Scheduled') && <div className="mt-4 flex flex-wrap gap-2">{activeJob.status === 'Scheduled' && <button className={solid} onClick={() => { updateJob(activeJob.id, job => ({ ...job, status: 'Completed' })); announce('Request marked as completed.') }}>Mark completed</button>}<button className={outline} onClick={() => { updateJob(activeJob.id, job => ({ ...job, status: 'Cancelled' })); announce('Request cancelled.') }}>Cancel request</button></div>}
      </>}
    </Modal>}
    {modal === 'notifications' && <Modal title="Notifications" close={() => setModal(null)}>{notifications.length ? <ul className="space-y-2">{notifications.map((item, index) => <li key={index} className="rounded-xl bg-paper p-3 text-sm">{item}</li>)}</ul> : <p className="text-muted">No notifications yet. Updates from this demo will appear here.</p>}</Modal>}
    {modal === 'documents' && <Modal title="Worker verification" close={() => setModal(null)}>
      <p className="mb-4 text-sm text-muted">Use placeholder files only to try this demo. No identity documents are uploaded and no real verification takes place.</p>
      {documents ? <p className="rounded-xl bg-paper p-4 font-bold text-brand">Sample submission pending review</p> : <form className="space-y-4" onSubmit={event => { event.preventDefault(); setDocuments(true); setModal(null); announce('Sample verification submitted. No files were uploaded.') }}>
        <label className="block text-sm font-bold">Sample ID document<input type="file" accept="image/*,application/pdf" required className={`${inputStyle} mt-1 file:mr-2 file:text-brand`}/></label>
        <label className="block text-sm font-bold">Sample trade certificate<input type="file" accept="image/*,application/pdf" required className={`${inputStyle} mt-1 file:mr-2 file:text-brand`}/></label>
        <button type="submit" className={solid}>Submit sample files</button>
      </form>}
    </Modal>}
  </div>
}

const assetBase = import.meta.env.BASE_URL
const router = createBrowserRouter([{
  path: '/',
  Component: DemoLayout,
  children: [
    { index: true, Component: RoleSelection, handle: { title: 'Choose your role' } },
    ...roleChoices.flatMap(({ id: role, name }) => workspaceRoutes[role].map(route => ({
      path: workspacePath(role, route).slice(1),
      element: <Workspace key={role} role={role} route={route}/>,
      handle: { title: `${name} · ${route.label}` },
    }))),
    { path: '*', Component: NotFound, handle: { title: 'Page not found' } },
  ],
}], { basename: assetBase.startsWith('/') && !assetBase.startsWith('//') ? assetBase.replace(/\/$/, '') || '/' : '/' })

export default function App() {
  return <RouterProvider router={router}/>
}
