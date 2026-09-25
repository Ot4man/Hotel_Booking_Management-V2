import { useEffect, useRef, useState, type FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { BedDouble, CalendarDays, CreditCard, Download, LayoutDashboard, Plus, Users, KeyRound } from 'lucide-react'
import { active, available, day, displayDate, money, nights, rooms, sample, updateDemoNames, type Hotel, type Stay } from './hotel'
import './desk.css'

const pages = { Overview: LayoutDashboard, Reservations: CalendarDays, Rooms: BedDouble, Guests: Users, Payments: CreditCard }
type Page = keyof typeof pages
const currentPage = (): Page => {
  const route = location.hash.slice(1)
  return Object.prototype.hasOwnProperty.call(pages, route) ? route as Page : 'Overview'
}
const storageKey = 'aurora.frontdesk.mad.v1'
function load(): Hotel {
  const value = localStorage.getItem(storageKey)
  return value ? updateDemoNames(JSON.parse(value)) : sample()
}
function Booking({hotel, close, save}: {hotel: Hotel; close:()=>void; save:(s:Stay)=>void}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [start,setStart] = useState(day())
  const [end,setEnd] = useState(day(1))
  const [count,setCount] = useState(1)
  const options = rooms.filter(r=>available(hotel,r,start,end,count))
  const [choice,setChoice] = useState('')
  const room = options.find(r=>r.id===choice) ?? options[0]
  useEffect(()=>{ dialog.current?.showModal() },[])
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!room) return
    const fields = new FormData(e.currentTarget)
    save({ id:'AU-'+crypto.randomUUID().slice(0,8), guest:String(fields.get('guest')).trim(),
      email:String(fields.get('email')).trim().toLowerCase(), count, room:room.id, start,end,
      total:nights(start,end)*room.rate, status:'Confirmed', paidOn:'' })
  }
  return <dialog ref={dialog} onCancel={close} aria-labelledby="booking-title"><form onSubmit={submit}>
    <h2 id="booking-title">New reservation</h2>
    <label>Guest name<input name="guest" dir="auto" required pattern=".*\S.*" maxLength={100} autoFocus /></label>
    <label>Email address<input type="email" name="email" required /></label>
    <div className="pair"><label>Check-in<input type="date" min={day()} required value={start} onChange={e=>setStart(e.target.value)} /></label>
    <label>Check-out<input type="date" min={start} required value={end} onChange={e=>setEnd(e.target.value)} /></label></div>
    <label>Guests<select value={count} onChange={e=>setCount(Number(e.target.value))}>{[1,2,3,4].map(n=><option key={n}>{n}</option>)}</select></label>
    <label>Available room<select value={room?.id ?? ''} onChange={e=>setChoice(e.target.value)}>{!room && <option value="">No rooms available</option>}{options.map(r=><option key={r.id} value={r.id}>{r.id} · {r.name} · {money(r.rate)}/night</option>)}</select></label>
    <p>{room ? nights(start,end)+' nights · '+money(nights(start,end)*room.rate) : 'Try other dates or a smaller party.'}</p>
    <footer><button type="button" onClick={close}>Cancel</button><button className="primary-button" disabled={!room}>Confirm reservation</button></footer>
  </form></dialog>
}
function App(){
  const [hotel,setHotel] = useState(load)
  const [page,setPage] = useState(currentPage)
  const [query,search] = useState('')
  const [filter,setFilter] = useState('All')
  const [booking,book] = useState(false)
  const [message,tell] = useState('')
  useEffect(()=>{
    function route(){ setPage(currentPage()); search(''); setFilter('All') }
    window.addEventListener('hashchange',route)
    return ()=>window.removeEventListener('hashchange',route)
  },[])
  function commit(next:Hotel, feedback:string){
    try {
      const saved = localStorage.getItem(storageKey)
      const latest = saved ? updateDemoNames(JSON.parse(saved)) : null
      if (latest && JSON.stringify(hotel) !== JSON.stringify(latest)) {
        setHotel(latest)
        tell('Another tab updated the workspace. Review the latest records and try again.')
        return false
      }
      localStorage.setItem(storageKey,JSON.stringify(next))
      setHotel(next); tell(feedback); return true
    }
    catch {tell('Browser storage is unavailable. Your change could not be saved.'); return false}
  }
  function update(s:Stay,changes:Partial<Stay>,feedback:string){
    commit({...hotel,stays:hotel.stays.map(row=>row.id===s.id ? {...row,...changes} : row)},feedback)
  }
  const today=day()
  const stays=[...hotel.stays].sort((a,b)=>a.start.localeCompare(b.start))
  const occupied=stays.filter(s=>s.status==='Checked in')
  const arrivals=stays.filter(s=>s.status==='Confirmed' && s.start===today)
  const due=stays.filter(s=>!s.paidOn && s.status!=='Cancelled')
  const payments=stays.filter(s=>s.paidOn)
  const matches=(...fields:string[])=>fields.join(' ').toLowerCase().includes(query.trim().toLowerCase())
  const visible=stays.filter(s=>matches(s.guest,s.room,s.email,s.id) && (filter==='All'||filter===s.status))
  const guests=[...new Set(stays.map(s=>s.email))].map(email=>stays.filter(s=>s.email===email))
  function exportReport(){
    const quote=(v:string)=>'"'+(/^[=+@\-\t\r]/.test(v)?"'":'')+v.replace(/"/g,'""')+'"'
    const rows=[['Reference','Guest','Room','Arrival','Departure','Status','Total (DH)','Paid on'],...stays.map(s=>[s.id,s.guest,s.room,s.start,s.end,s.status,String(s.total),s.paidOn])]
    const url=URL.createObjectURL(new Blob(['\uFEFF',rows.map(row=>row.map(quote).join(',')).join('\r\n')],{type:'text/csv'}))
    const link=document.createElement('a'); link.href=url; link.download='aurora-reservations-'+today+'.csv'; link.click()
    setTimeout(()=>URL.revokeObjectURL(url),1000)
  }
  function actions(s:Stay){
    if(s.status==='Confirmed') return <>
      {s.start<=today && today<s.end && !occupied.some(o=>o.room===s.room) && <button onClick={()=>update(s,{status:'Checked in'},'Guest checked in.')}>Check in</button>}
      {!s.paidOn && <button onClick={()=>{if(confirm('Cancel the reservation for '+s.guest+'?')) update(s,{status:'Cancelled'},'Reservation cancelled.')}}>Cancel stay</button>}
    </>
    if(s.status==='Checked in') return <button onClick={()=>update(s,{status:'Completed'},'Guest checked out.')}>Check out</button>
  }
  function stayTable(rows:Stay[]){
    return <div className="scroll"><table><thead><tr>{['Guest','Room','Stay dates','Status','Total','Actions'].map(h=><th key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.map(s=><tr key={s.id}><td><strong>{s.guest}</strong><small>{s.id}</small></td><td>{s.room}</td><td>{displayDate(s.start)} – {displayDate(s.end)}</td>
        <td><span className="pill">{s.status}</span></td><td>{money(s.total)}</td><td>{actions(s)}</td></tr>)}</tbody></table>{!rows.length && <p>No matching reservations.</p>}</div>
  }
  return <div className="desk"><aside><div className="identity"><KeyRound/> staylo</div><p>HOTEL AURORA</p><nav>{Object.entries(pages).map(([name,Icon])=><a key={name} aria-current={page===name?'page':undefined} href={'#'+name}><Icon size={18}/>{name}</a>)}</nav><small>Demo workspace<br/>Saved in this browser</small></aside>
    <main><header><span>Hotel Aurora &nbsp; / &nbsp; {page}</span></header>
    <section className="heading"><div><p>FRONT DESK</p><h1>{page==='Overview'?'Property overview':page}</h1></div><div><button onClick={exportReport}><Download size={16}/>Export CSV</button> <button className="primary-button" onClick={()=>book(true)}><Plus size={16}/>New reservation</button></div></section>
    {message && <div className="notice" role="status">{message}<button aria-label="Dismiss message" onClick={()=>tell('')}>×</button></div>}
    {page==='Overview' ? <>
      <div className="metrics">{[['Room occupancy',Math.round(occupied.length/rooms.length*100)+'%',occupied.length+' of '+rooms.length+' rooms occupied'],['Arrivals today',arrivals.length,'Awaiting check-in'],['Outstanding balance',money(due.reduce((n,s)=>n+s.total,0)),due.length+' unpaid stays'],['Payments received',money(payments.reduce((n,s)=>n+s.total,0)),payments.length+' recorded payments']].map(([title,value,note])=><article key={title}><span>{title}</span><b>{value}</b><small>{note}</small></article>)}</div>
      <section className="sheet"><h2>Today’s front desk</h2>{stayTable([...arrivals,...occupied])}</section>
      <section className="sheet"><h2>Next seven days</h2><div className="week">{Array.from({length:7},(_,i)=>{const d=day(i); const n=stays.filter(s=>active(s)&&s.start<=d&&s.end>d).length;return <div key={d}><small>{displayDate(d)}</small><meter aria-label={'Reserved rooms on '+d} min={0} max={rooms.length} value={n}/><strong>{n} booked</strong></div>})}</div></section>
    </> : <section className="sheet"><div className="filters"><input aria-label={'Search '+page} placeholder={'Search '+page.toLowerCase()} value={query} onChange={e=>search(e.target.value)}/>
      {page==='Reservations' && <select aria-label="Reservation status" value={filter} onChange={e=>setFilter(e.target.value)}>{['All','Confirmed','Checked in','Completed','Cancelled'].map(v=><option key={v}>{v}</option>)}</select>}</div>
      {page==='Reservations' && stayTable(visible)}
      {page==='Rooms' && <div className="roomcards">{rooms.filter(r=>matches(r.id,r.name)).map(r=>{
        const maintenance=hotel.maintenance.includes(r.id), inHouse=occupied.some(s=>s.room===r.id)
        const hasStay=stays.some(s=>active(s)&&s.room===r.id&&s.end>today)
        return <article key={r.id}><small>ROOM {r.id}</small><h2>{r.name}</h2><p>{money(r.rate)} / night · Sleeps {r.capacity}</p><span className="pill">{maintenance?'Maintenance':inHouse?'Occupied':'Vacant'}</span>
          <footer>{hasStay||inHouse ? <small>Active reservation</small> : <button onClick={()=>commit({...hotel,maintenance:maintenance?hotel.maintenance.filter(id=>id!==r.id):[...hotel.maintenance,r.id]},'Room status updated.')}>{maintenance?'Return to service':'Mark for maintenance'}</button>}</footer></article>})}</div>}
      {page==='Guests' && guests.filter(group=>matches(group[0].email,group[0].guest)).map(group=><div className="ledger" key={group[0].email}><div><strong>{group[0].guest}</strong><small>{group[0].email}</small></div><span>{group.length} reservation(s)</span></div>)}
      {page==='Payments' && visible.filter(s=>s.status!=='Cancelled').map(s=><div className="ledger" key={s.id}><div><strong>{s.guest}</strong><small>{s.id} · Room {s.room}</small></div><b>{money(s.total)}</b>{s.paidOn ? <span className="pill">Paid {displayDate(s.paidOn)}</span> : <button onClick={()=>{if(confirm('Record receipt of '+money(s.total)+' from '+s.guest+'?')) update(s,{paidOn:today},'Payment recorded.')}}>Record payment</button>}</div>)}
      {((page==='Rooms'&&!rooms.some(r=>matches(r.id,r.name)))||(page==='Guests'&&!guests.some(g=>matches(g[0].email,g[0].guest)))||(page==='Payments'&&!visible.some(s=>s.status!=='Cancelled'))) && <p>No matching records.</p>}
    </section>}
    </main>{booking && <Booking hotel={hotel} close={()=>book(false)} save={s=>{if(commit({...hotel,stays:[...hotel.stays,s]},'Reservation confirmed for '+s.guest+'.'))book(false)}}/>}</div>
}
createRoot(document.getElementById('root')!).render(<App/>)
