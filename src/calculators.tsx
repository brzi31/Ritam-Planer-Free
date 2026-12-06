import { useState } from 'react'
import { AlarmClock, Banknote, Calculator, Coffee, Dumbbell, Flame, Footprints, Hourglass, Percent, PiggyBank, Smartphone, TrendingUp } from 'lucide-react'
import { read, write } from './model'

const nf=new Intl.NumberFormat('sr-Latn-RS',{maximumFractionDigits:2})
const fmt=(value:number)=>nf.format(value)
type Values=Record<string,string>
type Field={key:string,label:string,value:string,type?:string,options?:[string,string][],min?:number,max?:number,when?:(values:Values)=>boolean}
type Result=string[][]
type Definition={id:string,title:string,description:string,icon:typeof Calculator,fields:Field[],run:(n:(key:string)=>number,v:Values,money:(n:number)=>string)=>Result}
const num=(key:string,label:string,value:number,min=0,max?:number):Field=>({key,label,value:String(value),min,max})
const select=(key:string,label:string,value:string,options:[string,string][]):Field=>({key,label,value,options})
const gender=select('sex','Pol','m',[['m','Muški'],['f','Ženski']])
const annual=(rate:number)=>rate/1200
const growth=(rate:number,months:number)=>Math.pow(1+rate,months)
const annuity=(rate:number,months:number)=>rate===0?months:(growth(rate,months)-1)/rate
const duration=(seconds:number) => {
  const total=Math.round(seconds)
  const m=Math.floor(total/60)%60
  const s=total%60
  return total>=3600?Math.floor(total/3600)+':'+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0'):m+':'+String(s).padStart(2,'0')
}
const clock=(minutes:number)=>{
  const value=((minutes%1440)+1440)%1440
  return String(Math.floor(value/60)).padStart(2,'0')+':'+String(value%60).padStart(2,'0')
}
function adjustBudget(values:Values,changed:string) {
  const keys=['need','want','save']
  const other=keys.filter(key=>key!==changed)
  const balance=100-Number(values[changed])
  const previous=Number(values[other[0]])+Number(values[other[1]])
  const share=Math.round(balance*(previous ? Number(values[other[0]])/previous : .5))
  return {...values,[other[0]]:String(share),[other[1]]:String(balance-share)}
}

export const calculators:Definition[]=[
  {id:'kalorije',title:'Kalorije i cilj',description:'Proceni dnevnu potrošnju i unos za svoj cilj.',icon:Flame,
    fields:[gender,num('age','Godine',28,18,110),num('height','Visina (cm)',175,80,260),num('mass','Težina (kg)',75,25,400),select('activity','Kretanje','1.55',[['1.2','Uglavnom sedim'],['1.375','Lagana aktivnost'],['1.55','Umerena aktivnost'],['1.725','Visoka aktivnost'],['1.9','Vrlo visoka aktivnost']]),select('goal','Cilj','0',[['-400','Mršavljenje'],['0','Održavanje'],['300','Masa']]),num('intake','Planirani unos (kcal)',0,0)],
    run:n=>{const bmr=10*n('mass')+6.25*n('height')-5*n('age')+n('constant');const maintenance=bmr*n('activity');const target=maintenance+n('goal');const effective=n('intake')||target;return [['Bazalna potrošnja',fmt(Math.round(bmr))+' kcal'],['Održavanje',fmt(Math.round(maintenance))+' kcal'],['Ciljni unos',fmt(Math.round(target))+' kcal'],['Planirana razlika',fmt(Math.round(effective-maintenance))+' kcal / dan']] }},
  {id:'telefon',title:'Vreme na telefonu',description:'Pretvori vreme pred ekranom u dane i godine.',icon:Smartphone,
    fields:[num('hours','Sati dnevno',4,0,16),num('age','Imam godina',28,1,120),num('start','Telefon koristim od (godine)',12,0,120),num('less','Smanjujem za (sati dnevno)',1,0,16)],
    run:n=>n('start')>n('age')?[['Proveri godine','Početna starost mora biti manja ili jednaka trenutnoj.']]:[['Vreme od početka korišćenja',fmt((n('age')-n('start'))*n('hours')/24)+' godina'],['Ukupna procena do 80. godine',fmt(Math.max(0,80-n('start'))*n('hours')/24)+' godina'],['Ušteda od danas do 80. godine',fmt(Math.max(0,80-n('age'))*Math.min(n('hours'),n('less'))/24)+' godina']]},
  {id:'san',title:'Kad da legnem',description:'Izračunaj okvirne termine na osnovu ciklusa sna.',icon:AlarmClock,
    fields:[select('mode','Znam kada','wake',[['wake','Ustajem'],['sleep','Ležem']]),{key:'time',label:'Vreme',value:'07:00',type:'time'},num('fall','Uspavljivanje (min)',15,0,180),num('cycle','Trajanje ciklusa (min)',90,30,180)],
    run:(n,v)=>{const [h,m]=v.time.split(':').map(Number);return [6,5,4,3].map(c=>[c+' ciklusa · '+fmt(c*n('cycle')/60)+' h sna',clock(h*60+m+(v.mode==='wake'?-1:1)*(n('fall')+c*n('cycle')))])}},
  {id:'snaga',title:'Napredak u snazi',description:'Proceni maksimum i napravi plan opterećenja.',icon:Dumbbell,
    fields:[num('weight','Kilaža u seriji (kg)',60,1),num('reps','Ponavljanja',8,1,12),num('start','Početak (kg)',60,0),num('goal','Cilj (kg)',75,0),num('step','Nedeljna promena (kg)',2.5,.01),select('deload','Lakša četvrta nedelja','0',[['0','Ne'],['1','Da']])],
    run:n=>{const result=[['Procenjeni maksimum',fmt(n('weight')*(n('reps')===1?1:1+n('reps')/30))+' kg']];const sign=Math.sign(n('goal')-n('start'));const increments=Math.ceil(Math.abs(n('goal')-n('start'))/n('step'));let weight=n('start');let week=1;let advanced=0;while(advanced<Math.min(52,increments)){if(n('deload')&&week%4===0){result.push(['Nedelja '+week,fmt(weight*.85)+' kg · lakša'])}else{advanced++;weight=advanced===increments?n('goal'):weight+sign*n('step');result.push(['Nedelja '+week,fmt(weight)+' kg'])}week++} if(increments>52)result.push(['Preostali koraci do cilja',fmt(increments-52)]);return result}},
  {id:'mast',title:'Procenat masti',description:'Proceni sastav tela na osnovu obima i visine.',icon:Percent,
    fields:[gender,num('height','Visina (cm)',175,80,260),num('weight','Težina (kg)',75,25,400),num('neck','Vrat (cm)',38,15,100),num('waist','Struk (cm)',85,25,250),{...num('hips','Kukovi (cm)',98,30,260),when:v=>v.sex==='f'},num('goal','Ciljni procenat masti',20,1,70)],
    run:(n,v)=>{const f=v.sex==='f';const diff=(n('waist')+(f?n('hips'):0)-n('neck'))/2.54;if(diff<=0)return [['Proveri obime','Unesi stvarne mere.']];const height=n('height')/2.54;const fat=f?163.205*Math.log10(diff)-97.684*Math.log10(height)-78.387:86.01*Math.log10(diff)-70.041*Math.log10(height)+36.76;if(fat<0||fat>=100)return [['Proveri obime','Mere su izvan opsega formule.']];return [['Procenat masti',fmt(fat)+'%'],['Nemasna masa',fmt(n('weight')*(1-fat/100))+' kg'],['Težina pri ciljnom procentu',fmt(n('weight')*(1-fat/100)/(1-n('goal')/100))+' kg']]}},
  {id:'trcanje',title:'Tempo trčanja',description:'Dobij tempo po kilometru i procene za duže staze.',icon:Footprints,
    fields:[num('km','Dužina (km)',5,.01),num('h','Sati',0),num('m','Minuti',28,0,59),num('s','Sekunde',0,0,59)],
    run:n=>{const time=n('h')*3600+n('m')*60+n('s');if(!time)return [['Vreme trčanja','Unesi vreme veće od nule.']];return [['Tempo',duration(time/n('km'))+' min/km'],['Brzina',fmt(n('km')*3600/time)+' km/h'],...[5,10,21.0975,42.195].map(km=>[fmt(km)+' km',duration(time*Math.pow(km/n('km'),1.06))])]}},
  {id:'stednja',title:'Cilj štednje',description:'Saznaj koliko treba da odvajaš svakog meseca.',icon:PiggyBank,
    fields:[{key:'name',label:'Štedim za',type:'text',value:'Rezerva'},num('goal','Ciljni iznos',120000),num('initial','Već imam',15000),num('months','Broj meseci',12,1,1200),num('rate','Godišnja kamata (%)',0,0,100)],
    run:(n,v,m)=>{const r=annual(n('rate'));return [[v.name||'Cilj',m(n('goal'))],['Potrebna mesečna uplata',m(Math.max(0,(n('goal')-n('initial')*growth(r,n('months')))/annuity(r,n('months'))))]]}},
  {id:'investiranje',title:'Investiranje',description:'Proceni rast početnog iznosa i mesečnih uplata.',icon:TrendingUp,
    fields:[num('initial','Početni iznos',10000),num('deposit','Mesečna uplata',5000),num('years','Godine',10,0,100),num('rate','Godišnji prinos (%)',5,-100,100)],
    run:(n,_,m)=>{const months=n('years')*12;const r=annual(n('rate'));const paid=n('initial')+n('deposit')*months;const total=n('initial')*growth(r,months)+n('deposit')*annuity(r,months);return [['Ukupno uplaćeno',m(paid)],['Procenjena vrednost',m(total)],['Promena vrednosti',m(total-paid)]]}},
  {id:'dug',title:'Otplata duga',description:'Izračunaj trajanje otplate, potrebnu ratu i kamatu.',icon:Banknote,
    fields:[num('balance','Glavnica',100000),num('rate','Godišnja kamata (%)',8,0,100),select('mode','Računam prema','payment',[['payment','Mesečnoj rati'],['months','Roku otplate']]),{...num('payment','Mesečna rata',10000,.01),when:v=>v.mode==='payment'},{...num('months','Rok otplate (meseci)',12,1,1200),when:v=>v.mode==='months'}],
    run:(n,v,m)=>{const principal=n('balance');const r=annual(n('rate'));if(!principal)return [['Ukupno za otplatu',m(0)]];let months=n('months');let payment=n('payment');let total:number;if(v.mode==='payment'){if(payment<=principal*r)return [['Rata je preniska','Rata mora da premaši mesečnu kamatu od '+m(principal*r)+'.']];months=Math.ceil((r===0?principal/payment:-Math.log1p(-principal*r/payment)/Math.log1p(r))-1e-10);const left=Math.max(0,principal*growth(r,months-1)-payment*annuity(r,months-1));total=(months-1)*payment+left*(1+r)}else{months=Math.ceil(months);payment=principal*growth(r,months)/annuity(r,months);total=payment*months}return [['Trajanje',fmt(months)+' meseci'],['Mesečna rata',m(Math.min(payment,total))],['Ukupna kamata',m(Math.max(0,total-principal))],['Ukupno za otplatu',m(total)]]}},
  {id:'navika',title:'Cena navike',description:'Pretvori mali redovni trošak u godišnji iznos.',icon:Coffee,
    fields:[{key:'name',label:'Navika',type:'text',value:'Kafa'},num('price','Cena jednom',250),num('count','Koliko puta',1),select('period','Učestalost','365',[['365','Dnevno'],['52','Nedeljno'],['12','Mesečno']])],
    run:(n,v,m)=>{const total=n('price')*n('count')*n('period');return [[(v.name||'Navika')+' mesečno',m(total/12)],['Godišnje',m(total)],['Za pet godina',m(total*5)]]}},
  {id:'budzet',title:'Budžet 50/30/20',description:'Podeli mesečni prihod na potrebe, želje i štednju.',icon:Calculator,
    fields:[num('income','Mesečni prihod',100000),...([['need','Potrebe',50],['want','Želje',30],['save','Štednja',20]] as const).map(([key,label,value])=>({...num(key,label,value,0,100),type:'range'}))],
    run:(n,_,m)=>[['Za potrebe',m(n('income')*n('need')/100)],['Za želje',m(n('income')*n('want')/100)],['Za štednju',m(n('income')*n('save')/100)]]},
  {id:'satnica',title:'Cena sata rada',description:'Nađi cenu sata prema neto cilju i naplativim satima.',icon:Hourglass,
    fields:[num('net','Željeni neto iznos mesečno',100000),num('cost','Troškovi posla mesečno',10000),num('tax','Porezi i doprinosi (%)',20,0,99),num('hours','Radni sati nedeljno',40,1,168),num('leave','Nedelja odmora godišnje',4,0,51),num('bill','Naplativi sati (%)',65,1,100),num('project','Sati za projekat',12)],
    run:(n,_,m)=>{const hours=(52-n('leave'))*n('hours')*n('bill')/100;const hourly=(n('net')/(1-n('tax')/100)+n('cost'))*12/hours;return [['Naplativi sati godišnje',fmt(hours)],['Cena sata',m(hourly)],['Cena projekta',m(hourly*n('project'))]]}},
]

function CalculatorCard({definition:d,currency}:{definition:Definition;currency:string}) {
  const key='goldy-planer:kalkulator:'+d.id
  const [values,setValues]=useState<Values>(()=>read(key,Object.fromEntries(d.fields.map(f=>[f.key,f.value]))))
  const n=(key:string)=>key==='constant'?(values.sex==='f'?-161:5):Number(values[key])
  const money=(value:number)=>fmt(value)+' '+currency
  function change(field:string,value:string) {
    let next={...values,[field]:value}
    if(d.id==='budzet'&&['need','want','save'].includes(field)) next=adjustBudget(next,field)
    if(d.id==='kalorije'&&field==='goal') next.intake=String(Math.max(0,Math.round((10*n('mass')+6.25*n('height')-5*n('age')+n('constant'))*n('activity')+Number(value))))
    setValues(next)
    write(key,next)
  }
  const fields=d.fields.filter(field=>!field.when||field.when(values))
  const valid=fields.every(field=>field.options||field.type==='text'||(field.type==='time'?/^\d{2}:\d{2}$/.test(values[field.key]):values[field.key]!==''&&Number.isFinite(n(field.key))&&n(field.key)>=(field.min??-Infinity)&&n(field.key)<=(field.max??Infinity)))
  const result=valid?d.run(n,values,money):[['Proveri unos','Popuni sva brojčana polja u dozvoljenom opsegu.']]
  return <article className="panel calc-card" id={d.id}><div className="item-icon"><d.icon size={21}/></div><h2>{d.title}</h2><p>{d.description}</p><div className="field-grid">
    {fields.map(field=><label key={field.key}>{field.label}{field.type==='range'&&' · '+values[field.key]+'%'}
      {field.options?<select value={values[field.key]} onChange={e=>change(field.key,e.target.value)}>{field.options.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select>:<input type={field.type??'number'} value={values[field.key]} min={field.min} max={field.max} step={field.type==='range'?1:'any'} placeholder={d.id==='kalorije'&&field.key==='intake'?'0 = preporučeni unos':undefined} onChange={e=>change(field.key,e.target.value)}/>}
    </label>)}</div>
    {d.id==='san'&&<button className="btn secondary" onClick={()=>{const now=new Date();const next={...values,mode:'sleep',time:clock(now.getHours()*60+now.getMinutes())};setValues(next);write(key,next)}}>Ležem sada</button>}
    <dl className="results" aria-live="polite">{result.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
  </article>
}
export function Calculators() {
  const [currency,setCurrency]=useState(()=>read('goldy-planer:valuta','RSD'))
  return <main className="wrap page-pad"><div className="page-heading"><h1>Kalkulatori</h1><p>Izračunaj ono što ti treba za trening, novac i svakodnevne odluke.</p></div>
    <label className="currency">Valuta<select aria-label="Valuta" value={currency} onChange={e=>{setCurrency(e.target.value);write('goldy-planer:valuta',e.target.value)}}><option value="RSD">Dinar (RSD)</option><option value="EUR">Evro (EUR)</option><option value="KM">Konvertibilna marka (KM)</option></select></label>
    <div className="index-nav">{calculators.map(item=><a className="chip" key={item.id} href={'#'+item.id}>{item.title}</a>)}</div>
    <div className="calc-grid">{calculators.map(definition=><CalculatorCard key={definition.id} definition={definition} currency={currency}/>)}</div>
    <p className="note">Kalkulatori daju okvirne procene. Promena valute menja oznaku, a unete iznose možeš da upišeš u izabranoj valuti.</p>
  </main>
}
