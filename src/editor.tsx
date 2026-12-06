import { useRef, useState, type CSSProperties } from 'react'
import { ArrowDown, ArrowUp, Check, ChevronDown, Download, Maximize, Minimize, Plus, Printer, RotateCcw, RotateCw, Trash2 } from 'lucide-react'
import { accents, catalog, days, examples, fonts, formats, grid, library, modules, newPlanner, savePlanner, type Block, type Planner } from './model'

type UpdateBlock = (change: Partial<Block>) => void

function Chart({block}: {block:Block}) {
  const colors = ['#D4AF37','#8A742A','#EED584','#564A28','#A08B4F','#DBC995']
  if (block.kind === 'napredak') return <div className="chart">{block.rows.map((row,i) => {
    const progress = Number(row[2]) > 0 ? Math.min(100,Math.max(0,Number(row[1])/Number(row[2])*100 || 0)) : 0
    return <div key={i}><span>{row[0] || 'Cilj '+(i+1)} · {Math.round(progress)}%</span><progress value={progress} max={100}/></div>
  })}</div>
  const values = block.rows.map(row=>Math.max(0,Number(row[1]) || 0))
  const total = values.reduce((sum,n)=>sum+n,0)
  let angle=0
  const stops=values.map((value,index)=>{
    const start=angle
    angle+=total ? value/total*360 : 0
    return colors[index%colors.length]+' '+start+'deg '+angle+'deg'
  })
  return <div className="pie-wrap"><div className="pie" aria-label="Grafikon podele" style={{background:total ? 'conic-gradient('+stops.join(',')+')' : '#d6d6d6'}}/><ul>{values.map((value,i)=><li key={i}><span style={{color:colors[i%colors.length]}}>●</span> {block.rows[i][0] || 'Stavka '+(i+1)} · {total ? Math.round(value/total*100) : 0}%</li>)}</ul></div>
}

function EditableBlock({block,index,count,update,move,remove}: {block:Block;index:number;count:number;update:UpdateBlock;move:(direction:number)=>void;remove:()=>void}) {
  const [month,setMonth]=useState(new Date().toISOString().slice(0,7))
  function arrangeCalendar(value:string) {
    setMonth(value)
    if(!value) return
    const [year,m]=value.split('-').map(Number)
    const offset=(new Date(year,m-1,1).getDay()+6)%7
    const count=new Date(year,m,0).getDate()
    update({columns:days,rows:Array.from({length:Math.ceil((count+offset)/7)},(_,row)=>days.map((_,column)=>{
      const date=row*7+column-offset+1
      return date>0 && date<=count ? String(date) : ''
    }))})
  }
  function setCell(r:number,c:number,value:string) {
    update({rows:block.rows.map((row,i)=>i===r ? row.map((cell,j)=>j===c ? value : cell) : row)})
  }
  function removeColumn(column:number) {
    update({columns:block.columns.filter((_,i)=>i!==column),rows:block.rows.map(row=>row.filter((_,i)=>i!==column))})
  }
  const tabular = !['beleške','zadaci'].includes(block.kind)
  const wide = block.columns.length>18
  const colsPerPage=wide ? 17 : block.columns.length-1
  const groupCount=wide ? Math.ceil((block.columns.length-1)/colsPerPage) : 1
  return <section className={'paper-block '+(block.half?'half':'')}>
    <div className="block-head">
      <input className="sheet-title" aria-label={'Naziv dela '+(index+1)} value={block.title} onChange={e=>update({title:e.target.value})}/>
      <details className="section-options no-export"><summary aria-label="Opcije dela"><ChevronDown size={16}/></summary><div>
        <button onClick={()=>update({half:!block.half})}>{block.half?'Cela širina':'Pola širine'}</button>
        {block.title.toLowerCase().includes('kalendar') && <label>Mesec <input type="month" value={month} onChange={e=>arrangeCalendar(e.target.value)}/></label>}
        <button disabled={index===0} onClick={()=>move(-1)}><ArrowUp size={14}/> Pomeri gore</button>
        <button disabled={index===count-1} onClick={()=>move(1)}><ArrowDown size={14}/> Pomeri dole</button>
        <button className="danger" onClick={remove}><Trash2 size={14}/> Obriši deo</button>
      </div></details>
    </div>
    {Array.from({length:groupCount},(_,group)=>{
      const visible=wide ? [0,...Array.from({length:Math.min(colsPerPage,block.columns.length-1-group*colsPerPage)},(_,i)=>1+group*colsPerPage+i)] : block.columns.map((_,i)=>i)
      return <div className="table-scroll paper-table" key={group}><table>
        {tabular && <thead><tr>{visible.map(c=><th key={c} style={block.kind==='kružići' && c===0 ? {width:'27%'} : undefined}><input aria-label={'Naziv kolone '+(c+1)} value={block.columns[c]} onChange={e=>update({columns:block.columns.map((col,i)=>i===c?e.target.value:col)})}/>{block.columns.length>1 && <button className="x no-export" aria-label={'Obriši kolonu '+(c+1)} onClick={()=>removeColumn(c)}>×</button>}</th>)}<th className="row-remove no-export"/></tr></thead>}
        <tbody>{block.rows.map((row,r)=><tr key={r}>{visible.map(c=><td key={c}>{(block.kind==='zadaci' && c===0)||(block.kind==='kružići' && c>0) ? <input type="checkbox" aria-label={block.columns[c]+' · red '+(r+1)} checked={row[c]==='✓'} onChange={e=>setCell(r,c,e.target.checked?'✓':'')}/> :
          <textarea rows={Math.max(1,row[c].split('\n').length)} aria-label={'Red '+(r+1)+', '+block.columns[c]} value={row[c]} onChange={e=>setCell(r,c,e.target.value)}/>}</td>)}<td className="row-remove no-export"><button className="x" aria-label={'Obriši red '+(r+1)} onClick={()=>update({rows:block.rows.filter((_,i)=>i!==r)})}>×</button></td></tr>)}</tbody>
      </table></div>
    })}
    {(block.kind==='podela'||block.kind==='napredak') && <Chart block={block}/>}
    <div className="block-actions no-export"><button onClick={()=>update({rows:[...block.rows,block.columns.map(()=>'')]})}><Plus size={13}/> Red</button>
      {tabular && <button onClick={()=>update({columns:[...block.columns,'Kolona '+(block.columns.length+1)],rows:block.rows.map(row=>[...row,''])})}><Plus size={13}/> Kolona</button>}</div>
  </section>
}

function renderForPrint(source: HTMLElement) {
  const page=source.cloneNode(true) as HTMLElement
  page.querySelectorAll('.no-export').forEach(element=>element.remove())
  const oldFields=source.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input,textarea')
  const values=[...oldFields].filter(field=>!field.closest('.no-export'))
  page.querySelectorAll('input,textarea').forEach((field,index)=>{
    const old=values[index]
    const label=document.createElement(old instanceof HTMLTextAreaElement?'div':'span')
    label.className=old.type==='checkbox'?'export-check':'export-value'
    label.textContent=old instanceof HTMLInputElement && old.type==='checkbox' ? (old.checked?'✓':'○') : old.value
    field.replaceWith(label)
  })
  page.removeAttribute('id')
  page.classList.add('export-sheet')
  return page
}

export function Editor() {
  const params=new URLSearchParams(location.search)
  const [plan,setPlan]=useState(()=>library().find(item=>item.id===params.get('id')) ?? newPlanner(catalog.find(item=>item.id===params.get('sablon')) ?? (params.has('id')?examples.at(-1):examples[0])))
  const [history,setHistory]=useState<Planner[]>([])
  const [redo,setRedo]=useState<Planner[]>([])
  const [status,setStatus]=useState('')
  const [part,setPart]=useState(Object.keys(modules)[0])
  const [fullscreen,setFullscreen]=useState(false)
  const [zoom,setZoom]=useState(100)
  const paperRef=useRef<HTMLDivElement>(null)
  function store(next:Planner) {
    const updated={...next,updated:Date.now()}
    setPlan(updated)
    const saved=savePlanner(updated)
    setStatus(saved?'Sačuvano u biblioteci':'Pregledač nije sačuvao izmene')
    if (saved) window.history.replaceState(null,'','/napravi?id='+updated.id)
  }
  function edit(change:Partial<Planner>) {
    setHistory(previous=>[...previous.slice(-99),plan])
    setRedo([])
    store({...plan,...change})
  }
  function step(forward:boolean) {
    const source=forward?redo:history
    const next=source.at(-1)
    if(!next) return
    if(forward){setHistory([...history,plan]);setRedo(redo.slice(0,-1))}
    else {setRedo([...redo,plan]);setHistory(history.slice(0,-1))}
    store(next)
  }
  function blockAt(index:number,change:Partial<Block>) {
    edit({blocks:plan.blocks.map((block,i)=>i===index?{...block,...change}:block)})
  }
  function move(index:number,direction:number) {
    const blocks=[...plan.blocks]
    const target=index+direction
    if(target<0||target>=blocks.length) return
    ;[blocks[index],blocks[target]]=[blocks[target],blocks[index]]
    edit({blocks})
  }
  const dimensions=formats[plan.format]
  const [width,height]=plan.landscape?[dimensions[1],dimensions[0]]:dimensions
  async function exportPDF() {
    if(!paperRef.current) return
    const page=renderForPrint(paperRef.current)
    const stage=document.createElement('div')
    stage.className='export-stage'
    page.style.width=width+'mm'
    stage.append(page)
    document.body.append(stage)
    setStatus('Pripremam PDF…')
    try {
      const [{default:html2canvas},{jsPDF}]=await Promise.all([import('html2canvas'),import('jspdf')])
      const canvas=await html2canvas(page,{scale:Math.min(2,4000/page.offsetWidth,12000/page.offsetHeight),backgroundColor:plan.economy?'#ffffff':plan.paper})
      const pdf=new jsPDF({orientation:plan.landscape?'landscape':'portrait',unit:'mm',format:[width,height],compress:true})
      const ratio=canvas.width/width
      const pxPerPage=Math.floor(height*ratio)
      const pageRect=page.getBoundingClientRect()
      const cuts=[...page.querySelectorAll('tr,.paper-block,.paper-intro')].map(item=>Math.round((item.getBoundingClientRect().bottom-pageRect.top)*canvas.width/pageRect.width)).sort((a,b)=>a-b)
      let offset=0
      while(offset<canvas.height) {
        const limit=Math.min(canvas.height,offset+pxPerPage)
        const end=limit<canvas.height ? cuts.findLast(cut=>cut<=limit && cut>offset+pxPerPage*.65) ?? limit : limit
        const slice=document.createElement('canvas')
        slice.width=canvas.width
        slice.height=end-offset
        const context=slice.getContext('2d')
        if(!context) throw new Error('canvas')
        context.drawImage(canvas,0,offset,canvas.width,slice.height,0,0,canvas.width,slice.height)
        if(offset>0) pdf.addPage([width,height],plan.landscape?'landscape':'portrait')
        pdf.setFillColor(plan.economy?'#ffffff':plan.paper)
        pdf.rect(0,0,width,height,'F')
        pdf.addImage(slice,'PNG',0,0,width,slice.height/ratio,undefined,'FAST')
        offset=end
      }
      pdf.save((plan.name.trim()||'Planer')+'.pdf')
      setStatus('PDF je preuzet')
    } catch {setStatus('PDF nije napravljen. Pokušaj preko štampe.')}
    finally {stage.remove()}
  }
  function print() {
    if(!paperRef.current) return
    const page=renderForPrint(paperRef.current)
    const stage=document.createElement('div')
    stage.id='print-stage'
    const style=document.createElement('style')
    style.textContent='@page { size: '+width+'mm '+height+'mm; margin: 8mm; }'
    stage.append(style,page)
    document.body.append(stage)
    try {window.print()} finally {stage.remove()}
  }
  const paperStyle={ '--paper':plan.economy?'#ffffff':plan.paper,'--ink':plan.economy?'#202128':plan.ink,'--accent':plan.economy?'#202128':plan.accent, fontFamily:plan.font,fontSize:plan.size, '--paper-width':width*2.65+'px','--paper-min':height*2.65+'px'} as CSSProperties
  return <main className="wrap page-pad">
    <div className="page-heading"><h1>Napravi svoj planer</h1><p>Složi delove, ispiši svoj plan i ponesi ga na papir ili tablet.</p></div>
    <div className={'editor-grid '+(fullscreen?'full-editor':'')}>
      <aside className="panel editor-settings">
        <h2>Podešavanja</h2>
        <label>Kreni od primera<select aria-label="Kreni od primera" value="" onChange={e=>{const template=catalog.find(item=>item.id===e.target.value);if(template){const next=newPlanner(template);setHistory([]);setRedo([]);store(next)}}}><option value="" disabled>Izaberi šablon</option>{catalog.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        <div className="field-grid"><label>Format<select aria-label="Format" value={plan.format} onChange={e=>edit({format:e.target.value as Planner['format']})}>{Object.keys(formats).map(f=><option key={f}>{f}</option>)}</select></label>
        <label>Položaj<select aria-label="Položaj" value={plan.landscape?'p':'u'} onChange={e=>edit({landscape:e.target.value==='p'})}><option value="u">Uspravno</option><option value="p">Položeno</option></select></label></div>
        <div className="color-grid">{([['paper','Papir'],['ink','Tekst'],['accent','Detalji']] as const).map(([key,label])=><label key={key}>{label}<input type="color" value={plan[key]} onChange={e=>edit({[key]:e.target.value})}/></label>)}</div>
        <div className="swatches">{accents.map(color=><button type="button" key={color} style={{background:color}} aria-label={'Boja detalja '+color} aria-pressed={plan.accent===color} onClick={()=>edit({accent:color})}>{plan.accent===color&&<Check size={12}/>}</button>)}</div>
        <div className="field-grid"><label>Font<select aria-label="Font" value={plan.font} onChange={e=>edit({font:e.target.value})}>{fonts.map(font=><option key={font}>{font}</option>)}</select></label><label>Veličina teksta<select aria-label="Veličina teksta" value={plan.size} onChange={e=>edit({size:Number(e.target.value)})}>{[10,12,14,16,18,20,22,24].map(size=><option key={size}>{size}</option>)}</select></label></div>
        <label className="inline"><input type="checkbox" checked={plan.economy} onChange={e=>edit({economy:e.target.checked})}/> Štedi mastilo</label>
        <div className="add-part"><label>Vrsta dela<select aria-label="Vrsta dela" value={part} onChange={e=>setPart(e.target.value)}>{Object.keys(modules).map(name=><option key={name}>{name}</option>)}</select></label><button className="btn secondary" onClick={()=>edit({blocks:[...plan.blocks,modules[part]?.() ?? grid('Tabela',['Stavka'])]})}><Plus size={16}/> Dodaj deo</button></div>
      </aside>
      <div className="workspace-editor">
        <div className="toolbar"><button className="icon-btn" aria-label="Poništi izmenu" title="Poništi izmenu" disabled={!history.length} onClick={()=>step(false)}><RotateCcw size={17}/></button><button className="icon-btn" aria-label="Ponovi izmenu" title="Ponovi izmenu" disabled={!redo.length} onClick={()=>step(true)}><RotateCw size={17}/></button>
          <button className="icon-btn" aria-label={fullscreen?'Izađi iz celog ekrana':'Ceo ekran'} title={fullscreen?'Izađi iz celog ekrana':'Ceo ekran'} onClick={()=>setFullscreen(!fullscreen)}>{fullscreen?<Minimize size={17}/>:<Maximize size={17}/>}</button>
          <label className="zoom-label">Zum <select aria-label="Zum" value={zoom} onChange={e=>setZoom(Number(e.target.value))}>{[60,80,100,120,150].map(value=><option key={value} value={value}>{value}%</option>)}</select></label>
          <button className="btn secondary" onClick={()=>store(plan)}>Sačuvaj</button><button className="btn secondary" onClick={print}><Printer size={16}/> Štampaj</button><button className="btn primary" onClick={exportPDF}><Download size={16}/> PDF</button>
        </div>
        <p className="save-status" role="status">{status || 'Izmene se automatski čuvaju u ovom pregledaču.'}</p>
        <div className="canvas"><div style={{zoom:zoom/100}}><div className="paper" style={paperStyle} ref={paperRef}>
          <div className="paper-intro"><input aria-label="Naslov planera" value={plan.name} onChange={e=>edit({name:e.target.value})}/><input aria-label="Podnaslov planera" placeholder="Dodaj podnaslov" value={plan.subtitle} onChange={e=>edit({subtitle:e.target.value})}/></div>
          <div className="paper-blocks">{plan.blocks.map((block,index)=><EditableBlock key={block.id} block={block} index={index} count={plan.blocks.length} update={change=>blockAt(index,change)} move={direction=>move(index,direction)} remove={()=>edit({blocks:plan.blocks.filter((_,i)=>i!==index)})}/>)}</div>
          {!plan.blocks.length && <p className="no-export">Dodaj deo da započneš.</p>}
        </div></div></div>
      </div>
    </div>
  </main>
}
