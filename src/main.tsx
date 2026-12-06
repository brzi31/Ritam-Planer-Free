import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowDown, ArrowDownToLine, ArrowLeft, ArrowRight, ArrowUpFromLine, BookOpen, CalendarDays, ChevronRight, CircleCheck, Clock3, Copy, Dumbbell, FolderOpen, GraduationCap, Menu, Moon, Plus, Search, SlidersHorizontal, Sun, Trash2, Wallet, X } from 'lucide-react'
import { Calculators, calculators } from './calculators'
import { Daily } from './daily'
import { Editor } from './editor'
import { download, isPlanner, library, libraryKey, presets, read, templates, uid, write, type Category, type Planner, type Template } from './model'
import '@fontsource-variable/manrope'
import '@fontsource-variable/space-grotesk'
import './style.css'

const nav=[['/sabloni','Šabloni'],['/napravi','Napravi svoj'],['/kalkulatori','Kalkulatori'],['/biblioteka','Moja biblioteka']]
const current=location.pathname.replace(/\/$/,'')||'/'
function Brand() {
  return <a href="/" className="brand" aria-label="Goldy Planer, početna"><img className="brand-mark" src="/gp.svg" alt="" width="38" height="38"/><span>Goldy <span className="brand-gold">Planer</span></span></a>
}
function Header() {
  const [dark,setDark]=useState(()=>read('goldy-planer:dark',true))
  const [menu,setMenu]=useState(false)
  useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light';write('goldy-planer:dark',dark)},[dark])
  useEffect(()=>{
    if(!menu) return
    const close=(event:KeyboardEvent)=>{if(event.key==='Escape')setMenu(false)}
    window.addEventListener('keydown',close)
    return ()=>window.removeEventListener('keydown',close)
  },[menu])
  return <header className="header"><div className="wrap header-inner"><Brand/><nav className={menu?'nav open':'nav'} aria-label="Glavna navigacija">
    {nav.map(([url,label])=><a key={url} href={url} aria-current={current===url?'page':undefined}>{label}</a>)}</nav>
    <div className="nav-actions"><button className="icon-btn theme-toggle" onClick={()=>setDark(!dark)} aria-label={dark?'Uključi svetli režim':'Uključi tamni režim'}>{dark?<Sun size={20}/>:<Moon size={19}/>}</button>
    <a className="btn primary nav-planner" href="/planer">Moj planer <ArrowRight size={16}/></a>
    <button className="icon-btn menu-toggle" onClick={()=>setMenu(!menu)} aria-label={menu?'Zatvori meni':'Otvori meni'} aria-expanded={menu}>{menu?<X size={21}/>:<Menu size={21}/>}</button></div>
  </div></header>
}
function Footer() {
  return <footer><div className="wrap footer-inner"><Brand/><p>Planeri i alati za svakodnevnu organizaciju.</p><a href="/pravno#privatnost">Privatnost</a><a href="/sabloni">Šabloni <ChevronRight size={14}/></a></div></footer>
}

export function getProgress(now:Date) {
  const year=now.getFullYear()
  const day=new Date(year,now.getMonth(),now.getDate())
  const tomorrow=new Date(year,now.getMonth(),now.getDate()+1)
  const week=new Date(year,now.getMonth(),now.getDate()-(now.getDay()+6)%7)
  const nextWeek=new Date(week.getFullYear(),week.getMonth(),week.getDate()+7)
  function ratio(start:Date,end:Date){return +((now.getTime()-start.getTime())/(end.getTime()-start.getTime())*100).toFixed(1)}
  return [ratio(day,tomorrow),ratio(week,nextWeek),ratio(new Date(year,0,1),new Date(year+1,0,1))]
}
function TimeBoard() {
  const [now,setNow]=useState(()=>new Date())
  useEffect(()=>{const id=window.setInterval(()=>setNow(new Date()),1000);return()=>clearInterval(id)},[])
  const time=now.toLocaleTimeString('sr-Latn-RS',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).split(':')
  const progress=getProgress(now)
  return <aside className="time-board"><div className="board-top"><span className="live"><span/> U TOKU</span><Clock3 size={20}/></div>
    <div className="board-date">{now.toLocaleDateString('sr-Latn-RS',{weekday:'long',month:'long',day:'numeric'})}</div>
    <div className="clock"><span>{time[0]}:{time[1]}</span><small>:{time[2]}</small></div>
    <div className="progress-list">{['Dan','Nedelja','Godina'].map((label,index)=><div className="board-progress" key={label}><div><span>{label}</span><strong>{progress[index].toLocaleString('sr-Latn-RS')}%</strong></div><progress aria-label={'Napredak '+label.toLowerCase()} value={progress[index]} max={100}/></div>)}</div>
    <div className="board-bottom"><span><i/> Lokalno vreme</span><span className="board-zone">{now.toLocaleDateString('sr-Latn-RS',{day:'2-digit',month:'2-digit',year:'numeric'})}</span></div>
  </aside>
}
const icons={Organizacija:CalendarDays,'Telo i navike':Dumbbell,Novac:Wallet,Učenje:GraduationCap,'Lični razvoj':BookOpen}
function TemplateCard({item}:{item:Template}) {
  const Icon=icons[item.category]
  return <a className="template-card" href={'/napravi?sablon='+item.id}><div className="template-top"><span className="item-icon"><Icon size={21}/></span><ArrowRight className="card-arrow" size={19}/></div><h3>{item.name}</h3><p>{item.note}</p></a>
}
function Catalog({home=false}:{home?:boolean}) {
  const [category,setCategory]=useState<Category|'Svi'>('Svi')
  const [query,setQuery]=useState('')
  const items=(category==='Svi'?templates:templates.filter(item=>item.category===category)).filter(item=>(item.name+' '+item.note+' '+item.category).toLocaleLowerCase('sr-Latn').includes(query.trim().toLocaleLowerCase('sr-Latn')))
  const visible=home&&category==='Svi'&&!query?['dan','nedelja','navike','budzet','trening','ciljevi'].map(id=>items.find(item=>item.id===id)!):items
  return <section className={home?'catalog-section':'wrap page-pad'} id="sabloni"><div className={home?'wrap':''}>
    <div className="section-heading"><div><h2 className={home?'':'page-title'}>{home?'Šabloni za svaki dan':'Svi šabloni'}</h2><p>Izaberi šablon, uredi ga po svom i sačuvaj ga za kasnije.</p></div>{home&&<a className="btn secondary" href="/sabloni">Svi šabloni <ArrowRight size={16}/></a>}</div>
    <div className="catalog-filters"><div className="chips" aria-label="Kategorije šablona">{(['Svi',...Object.keys(icons)] as const).map(name=><button key={name} onClick={()=>setCategory(name as Category|'Svi')} aria-pressed={category===name} className={'chip '+(category===name?'selected':'')}>{name}</button>)}</div>
      {!home&&<label className="search"><Search size={17}/><input aria-label="Pretraži šablone" placeholder="Pretraži šablone" value={query} onChange={e=>setQuery(e.target.value)}/></label>}</div>
    {visible.length?<div className="template-grid">{visible.map(item=><TemplateCard key={item.id} item={item}/>)}</div>:<p className="panel">Nema šablona za ovu pretragu.</p>}
  </div></section>
}
function ReadyPlans() {
  return <section className="wrap ready-section" id="gotovi-planovi"><div className="section-heading"><div><h2>Gotovi planovi</h2><p>Popunjeni primeri koje možeš da prilagodiš pre štampe.</p></div></div><div className="template-grid">{presets.map(item=><TemplateCard key={item.id} item={item}/>)}</div></section>
}
function Home() {
  return <main><section className="hero"><div className="wrap hero-grid"><div className="hero-copy">
    <span className="eyebrow"><span/> BESPLATAN PLANER NA SRPSKOM</span>
    <h1>Planiraj dan.<br/><em>Po svom.</em></h1>
    <p>Isplaniraj dan, prati navike i drži novac pod kontrolom. Sve što ti treba za bolju organizaciju, na jednom mestu.</p>
    <div className="hero-actions"><a href="/planer" className="btn primary">Otvori planer <ArrowRight size={20}/></a><a href="#sabloni" className="btn secondary">Pogledaj šablone <ArrowDown size={17}/></a></div>
    <div className="hero-benefits"><span><CircleCheck size={16}/> Bez registracije</span><span><CircleCheck size={16}/> Automatsko čuvanje</span></div>
  </div><TimeBoard/></div></section>
    <Catalog home/>
    <section className="wrap tools-section" id="alati"><div className="tools-banner"><div className="section-heading"><div><h2>Kalkulatori</h2><p>Dvanaest alata za trening, vreme i novac.</p></div><a className="btn primary" href="/kalkulatori">Otvori kalkulatore <ArrowRight size={17}/></a></div>
    <div className="tool-links">{calculators.map(item=><a className="chip" key={item.id} href={'/kalkulatori#'+item.id}><item.icon size={16}/>{item.title}</a>)}</div></div></section>
    <ReadyPlans/>
    <section className="wrap info-section"><div className="panel info-panel"><span className="item-icon"><SlidersHorizontal size={23}/></span><div><h2>Složi planer po svom</h2><p>Podesi raspored, boje i format papira pa preuzmi PDF ili odštampaj list.</p></div><a className="btn primary" href="/napravi">Napravi svoj <ArrowRight size={16}/></a></div>
    <div className="faq"><h2>Česta pitanja</h2>{[
      ['Koliko košta korišćenje?','Svi planeri, šabloni, formati i kalkulatori su besplatni i rade odmah.'],
      ['Gde se čuvaju planeri?','Izmene u editoru čuvaju se u Mojoj biblioteci u ovom pregledaču. Za prenos na drugi uređaj preuzmi rezervnu kopiju iz biblioteke.'],
      ['Kako da odštampam planer?','U editoru izaberi format, pa klikni Štampaj. Klikom na PDF preuzimaš dokument za tablet ili kopirnicu.'],
    ].map(([question,answer])=><details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></section>
  </main>
}
function Library() {
  const [plans,setPlans]=useState(library)
  const [status,setStatus]=useState('')
  const [deleting,setDeleting]=useState('')
  const upload=useRef<HTMLInputElement>(null)
  function update(items:Planner[],message:string) {
    if(write(libraryKey,items)){setPlans(items);setStatus(message)}
    else setStatus('Pregledač nije mogao da sačuva biblioteku.')
  }
  async function restore(file:File) {
    try {
      const imported:unknown=JSON.parse(await file.text())
      if(!imported||typeof imported!=='object'||!('version' in imported)||imported.version!==1||!('plans' in imported)||!Array.isArray(imported.plans)||!imported.plans.every(isPlanner))throw new Error('format')
      const merged=new Map(plans.map(plan=>[plan.id,plan]))
      for(const plan of imported.plans as Planner[]){const found=merged.get(plan.id);if(!found||found.updated<plan.updated)merged.set(plan.id,plan)}
      update([...merged.values()],'Rezervna kopija je učitana.')
    }catch{setStatus('Ovaj fajl nije ispravna rezervna kopija biblioteke.')}
    finally{if(upload.current) upload.current.value=''}
  }
  return <main className="wrap page-pad"><div className="section-heading page-heading"><div><h1>Moja biblioteka</h1><p>Nastavi uređivanje svojih sačuvanih planera.</p></div><a className="btn primary" href="/napravi?sablon=prazno"><Plus size={18}/> Nov planer</a></div>
    {plans.length?<div className="template-grid">{[...plans].sort((a,b)=>b.updated-a.updated).map(plan=><article className="panel library-card" key={plan.id}>
      <div className="item-icon"><BookOpen size={22}/></div><h2>{plan.name||'Planer bez naslova'}</h2><p>{plan.format} · {new Date(plan.updated).toLocaleDateString('sr-Latn-RS')}</p>
      <div className="library-actions"><a className="btn secondary" href={'/napravi?id='+plan.id}>Otvori <ArrowRight size={16}/></a><button className="icon-btn" aria-label="Napravi kopiju" onClick={()=>update([{...plan,id:uid(),name:(plan.name||'Planer')+' (kopija)',updated:Date.now()},...plans],'Kopija je sačuvana.')}><Copy size={17}/></button><button className="icon-btn danger" aria-label="Obriši planer" onClick={()=>setDeleting(plan.id)}><Trash2 size={17}/></button></div>
      {deleting===plan.id&&<div className="delete-confirm"><p>Obrisati planer?</p><button className="btn secondary" onClick={()=>setDeleting('')}>Otkaži</button><button className="btn primary" onClick={()=>{update(plans.filter(item=>item.id!==plan.id),'Planer je obrisan.');setDeleting('')}}>Obriši</button></div>}
    </article>)}</div>:<div className="panel empty-library"><FolderOpen size={42}/><h2>Još nema sačuvanih planera</h2><p>Otvori šablon i biblioteka će sačuvati prvu izmenu.</p><a href="/sabloni" className="btn secondary">Pogledaj šablone <ArrowRight size={16}/></a></div>}
    <section className="panel backup"><h2>Rezervna kopija</h2><p>Preuzmi kopiju biblioteke ili učitaj prethodno sačuvanu kopiju sa drugog uređaja.</p>
      <div className="library-actions"><button className="btn secondary" onClick={()=>{download('goldy-planer-biblioteka.json',new Blob([JSON.stringify({version:1,plans},null,2)],{type:'application/json'}));setStatus('Rezervna kopija je preuzeta.')}}><ArrowDownToLine size={17}/> Sačuvaj kopiju</button><button className="btn secondary" onClick={()=>upload.current?.click()}><ArrowUpFromLine size={17}/> Vrati iz kopije</button><input type="file" hidden ref={upload} accept=".json,application/json" onChange={e=>{const file=e.target.files?.[0];if(file)void restore(file)}}/></div><span role="status">{status}</span>
    </section></main>
}
function Privacy() {
  return <main className="wrap page-pad legal"><div className="page-heading"><h1>Korišćenje i privatnost</h1></div><section className="panel" id="privatnost"><h2>Podaci u pregledaču</h2><p>Planeri, dnevni unosi, kalkulatori i podešavanja čuvaju se u lokalnoj memoriji pregledača na uređaju koji koristiš. Aplikacija ih ne šalje na server.</p><h2 id="koriscenje">Korišćenje aplikacije</h2><p>Alati su besplatni. Za prenos planera na drugi uređaj koristi rezervnu kopiju biblioteke. Brisanje podataka sajta iz pregledača briše i lokalne unose.</p></section></main>
}
function App() {
  useEffect(()=>{const anchor=location.hash.slice(1);if(anchor)document.getElementById(anchor)?.scrollIntoView()},[])
  let page
  switch(current){
    case '/':page=<Home/>;break
    case '/sabloni':page=<main><Catalog/><ReadyPlans/></main>;break
    case '/napravi':page=<Editor/>;break
    case '/planer':page=<Daily/>;break
    case '/kalkulatori':page=<Calculators/>;break
    case '/biblioteka':page=<Library/>;break
    case '/pravno':page=<Privacy/>;break
    default:page=<main className="wrap page-pad"><h1>Stranica nije pronađena</h1><a href="/" className="btn secondary"><ArrowLeft size={16}/> Početna</a></main>
  }
  return <><a className="skip" href="#sadrzaj">Pređi na sadržaj</a><Header/><div id="sadrzaj">{page}</div><Footer/></>
}
createRoot(document.getElementById('root')!).render(<App/>)
