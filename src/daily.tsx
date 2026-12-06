import { useState, type FormEvent } from 'react'
import { CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Dumbbell, Plus, Trash2, Wallet } from 'lucide-react'
import { days, read, uid, write } from './model'

export function iso(date:Date) {
  return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')
}
function addDays(date:Date,count:number) { const next=new Date(date);next.setDate(next.getDate()+count);return next }
const inLocal=(date:string)=>new Date(date+'T12:00:00')
const monday=(date:Date)=>addDays(date,-((date.getDay()+6)%7))
const dateLabel=(date:Date)=>date.toLocaleDateString('sr-Latn-RS',{weekday:'long',day:'numeric',month:'long',year:'numeric'})
const tabs=[['Dan',CalendarDays],['Trening',Dumbbell],['Navike',CheckCircle2],['Novac',Wallet]] as const
type Task = {id:string;text:string;done:boolean}
type Entry = {id:string;time:string;text:string}
type Exercise = Task & {sets:string;weight:string}
type Day = {wake:string;sleep:string;priorities:string[];schedule:Entry[];tasks:Task[];rating:number;workout:Exercise[]}
type Habit = {id:string;name:string;days:Record<string,boolean>}
type Transaction = {id:string;name:string;category:string;amount:number;date:string;type:'in'|'out'}
type Data = {days:Record<string,Day>;habits:Habit[];transactions:Transaction[];target:number;savings:number;currency:string}
const emptyDay:Day={wake:'07:00',sleep:'23:00',priorities:['','',''],schedule:[],tasks:[],rating:0,workout:[]}
const empty:Data={days:{},habits:[],transactions:[],target:0,savings:0,currency:'RSD'}
const key='goldy-planer:dnevni'
const textValue=(form:FormData,name:string)=>String(form.get(name)??'').trim()
const money=(value:number,currency:string)=>value.toLocaleString('sr-Latn-RS',{maximumFractionDigits:2})+' '+currency
function Delete({onClick,label}:{onClick:()=>void;label:string}) {
  return <button type="button" className="icon-btn danger" aria-label={label} onClick={onClick}><Trash2 size={16}/></button>
}

export function Daily() {
  const [data,setData]=useState<Data>(()=>read(key,empty))
  const [date,setDate]=useState(()=>iso(new Date()))
  const [active,setActive]=useState<(typeof tabs)[number][0]>('Dan')
  const [notice,setNotice]=useState('')
  const day=data.days[date]??emptyDay
  const week=days.map((_,index)=>iso(addDays(monday(inLocal(date)),index)))
  const month=date.slice(0,7)
  const transactions=data.transactions.filter(item=>item.date.startsWith(month))
  const income=transactions.filter(item=>item.type==='in').reduce((sum,item)=>sum+item.amount,0)
  const expenses=transactions.filter(item=>item.type==='out').reduce((sum,item)=>sum+item.amount,0)
  const categories=transactions.filter(item=>item.type==='out').reduce<Record<string,number>>((sum,item)=>({...sum,[item.category]:(sum[item.category]??0)+item.amount}),{})
  const previous=Object.entries(data.days).filter(([when,value])=>when<date&&value.workout.length).sort(([a],[b])=>b.localeCompare(a))[0]
  function save(change:Partial<Data>) {
    const next={...data,...change}
    setData(next)
    setNotice(write(key,next)?'':'Automatsko čuvanje trenutno nije dostupno.')
  }
  function dayEdit(change:Partial<Day>) { save({days:{...data.days,[date]:{...day,...change}}}) }
  function submit(event:FormEvent<HTMLFormElement>,action:(form:FormData)=>boolean) {
    event.preventDefault()
    if(action(new FormData(event.currentTarget))) event.currentTarget.reset()
  }
  return <main className="wrap page-pad">
    <div className="page-heading"><h1>Moj planer</h1><p>Dnevni raspored, trening, navike i novac na jednom mestu.</p></div>
    <div className="daily-nav">{tabs.map(([tab,Icon])=><button className={'chip '+(tab===active?'selected':'')} aria-pressed={tab===active} key={tab} onClick={()=>setActive(tab)}><Icon size={17}/>{tab}</button>)}</div>
    <div className="date-nav"><button className="icon-btn" aria-label="Prethodni dan" onClick={()=>setDate(iso(addDays(inLocal(date),-1)))}><ChevronLeft size={20}/></button><label><span>{dateLabel(inLocal(date))}</span><input aria-label="Datum planera" type="date" value={date} onChange={e=>{if(e.target.value)setDate(e.target.value)}}/></label><button className="icon-btn" aria-label="Sledeći dan" onClick={()=>setDate(iso(addDays(inLocal(date),1)))}><ChevronRight size={20}/></button><button className="btn secondary" onClick={()=>setDate(iso(new Date()))}>Danas</button></div>
    {active==='Dan'&&<div className="daily-grid"><section className="panel"><h2>Raspored</h2>
      <div className="field-grid"><label>Budim se<input type="time" value={day.wake} onChange={e=>dayEdit({wake:e.target.value})}/></label><label>Idem na spavanje<input type="time" value={day.sleep} onChange={e=>dayEdit({sleep:e.target.value})}/></label></div>
      <form className="add-line" onSubmit={e=>submit(e,form=>{const text=textValue(form,'text');if(!text)return false;dayEdit({schedule:[...day.schedule,{id:uid(),time:textValue(form,'time'),text}].sort((a,b)=>a.time.localeCompare(b.time))});return true})}><input aria-label="Vreme aktivnosti" type="time" name="time" required/><input aria-label="Aktivnost" placeholder="Aktivnost" name="text" required/><button type="submit" className="btn primary"><Plus size={16}/> Dodaj</button></form>
      <ul className="record-list">{day.schedule.map(item=><li key={item.id}><input aria-label="Vreme upisane aktivnosti" type="time" value={item.time} onChange={e=>dayEdit({schedule:day.schedule.map(row=>row.id===item.id?{...row,time:e.target.value}:row)})}/><input aria-label="Tekst aktivnosti" value={item.text} onChange={e=>dayEdit({schedule:day.schedule.map(row=>row.id===item.id?{...row,text:e.target.value}:row)})}/><Delete label="Obriši aktivnost" onClick={()=>dayEdit({schedule:day.schedule.filter(row=>row.id!==item.id)})}/></li>)}</ul>
    </section><section className="panel"><h2>Tri prioriteta</h2>{day.priorities.map((value,i)=><label key={i}>Prioritet {i+1}<input value={value} onChange={e=>dayEdit({priorities:day.priorities.map((old,index)=>index===i?e.target.value:old)})}/></label>)}</section>
    <section className="panel"><h2>Zadaci</h2><form className="add-line" onSubmit={e=>submit(e,form=>{const text=textValue(form,'text');if(!text)return false;dayEdit({tasks:[...day.tasks,{id:uid(),text,done:false}]});return true})}><input aria-label="Novi zadatak" placeholder="Novi zadatak" name="text" required/><button className="btn primary"><Plus size={16}/> Dodaj</button></form>
      <ul className="record-list">{day.tasks.map(item=><li key={item.id}><input aria-label={'Završen zadatak '+item.text} type="checkbox" checked={item.done} onChange={e=>dayEdit({tasks:day.tasks.map(task=>task.id===item.id?{...task,done:e.target.checked}:task)})}/><input className={item.done?'completed':''} aria-label="Tekst zadatka" value={item.text} onChange={e=>dayEdit({tasks:day.tasks.map(task=>task.id===item.id?{...task,text:e.target.value}:task)})}/><Delete label="Obriši zadatak" onClick={()=>dayEdit({tasks:day.tasks.filter(task=>task.id!==item.id)})}/></li>)}</ul></section>
    <section className="panel"><h2>Kraj dana</h2><p>Kako ocenjuješ svoj dan?</p><div className="rating">{[1,2,3,4,5].map(value=><button className={'chip '+(day.rating===value?'selected':'')} key={value} aria-pressed={day.rating===value} onClick={()=>dayEdit({rating:day.rating===value?0:value})}>{value}</button>)}</div></section></div>}
    {active==='Trening'&&<div className="daily-grid"><section className="panel"><h2>Današnji trening</h2>
      <form className="field-grid workout-form" onSubmit={e=>submit(e,form=>{const text=textValue(form,'name');if(!text)return false;dayEdit({workout:[...day.workout,{id:uid(),text,done:false,sets:textValue(form,'sets'),weight:textValue(form,'weight')}]});return true})}><label>Vežba<input name="name" required/></label><label>Serije i ponavljanja<input name="sets" placeholder="3 × 10"/></label><label>Kilaža (kg)<input type="number" min="0" step="any" name="weight"/></label><button className="btn primary"><Plus size={16}/> Dodaj vežbu</button></form>
      <ul className="record-list">{day.workout.map(item=><li key={item.id}><input type="checkbox" aria-label={'Završena vežba '+item.text} checked={item.done} onChange={e=>dayEdit({workout:day.workout.map(row=>row.id===item.id?{...row,done:e.target.checked}:row)})}/><span className={item.done?'completed':''}>{[item.text,item.sets,item.weight&&item.weight+' kg'].filter(Boolean).join(' · ')}</span><Delete label="Obriši vežbu" onClick={()=>dayEdit({workout:day.workout.filter(row=>row.id!==item.id)})}/></li>)}</ul>
      <button className="btn secondary" disabled={!previous} onClick={()=>dayEdit({workout:[...day.workout,...(previous?.[1].workout??[]).map(item=>({...item,id:uid(),done:false}))]})}>Ponovi poslednji trening</button>
    </section><section className="panel"><h2>Ova nedelja</h2><ul className="record-list">{week.map((when,index)=>{const done=data.days[when]?.workout.filter(item=>item.done).length??0;return <li key={when}><button className="chip" onClick={()=>setDate(when)}>{days[index]} · {when.slice(8)}.</button> {done} završenih vežbi</li>})}</ul></section></div>}
    {active==='Navike'&&<section className="panel"><h2>Navike ove nedelje</h2><form className="add-line habit-form" onSubmit={e=>submit(e,form=>{const name=textValue(form,'name');if(!name)return false;save({habits:[...data.habits,{id:uid(),name,days:{}}]});return true})}><input name="name" aria-label="Nova navika" placeholder="Nova navika" required/><button className="btn primary"><Plus size={16}/> Dodaj</button></form>
      {data.habits.length===0?<p>Dodaj naviku koju želiš da pratiš.</p>:<div className="table-scroll"><table className="habit-table"><thead><tr><th>Navika</th>{days.map(name=><th key={name}>{name}</th>)}<th>Ukupno</th><th aria-label="Radnje"/></tr></thead><tbody>{data.habits.map(habit=><tr key={habit.id}><th>{habit.name}</th>{week.map((when,index)=><td key={when}><input type="checkbox" aria-label={habit.name+' · '+days[index]} checked={!!habit.days[when]} onChange={e=>save({habits:data.habits.map(row=>row.id===habit.id?{...row,days:{...row.days,[when]:e.target.checked}}:row)})}/></td>)}<td>{week.filter(when=>habit.days[when]).length}/7</td><td><Delete label={'Obriši naviku '+habit.name} onClick={()=>save({habits:data.habits.filter(row=>row.id!==habit.id)})}/></td></tr>)}</tbody></table></div>}</section>}
    {active==='Novac'&&<><div className="money-strip">{[['Prihod',income],['Troškovi',expenses],['Preostalo',income-expenses]].map(([label,amount])=><div className="panel" key={label}><small>{label}</small><strong>{money(Number(amount),data.currency)}</strong></div>)}</div>
    <div className="daily-grid"><section className="panel"><h2>Upiši transakciju</h2><form className="field-grid" onSubmit={e=>submit(e,form=>{const name=textValue(form,'name');const amount=Number(form.get('amount'));if(!name||!Number.isFinite(amount)||amount<=0)return false;save({transactions:[...data.transactions,{id:uid(),type:form.get('type')==='in'?'in':'out',name,category:textValue(form,'category')||'Ostalo',date,amount}]});return true})}>
      <label>Vrsta<select name="type"><option value="out">Trošak</option><option value="in">Prihod</option></select></label><label>Iznos<input name="amount" type="number" min=".01" step="any" required/></label><label>Stavka<input name="name" required/></label><label>Kategorija<input name="category" placeholder="Ostalo"/></label><button className="btn primary"><Plus size={16}/> Dodaj</button>
    </form><ul className="record-list">{[...transactions].sort((a,b)=>b.date.localeCompare(a.date)).map(item=><li key={item.id}><span>{item.date.slice(8)}. · {item.name} · {item.category}</span><strong>{item.type==='in'?'+':'−'}{money(item.amount,data.currency)}</strong><Delete label={'Obriši '+item.name} onClick={()=>save({transactions:data.transactions.filter(row=>row.id!==item.id)})}/></li>)}</ul></section>
    <section className="panel"><h2>Gde ide novac</h2>{Object.keys(categories).length?<dl className="results">{Object.entries(categories).map(([name,value])=><div key={name}><dt>{name}</dt><dd>{money(value,data.currency)}</dd></div>)}</dl>:<p>Raspodela se prikazuje kada upišeš troškove za izabrani mesec.</p>}
      <h2>Cilj štednje</h2><div className="field-grid"><label>Cilj<input type="number" min="0" step="any" value={data.target||''} onChange={e=>save({target:Math.max(0,Number(e.target.value))})}/></label><label>Ušteđeno<input type="number" min="0" step="any" value={data.savings||''} onChange={e=>save({savings:Math.max(0,Number(e.target.value))})}/></label></div>
      <progress aria-label="Napredak štednje" value={data.target?Math.min(100,data.savings/data.target*100):0} max={100}/>
      <label>Valuta<select value={data.currency} onChange={e=>save({currency:e.target.value})}><option>RSD</option><option>EUR</option><option>KM</option></select></label></section></div></>}
    <p className="note" role="status">{notice||'Podaci se automatski čuvaju u ovom pregledaču.'}</p>
  </main>
}
