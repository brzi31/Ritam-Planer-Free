export const uid = () => crypto.randomUUID()
export const days = ['Pon', 'Uto', 'Sre', 'Čet', 'Pet', 'Sub', 'Ned']
export const formats = { A4: [210,297], A5: [148,210], A3: [297,420], 'A2 poster': [420,594], Letter: [215.9,279.4], Tablet: [180,240] } as const
export const fonts = ['Arial', 'Georgia', 'Verdana', 'Courier New', 'Trebuchet MS']
export const accents = ['#806416', '#235ba8', '#297453', '#7445a0', '#a4386a', '#925611']
export type Kind = 'tabela' | 'zadaci' | 'beleške' | 'napredak' | 'podela' | 'kružići'
export type Block = { id: string; title: string; columns: string[]; rows: string[][]; kind: Kind; half: boolean }
export type Planner = { id: string; name: string; subtitle: string; format: keyof typeof formats; landscape: boolean; ink: string; paper: string; accent: string; font: string; size: number; blocks: Block[]; updated: number; economy: boolean }
export type Category = 'Organizacija' | 'Telo i navike' | 'Novac' | 'Učenje' | 'Lični razvoj'
export type Template = { id: string; name: string; category: Category; note: string; build: () => Block[]; landscape?: boolean }
export const grid = (title: string, columns: string[], rows: number | string[][] = 5, kind: Kind = 'tabela'): Block => ({ id: uid(), title, columns, rows: typeof rows === 'number' ? Array.from({length:rows}, () => columns.map(() => '')) : rows.map(row => columns.map((_, i) => row[i] ?? '')), kind, half:false })
const notes = (title: string, count = 4) => grid(title,['Beleška'],count,'beleške')
const checks = (title: string, values: string[] = ['', '', '', '', '']) => grid(title,['Urađeno','Stavka'],values.map(value => ['', value]),'zadaci')
const hourly = (week = false) => grid('Satnica',['Sat', ...(week ? days : ['Aktivnost'])],Array.from({length:16},(_,i)=>[String(i+6).padStart(2,'0')+':00']))
const calendar = () => grid('Kalendar meseca',days,Array.from({length:5},(_,i)=>days.map((_,j)=>i*7+j+1 <= 31 ? String(i*7+j+1) : '')))
const dots = (title:string, count:number, labels:string[]) => grid(title,['Stavka',...Array.from({length:count},(_,i)=>String(i+1))],labels.map(label=>[label]),'kružići')
const week = () => grid('Plan nedelje',['Dan','Plan','Prioritet'],days.map(day=>[day]))
const training = (title='Vežbe') => grid(title,['Vežba','Serije','Ponavljanja','Kg'])
const costs = () => grid('Troškovi',['Datum','Stavka','Kategorija','Iznos'])
const focus = () => grid('Ponavljanje',['Tema','Prvi krug','Drugi krug','Treći krug'])
const make = (id:string,name:string,category:Category,note:string,build:()=>Block[],landscape=false):Template => ({id,name,category,note,build,landscape})
export const templates = [
  make('dan','Dnevni planer','Organizacija','Satnica, prioriteti i zadaci na jednom listu.',()=>[checks('Tri prioriteta',['','','']),hourly(),checks('Zadaci'),notes('Osvrt na dan')]),
  make('nedelja','Nedeljni planer','Organizacija','Rasporedi obaveze od ponedeljka do nedelje.',()=>[notes('Cilj nedelje',2),week(),notes('Prenosim u sledeću nedelju')],true),
  make('idealna','Idealna nedelja','Organizacija','Isplaniraj svaki sat u nedelji.',()=>[hourly(true)],true),
  make('mesec','Mesečni planer','Organizacija','Datumi, ciljevi i pregled meseca.',()=>[calendar(),checks('Ciljevi'),notes('Važni datumi')],true),
  make('casovi','Raspored časova','Učenje','Časovi, predavanja i važni rokovi.',()=>[grid('Časovi',['Termin',...days.slice(0,5)],8),grid('Rokovi',['Datum','Predmet','Obaveza'])],true),
  make('ucenje','Plan učenja','Učenje','Podeli gradivo i organizuj ponavljanja.',()=>[focus(),week()]),
  make('trening','Trening','Telo i navike','Vežbe, opterećenje i rezultati po nedeljama.',()=>[...['A','B','C','D'].map(letter=>training('Trening '+letter)),grid('Napredak',['Nedelja','Rezultat'],12)]),
  make('navike','Praćenje navika','Telo i navike','Označi svakodnevni napredak tokom meseca.',()=>[dots('Navike ovog meseca',31,Array(10).fill(''))],true),
  make('obroci','Plan obroka','Telo i navike','Sedam dana obroka i spisak za nabavku.',()=>[grid('Jelovnik',['Dan','Doručak','Ručak','Večera'],days.map(day=>[day])),dots('Čaše vode',8,days),checks('Spisak za kupovinu')],true),
  make('izazov','Izazov 75 dana','Telo i navike','Vodi evidenciju o pet pravila tokom 75 dana.',()=>Array.from({length:5},(_,i)=>dots('Pravilo '+(i+1),15,Array.from({length:5},(_,j)=>'Dani '+(j*15+1)+'–'+(j+1)*15))),true),
  make('merenja','Telo i merenja','Telo i navike','Dvanaest nedelja praćenja težine i obima.',()=>[grid('Merenja',['Nedelja','Kg','Grudi','Struk','Kukovi','Napomena'],Array.from({length:12},(_,i)=>[String(i+1)]))],true),
  make('budzet','Kućni budžet','Novac','Prihodi, izdaci, štednja i dugovi.',()=>[grid('Prihodi',['Izvor','Iznos']),grid('Fiksni troškovi',['Stavka','Iznos']),costs(),grid('Štednja i dug',['Stavka','Iznos'])]),
  make('stednja','Cilj štednje','Novac','Prati put do cilja kroz sto koraka.',()=>[grid('Cilj',['Za šta štedim','Ciljni iznos','Rok'],1),dots('Koraci',10,Array.from({length:10},(_,i)=>String(i*10)+'%'))]),
  make('dugovi','Otplata dugova','Novac','Evidencija dugova i mesečnih uplata.',()=>[grid('Dugovi',['Poverilac','Preostalo','Kamata','Prioritet']),grid('Uplate',['Datum','Dug','Iznos','Stanje'])]),
  make('zarada','Dodatna zarada','Novac','Uloženo vreme, naplaćeni poslovi i ideje.',()=>[grid('Poslovi',['Klijent','Posao','Sati','Prihod']),notes('Ideje'),grid('Rezultati',['Mesec','Troškovi','Zarada po satu'])]),
  make('ciljevi','Godišnji ciljevi','Lični razvoj','Pet oblasti i četiri koraka tokom godine.',()=>[grid('Ciljevi',['Oblast','Cilj','I kvartal','II kvartal','III kvartal','IV kvartal'],['Zdravlje','Posao','Odnosi','Novac','Lični razvoj'].map(area=>[area]))],true),
  make('vizija','Lična vizija','Lični razvoj','Vrednosti i planovi na tri vremenska horizonta.',()=>[notes('Za deset godina'),notes('Za tri godine'),notes('Ove godine'),notes('Moje vrednosti')]),
  make('dnevnik','Dnevnik','Lični razvoj','Pitanja za jutarnji i večernji osvrt.',()=>[notes('Čemu se danas radujem?'),notes('Šta mi je danas važno?'),notes('Šta je prošlo dobro?'),notes('Šta sam naučio/la?')]),
  make('citanje','Dnevnik čitanja','Lični razvoj','Lista knjiga, ocene i omiljene misli.',()=>[grid('Knjige',['Naslov','Autor','Početak','Kraj','Ocena'],12),notes('Misli iz knjiga')]),
  make('dani-bez','Dani bez','Lični razvoj','Prati do tri navike kojih želiš da se oslobodiš.',()=>Array.from({length:3},(_,i)=>dots('Navika '+(i+1),10,Array.from({length:10},(_,j)=>'Dani '+(j*10+1)+'–'+(j+1)*10))),true),
]
const team = () => grid('Raspored smena',['Osoba',...days],8)
export const examples = [
  make('licni','Moj dan','Organizacija','Prioriteti i satnica.',()=>[checks('Prioriteti'),hourly(),checks('Zadaci')]),
  make('mreze','Sadržaj za mreže','Organizacija','Plan objava i rezultati.',()=>[notes('Ideje'),grid('Objave',['Datum','Kanal','Tema','Status']),grid('Rezultati',['Objava','Doseg','Interakcije'])]),
  make('smene','Smene za ekipu','Organizacija','Nedeljne smene i zamene.',()=>[team(),notes('Zamene')],true),
  make('sastanak','Sastanak','Organizacija','Dnevni red i dogovori.',()=>[notes('Učesnici i datum'),notes('Teme'),grid('Odluke',['Dogovor','Zadužen','Rok'])]),
  make('projekat','Projekat','Organizacija','Rokovi, zadaci i rizici.',()=>[notes('Cilj'),grid('Zadaci',['Aktivnost','Osoba','Rok','Status']),notes('Rizici')]),
  make('put','Putovanje','Organizacija','Itinerer, prtljag i troškovi.',()=>[week(),checks('Pakovanje'),costs()]),
  make('selidba','Selidba','Organizacija','Obaveze i kontakti.',()=>[grid('Zadaci',['Šta','Ko','Do kada']),grid('Kontakti',['Ime','Telefon'])]),
  make('zur-ka','Rođendan ili žurka','Organizacija','Gosti, kupovina i budžet.',()=>[grid('Gosti',['Ime','Potvrda']),checks('Kupovina'),costs()]),
  make('rok','Ispitni rok','Učenje','Ispiti i plan učenja.',()=>[grid('Ispiti',['Datum','Predmet','Sala']),focus(),week()]),
  make('kuca','Kućni poslovi','Organizacija','Podela posla kod kuće.',()=>[grid('Obaveze',['Zadatak','Dan','Ko']),checks('Nabavka')]),
  make('trening-nedelja','Trening nedelja','Telo i navike','Četiri treninga i praćenje navika.',()=>[...['A','B','C','D'].map(letter=>training('Trening '+letter)),dots('Navike',7,['Kretanje','Odmor'])]),
  make('reset','Mesečni reset','Organizacija','Osvrt na mesec i sledeći koraci.',()=>[notes('Osvrt'),checks('Prioriteti'),dots('Navike',7,[''])]),
  make('moja-nedelja','Moja nedelja','Organizacija','Cilj i obaveze za sedam dana.',()=>[notes('Cilj'),week()]),
  make('nedelja-sati','Nedelja po satima','Organizacija','Sedam dana, raspored po satima.',()=>[hourly(true)],true),
  make('moj-mesec','Moj mesec','Organizacija','Kalendar i planovi.',()=>[calendar(),notes('Ciljevi')],true),
  make('prazno','Prazan list','Organizacija','Dodaj delove koje želiš.',()=>[]),
]
const filled = (id:string,name:string,category:Category,note:string,build:()=>Block[]) => make(id,name,category,note,build)
export const presets = [
  filled('pocetnik','Početnički trening','Telo i navike','Tri treninga uz dan odmora između.',()=>[grid('Tri puta nedeljno',['Vežba','Serije','Ponavljanja'],[['Čučanj uz klupu','3','8'],['Veslanje gumom','3','10'],['Potisak bučicama','2','8'],['Mrtva buba','2','8 po strani']])]),
  filled('gornji','Gornji i donji deo','Telo i navike','Četiri dana treninga u dve grupe.',()=>[grid('Gornji deo',['Vežba','Serije','Ponavljanja'],[['Potisak bučicama','3','10'],['Veslanje na sajli','3','12']]),grid('Donji deo',['Vežba','Serije','Ponavljanja'],[['Iskorak','3','8'],['Rumunsko dizanje','3','10']])]),
  filled('bez-opreme','Trening kod kuće','Telo i navike','Vežbe sopstvenom težinom.',()=>[grid('Krug',['Vežba','Vreme'],[['Most za kukove','40 s'],['Čučanj do stolice','30 s'],['Sklek o zid','40 s'],['Plank na kolenima','20 s']])]),
  ...[
    ['sport','Navike sportiste',['Pripremi opremu','Zapiši rezultat treninga','Isplaniraj oporavak']],
    ['jutro','Jutarnja rutina',['Otvori prozor','Popij čašu vode','Zapiši prvi zadatak']],
    ['student','Studentske navike',['Pripremi materijal','Ponovi ključne pojmove','Odmori između blokova']],
    ['kontrola','Troškovi pod kontrolom',['Upiši potrošnju','Proveri stanje računa','Isplaniraj sledeću kupovinu']],
    ['mir','Vreme za odmor',['Prošetaj u tišini','Napravi pauzu od ekrana','Pročitaj nekoliko strana']],
    ['izazov-blagi','Postepeni izazov',['Primeni jednu novu naviku','Izađi u šetnju','Zapiši kratak osvrt','Pripremi plan za sutra','Odmori na vreme']],
    ['izazov-puni','Izazov doslednosti',['Planiraj aktivnosti','Vežbaj prema planu','Pripremi obroke','Odvoji vreme za čitanje','Vodi dnevnik']],
    ['cigarete','Bez cigareta',['Zapiši okidač','Zabeleži dan bez cigareta']],
    ['telefon','Manje vremena na telefonu',['Isključi nepotrebna obaveštenja','Ostavi telefon van sobe']],
    ['slatkisi','Manje slatkiša',['Isplaniraj užinu','Prati kada posegneš za slatkim']],
  ].map(([id,name,values])=>filled(id as string,name as string,'Telo i navike',(values as string[]).slice(0,2).join(' · '),()=>[dots('Praćenje',id === 'izazov-blagi' || id === 'izazov-puni' ? 75 : id === 'cigarete' || id === 'telefon' || id === 'slatkisi' ? 100 : 31,values as string[])])),
  ...[
    ['fokus-dan','Dan sa fokusom',[['08:00','Rad na najvažnijem zadatku'],['13:00','Pauza za ručak'],['17:30','Šetnja']]],
    ['dan-studenta','Dan studenta',[['09:00','Predavanja'],['14:00','Ponavljanje gradiva'],['18:00','Slobodno vreme']]],
    ['vikend','Vikend reset',[['09:00','Doručak'],['11:30','Nabavka'],['18:00','Plan naredne nedelje']]],
  ].map(([id,name,rows])=>filled(id as string,name as string,'Organizacija','Primer satnice koji možeš da prilagodiš.',()=>[grid('Raspored',['Vreme','Aktivnost'],rows as string[][]),checks('Prioriteti'),notes('Osvrt')]))
]
export const catalog = [...templates,...examples,...presets]
export const newPlanner = (template: Template = examples.at(-1)!) : Planner => ({id:uid(),name:template.name === 'Prazan list' ? 'Moj planer' : template.name,subtitle:'',format:'A4',landscape:!!template.landscape,paper:'#ffffff',ink:'#202128',accent:accents[0],font:fonts[0],size:14,blocks:template.build(),updated:Date.now(),economy:false})
export const modules: Record<string,()=>Block> = {
  'Prioriteti':()=>checks('Prioriteti',['','','']), 'Raspored po satima':()=>hourly(), 'Lista za štikliranje':()=>checks('Zadaci'), 'Beleške':()=>notes('Beleške'),
  'Tabela':()=>grid('Tabela',['Stavka','Ko','Rok']), 'Raspored ekipe':team, 'Praćenje navika':()=>dots('Navike',7,['','','']),
  'Trening':()=>training(), 'Troškovi':costs, 'Ocena dana':()=>dots('Ocena dana',5,['Ocena']),
  'Polja':()=>grid('Polja',['Cilj','Rok','Budžet'],1),'Raspored po danima':week,'Nedelja po satima':()=>hourly(true),'Kalendar meseca':calendar,
  'Kružići za brojanje':()=>dots('Brojač',8,['Čaše vode']), 'Krug podele':()=>grid('Krug podele',['Kategorija','Vrednost'],4,'podela'),
  'Trake napretka':()=>grid('Napredak',['Cilj','Trenutno','Ukupno'],3,'napredak')
}
export const libraryKey = 'goldy-planer:biblioteka'
export function read<T>(key:string,fallback:T):T {
  try { const raw=localStorage.getItem(key); return raw === null ? fallback : JSON.parse(raw) as T } catch { return fallback }
}
export function write<T>(key:string,value:T) {
  try { localStorage.setItem(key,JSON.stringify(value)); return true } catch { return false }
}
export const library = () => read<Planner[]>(libraryKey,[])
export function savePlanner(plan:Planner) {
  return write(libraryKey,[plan,...library().filter(item=>item.id!==plan.id)])
}
export function download(name:string,content:Blob) {
  const url=URL.createObjectURL(content)
  const link=document.createElement('a')
  link.href=url
  link.download=name
  link.click()
  window.setTimeout(()=>URL.revokeObjectURL(url),3000)
}
export function isPlanner(value:unknown):value is Planner {
  if(!value || typeof value!=='object') return false
  const p=value as Planner
  return typeof p.id==='string' && typeof p.name==='string' && typeof p.subtitle==='string' && Object.hasOwn(formats,p.format) && typeof p.landscape==='boolean'
    && [p.ink,p.paper,p.accent].every(c=>typeof c==='string' && /^#[0-9a-f]{6}$/i.test(c)) && fonts.includes(p.font) && Number.isFinite(p.size) && p.size>=10 && p.size<=24
    && Number.isFinite(p.updated) && typeof p.economy==='boolean' && Array.isArray(p.blocks) && p.blocks.every(b=>b && typeof b.id==='string' && typeof b.title==='string' && typeof b.half==='boolean' && ['tabela','zadaci','beleške','napredak','podela','kružići'].includes(b.kind) && Array.isArray(b.columns) && Array.isArray(b.rows) && b.columns.length>0 && b.columns.every(c=>typeof c==='string') && b.rows.every(r=>Array.isArray(r) && r.length===b.columns.length && r.every(c=>typeof c==='string')))
}
