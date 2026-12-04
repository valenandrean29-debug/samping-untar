import { useEffect, useState } from 'react'
import './OjolaliOrderPage.css'
import MenuPhotoUpload from './MenuPhotoUpload'
import OrderConfirmDialog from './OrderConfirmDialog'
import OrderQuantityGroup from './OrderQuantityGroup'

const whatsappNumber = '6281218465155'

const foodGroups = [
  {
    label: 'Ayam',
    items: [
      ['Ayam Gepuk Sambal Kacang Mete (dengan nasi)', '26.000'],
      ['Ayam Penyet Sambal Bawang (dengan nasi)', '25.000'],
      ['Ayam Penyet Sambal Balado Terasi (dengan nasi)', '25.000'],
      ['Ayam Penyet Sambal Kemangi (dengan nasi)', '25.000'],
      ['Ayam Penyet Sambal Ijo (dengan nasi)', '25.000'],
      ['Ayam Penyet Sambal Matah (dengan nasi)', '25.000'],
    ],
  },
  {
    label: 'Soto (tanpa nasi)',
    items: [
      ['Soto Mie', '19.000'], ['Soto Daging Bening/Santan', '19.000'],
      ['Soto Ayam Bening/Santan', '19.000'], ['Soto Campur Bening/Santan', '19.000'],
      ['Soto Babat Bening/Santan', '19.000'], ['Soto Kikil Bening/Santan', '19.000'],
      ['Soto Paru Bening/Santan', '19.000'], ['Soto Rawal (Tanpa Daging) Bening/Santan', '19.000'],
      ['Soto Tangkar', '19.000'], ['Soto Betawi', '19.000'],
    ],
  },
  {
    label: 'Ikan dan sate',
    items: [
      ['Nasi, Ikan Lele Crispy', '22.000'], ['Nasi, Ikan Nila', '25.000'],
      ['Sate Kulit', '5.000'], ['Sate Usus', '5.000'],
    ],
  },
]

const sideOptions = [
  ['Nasi Putih', '5.000'], ['Risol 1 Porsi', '5.000'], ['Kremesan', '5.000'],
  ['Tahu', '3.000'], ['Tempe', '2.000'], ['Kerupuk Putih', '2.000'],
  ['Kerupuk Coklat', '2.000'], ['Emping', '5.000'], ['Kol Goreng (1 Porsi)', '5.000'],
  ['Terong Goreng', '6.000'],
]

const drinkGroups = [
  {
    label: 'Minuman',
    items: [
      ['Es Jeruk Peres', '8.000'], ['Es Jeruk Nipis', '8.000'], ['Lemon Tea', '8.000'],
      ['Teh Tarik', '8.000'], ['Es Teh Susu', '8.000'], ['Nutrisari Mix Susu', '8.000'],
      ['Indocafe', '8.000'], ['Milo', '8.000'], ['Es Susu Putih', '8.000'],
      ['Es Susu Coklat', '8.000'], ['Es Teh Manis', '4.000'], ['Es Teh Tawar', '3.000'],
    ],
  },
  {
    label: 'Nutrisari',
    items: [
      ['Nutrisari Jeruk Peres', '5.000'], ['Nutrisari Jeruk Nipis', '5.000'],
      ['Nutrisari Sweet Orange', '5.000'], ['Nutrisari Blewah', '5.000'],
      ['Nutrisari Jambu', '5.000'], ['Nutrisari Mangga', '5.000'],
      ['Nutrisari Leci', '5.000'], ['Nutrisari Cincau', '5.000'],
      ['Nutrisari Anggur', '5.000'], ['Nutrisari Semangka', '5.000'],
      ['Nutrisari Sirsak', '5.000'], ['Nutrisari Kelapa', '5.000'],
      ['Nutrisari Milky Orange', '5.000'], ['Nutrisari Lemon Tea', '5.000'],
    ],
  },
]

function toOptionGroups(groups) {
  return groups.map((group) => ({
    label: group.label,
    items: group.items.map(([name, price]) => ({ value: name, label: `${name} — Rp ${price}` })),
  }))
}

const foodOptionGroups = toOptionGroups(foodGroups)
const sideOptionGroups = toOptionGroups([{ label: 'Menu pelengkap', items: sideOptions }])
const drinkOptionGroups = toOptionGroups(drinkGroups)

function whatsappLink(message) {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
}

function joinOrderItems(items) {
  if (items.length < 2) return items[0] || ''
  if (items.length === 2) return `${items[0]} dan ${items[1]}`
  return `${items.slice(0, -1).join(', ')}, dan ${items.at(-1)}`
}

function SaheraOrderPage() {
  const [zoomOpen, setZoomOpen] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [pendingWhatsAppUrl, setPendingWhatsAppUrl] = useState('')
  const [quantities, setQuantities] = useState({ food: 1, side: 0, drink: 0 })
  const [selections, setSelections] = useState({ food: [''], side: [], drink: [] })
  const [form, setForm] = useState({ name: '', pickup: '', note: '' })

  useEffect(() => {
    if (!zoomOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setZoomOpen(false)
      if (event.key === '+' || event.key === '=') setZoom((current) => Math.min(2.5, current + 0.25))
      if (event.key === '-') setZoom((current) => Math.max(1, current - 0.25))
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [zoomOpen])

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  const directMessage = 'Halo Kantin Sahera Pak Kirno! Saya mau tanya dan pesan menu. Berapa harganya ya?'
  const submitOrder = (event) => {
    event.preventDefault()
    const name = form.name.trim()
    const orderedItems = ['food', 'drink', 'side'].flatMap((category) => selections[category].slice(0, Number(quantities[category]) || 0).filter(Boolean))
    const order = joinOrderItems(orderedItems)
    const parts = [name ? `Halo, nama saya ${name}. Saya ingin memesan${order ? ` ${order}` : ' menu Kantin Sahera'} ya. Berapa harganya ya?` : `Halo, saya ingin memesan${order ? ` ${order}` : ' menu Kantin Sahera'} ya. Berapa harganya ya?`]
    if (form.pickup.trim()) parts.push(`Nanti saya ambil di ${form.pickup.trim()}.`)
    if (form.note.trim()) parts.push(`Catatan: ${form.note.trim()}.`)
    setPendingWhatsAppUrl(whatsappLink(parts.join(' ')))
  }

  const continueToWhatsApp = () => {
    if (pendingWhatsAppUrl) window.location.href = pendingWhatsAppUrl
  }

  const updateQuantity = (category, rawValue) => {
    const value = rawValue === '' ? '' : Math.max(0, Math.min(20, Number.parseInt(rawValue, 10) || 0))
    setQuantities((current) => ({ ...current, [category]: value }))
    if (value !== '') {
      setSelections((current) => ({ ...current, [category]: Array.from({ length: value }, (_, index) => current[category][index] || '') }))
    }
  }

  const updateSelection = (category, index, value) => {
    setSelections((current) => {
      const next = [...current[category]]
      next[index] = value
      return { ...current, [category]: next }
    })
  }

  return (
    <main className="ojolali-page sahera-page">
      <header className="ojolali-header">
        <a className="ojolali-back" href="/#kios">← Kembali ke daftar kios</a>
        <p className="ojolali-eyebrow">Kios dekat Untar</p>
        <h1>Kantin Sahera<br /><span>Pak Kirno</span></h1>
        <p className="ojolali-subtitle">Menu & pemesanan</p>
      </header>

      <section className="ojolali-menu-card" aria-labelledby="sahera-menu-title">
        <div className="ojolali-section-heading">
          <div><p className="ojolali-eyebrow">Lihat dulu, pilih nanti</p><h2 id="sahera-menu-title">Menu Kantin Sahera</h2></div>
          <button className="ojolali-zoom-trigger" type="button" onClick={() => { setZoom(1); setZoomOpen(true) }}>⊕ Perbesar menu</button>
        </div>
        <button className="ojolali-poster-button" type="button" aria-label="Buka menu untuk diperbesar" onClick={() => { setZoom(1); setZoomOpen(true) }}>
          <img className="ojolali-poster" src="/menu-kantin-sahera-pak-kirno.svg" alt="Ilustrasi menu Kantin Sahera Pak Kirno dengan ayam, soto, ikan, sate, pelengkap, dan minuman" />
        </button>
        <p className="ojolali-hint">Ketuk menu untuk memperbesar. Harga atau ketersediaan bisa dikonfirmasi ke kios.</p>
      </section>

      <MenuPhotoUpload kioskSlug="kantin-sahera-pak-kirno" kioskName="Kantin Sahera Pak Kirno" />

      <section className="ojolali-form-card" aria-labelledby="sahera-form-title">
        <p className="ojolali-eyebrow">Biar pesananmu langsung siap dikirim</p>
        <h2 id="sahera-form-title">Isi pesananmu</h2>
        <p className="ojolali-form-intro">Form ini opsional. Pilih yang kamu mau, nanti WhatsApp terbuka dengan pesan yang sudah dirangkai.</p>
        <form onSubmit={submitOrder}>
          <label className="ojolali-field">Nama
            <input name="name" value={form.name} onChange={update} placeholder="Contoh: Valen" autoComplete="given-name" />
          </label>
          <div className="ojolali-select-grid order-categories">
            <OrderQuantityGroup id="sahera-food" label="Makanan" quantity={quantities.food} selections={selections.food} groups={foodOptionGroups} onQuantityChange={(value) => updateQuantity('food', value)} onSelectionChange={(index, value) => updateSelection('food', index, value)} />
            <OrderQuantityGroup id="sahera-side" label="Menu pelengkap" quantity={quantities.side} selections={selections.side} groups={sideOptionGroups} onQuantityChange={(value) => updateQuantity('side', value)} onSelectionChange={(index, value) => updateSelection('side', index, value)} />
            <OrderQuantityGroup id="sahera-drink" label="Minuman" quantity={quantities.drink} selections={selections.drink} groups={drinkOptionGroups} onQuantityChange={(value) => updateQuantity('drink', value)} onSelectionChange={(index, value) => updateSelection('drink', index, value)} />
          </div>
          <label className="ojolali-field">Tempat pengambilan makanan
            <input name="pickup" value={form.pickup} onChange={update} placeholder="Contoh: Kantin Sahera Pak Kirno" />
          </label>
          <label className="ojolali-field">Catatan khusus <span className="ojolali-optional">(opsional)</span>
            <textarea name="note" value={form.note} onChange={update} rows="3" placeholder="Contoh: sambalnya dipisah, ya" />
          </label>
          <button className="ojolali-submit" type="submit">Kirim pesanan ke WhatsApp <span aria-hidden="true">↗</span></button>
        </form>
        <div className="ojolali-direct">
          <p>Mau langsung chat tanpa isi form?</p>
          <a className="ojolali-direct-button" href={whatsappLink(directMessage)}>Langsung pesan lewat WhatsApp <span aria-hidden="true">↗</span></a>
        </div>
      </section>

      <OrderConfirmDialog open={Boolean(pendingWhatsAppUrl)} onContinue={continueToWhatsApp} onCancel={() => setPendingWhatsAppUrl('')} />

      {zoomOpen && (
        <div className="ojolali-zoom-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setZoomOpen(false) }}>
          <section className="ojolali-zoom-dialog" role="dialog" aria-modal="true" aria-label="Perbesar menu Kantin Sahera">
            <div className="ojolali-zoom-toolbar">
              <span>Menu Sahera · {Math.round(zoom * 100)}%</span>
              <div>
                <button type="button" aria-label="Perkecil menu" onClick={() => setZoom((current) => Math.max(1, current - 0.25))}>−</button>
                <button type="button" aria-label="Perbesar menu" onClick={() => setZoom((current) => Math.min(2.5, current + 0.25))}>+</button>
                <button type="button" aria-label="Tutup menu" onClick={() => setZoomOpen(false)}>×</button>
              </div>
            </div>
            <div className="ojolali-zoom-canvas"><img src="/menu-kantin-sahera-pak-kirno.svg" alt="Menu lengkap Kantin Sahera Pak Kirno" style={{ width: `${zoom * 100}%` }} /></div>
          </section>
        </div>
      )}
    </main>
  )
}

export default SaheraOrderPage
