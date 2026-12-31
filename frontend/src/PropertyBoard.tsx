import { useState } from 'react'
import { BedDouble, CalendarCheck, CreditCard, DoorOpen, Wallet } from 'lucide-react'
import { active, day, displayDate, money, rooms, type Hotel, type Stay } from './hotel'

export function PropertyMetrics({ stays }: { stays: Stay[] }) {
  const occupied = stays.filter(s => s.status === 'Checked in').length
  const arrivals = stays.filter(s => s.start === day() && s.status === 'Confirmed').length
  const unpaid = stays.filter(s => !s.paidOn && s.status !== 'Cancelled')
  const paid = stays.filter(s => s.paidOn)
  const cards = [
    { title: 'Occupancy', icon: BedDouble, value: Math.round(100 * occupied / rooms.length) + '%', note: occupied + ' of ' + rooms.length + ' rooms occupied' },
    { title: 'Arrivals today', icon: CalendarCheck, value: arrivals, note: 'Awaiting check-in' },
    { title: 'Outstanding', icon: Wallet, value: money(unpaid.reduce((sum, s) => sum + s.total, 0)), note: unpaid.length + ' unpaid stays' },
    { title: 'Payments received', icon: CreditCard, value: money(paid.reduce((sum, s) => sum + s.total, 0)), note: paid.length + ' recorded payments' },
  ]
  return <div className="metrics">{cards.map(({ title, icon: Icon, value, note }) =>
    <article key={title}><span><Icon size={18}/>{title}</span><b>{value}</b><small>{note}</small></article>
  )}</div>
}

export function RoomPlanner({ hotel }: { hotel: Hotel }) {
  const [offset, selectDay] = useState(0)
  const date = day(offset)
  return <section className="sheet planner">
    <div className="section-title"><div><p>ROOM PLANNER</p><h2>Week at a glance</h2></div>
      <a href="#Rooms">Manage rooms</a></div>
    <div className="date-strip" role="group" aria-label="Select a forecast day">
      {Array.from({ length: 7 }, (_, i) => {
        const d = new Date(day(i) + 'T12:00:00')
        return <button key={i} aria-pressed={offset === i} aria-label={displayDate(day(i))} onClick={() => selectDay(i)}>
          <small>{i === 0 ? 'Today' : d.toLocaleDateString('en', { weekday: 'short' })}</small>
          <strong>{d.getDate()}</strong>
        </button>
      })}
    </div>
    <div className="inventory" aria-live="polite">{rooms.map(room => {
      const stay = hotel.stays.find(s => s.room === room.id && active(s) && s.start <= date && date < s.end)
      const status = hotel.maintenance.includes(room.id) ? 'Maintenance' : stay ? 'Booked' : 'Available'
      return <div key={room.id} data-state={status}><DoorOpen size={18}/>
        <div><strong>Room {room.id}</strong><small>{room.name}</small></div><span>{status}</span></div>
    })}</div>
  </section>
}

export function Courtyard() {
  return <div className="courtyard" aria-hidden="true"><i className="sun"/><i className="mountains"/>
    <div className="arcade">{[0,1,2,3,4].map(i => <i key={i}/>)}</div></div>
}
