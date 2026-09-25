export type Stay = {
  id: string; guest: string; email: string; room: string; count: number;
  start: string; end: string; total: number; paidOn: string;
  status: 'Confirmed' | 'Checked in' | 'Completed' | 'Cancelled'
}
export const rooms = [
  { id: '101', name: 'Marrakech Courtyard King', rate: 750, capacity: 2 },
  { id: '109', name: 'Essaouira Terrace Double', rate: 850, capacity: 2 },
  { id: '208', name: 'Fès Deluxe Twin', rate: 650, capacity: 2 },
  { id: '315', name: 'Tétouan Family Suite', rate: 1200, capacity: 4 },
  { id: '402', name: 'Rabat Garden Suite', rate: 1450, capacity: 3 },
  { id: '507', name: 'Atlas Penthouse', rate: 2400, capacity: 4 },
]
export type Hotel = { stays: Stay[]; maintenance: string[] }
export function day(offset = 0) {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-')
}
export const nights = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / 86400000
const dirhams = new Intl.NumberFormat('fr-MA', { maximumFractionDigits: 2 })
export const money = (value: number) => dirhams.format(value) + ' DH'
export const displayDate = (v: string) => new Date(v+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric'})
export const active = (s: Stay) => s.status === 'Checked in' || s.status === 'Confirmed'
export function available(h: Hotel, room: typeof rooms[number], start: string, end: string, count: number) {
  return start >= day() && end > start && count >= 1 && count <= room.capacity && !h.maintenance.includes(room.id)
    && !h.stays.some(s => s.room === room.id && active(s) && s.start < end && start < s.end)
}
const people = [
  ['Salma Alaoui', 'salma.alaoui', 'سلمى العلوي'],
  ['Yassine Idrissi', 'yassine.idrissi', 'ياسين الإدريسي'],
  ['Amine Benjelloun', 'amine.benjelloun', 'أمين بنجلون'],
  ['Meryem Fassi', 'meryem.fassi', 'مريم الفاسي'],
  ['Hind Merini', 'hind.merini', 'هند المريني'],
]
export function updateDemoNames(hotel: Hotel) {
  for (const stay of hotel.stays) {
    const person = people.find(([, username, oldName], i) =>
      stay.id === 'AU-'+(1040+i) && stay.email === username+'@example.com' && stay.guest === oldName)
    if (person) stay.guest = person[0]
  }
  return hotel
}
export function sample(): Hotel {
  const starts = [0,2,-2,0,-5]
  const ends = [3,5,1,4,-3]
  return { maintenance:['507'], stays: people.map(([guest, username],i) => ({
    id:'AU-'+(1040+i), guest, email:username+'@example.com',
    room:rooms[i].id, count:2, start:day(starts[i]), end:day(ends[i]),
    total:(ends[i]-starts[i])*rooms[i].rate, paidOn:i===2 || i===4 ? day(starts[i]) : '',
    status:i===2 ? 'Checked in' : i===4 ? 'Completed' : 'Confirmed'
  })) }
}
