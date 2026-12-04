import { useEffect, useState } from 'react'
import './OjolaliOrderPage.css'
import MenuPhotoUpload from './MenuPhotoUpload'
import OrderConfirmDialog from './OrderConfirmDialog'
import OrderQuantityGroup from './OrderQuantityGroup'

const whatsappNumber = '628567499238'

const foodGroups = [
  {
    label: 'Paket promo',
    items: [
      'Paket Promo Happy 1', 'Paket Promo Happy 2', 'Paket Promo Happy 3',
      'Paket Promo Semua Kenyang', 'Paket Promo Ber-2 Puas', 'Paket Promo Ber-2 Nikmat',
      'Paket Promo Ceria 1', 'Paket Promo Ceria 2',
    ],
  },
  {
    label: 'Paket ayam & empal',
    items: [
      'Paket Ayam Geybok 1', 'Paket Ayam Geybok 2', 'Paket Empal Geybok 3',
      'Paket Empal Geybok 4', 'Paket Ayam Blonde', 'Paket Ayam Blonkrik', 'Paket Ayam Kriuk',
    ],
  },
  {
    label: 'Ayam & empal',
    items: ['Ayam Geybok', 'Empal Geybok', 'Ayam Blonde', 'Ayam Blonkrik', 'Ayam Kriuk'],
  },
]

const extraGroups = [{
  label: 'Pelengkap & lauk',
  items: [
    'Nasi Putih', 'Nasi Uduk', 'Sayur Asem', 'Tempe', 'Tahu', 'Telur Dadar',
    'Sate Kulit', 'Sate Ati Ampela', 'Sate Usus', 'Ikan Piyik Geybok', 'Jengkol Goreng',
    'Jengkol Semur', 'Pete', 'Terong Goreng', 'Kol Goreng', 'Keju', 'Kerupuk',
  ],
}]

const drinkGroups = [{
  label: 'Minuman',
  items: ['Es Tekit (Teh Jeruk Sonkit)', 'Cincau Madu', 'Teh Tawar', 'Es Teh Tawar', 'Air Mineral Botol', 'Teh Botol / S-Tee', 'Teh Pucuk'],
}]

const toOptionGroups = (groups) => groups.map((group) => ({
  label: group.label,
  items: group.items.map((name) => ({ value: name, label: name })),
}))
const foodOptionGroups = toOptionGroups(foodGroups)
const extraOptionGroups = toOptionGroups(extraGroups)
const drinkOptionGroups = toOptionGroups(drinkGroups)

function whatsappLink(message) {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
}

function joinOrderItems(items) {
  if (items.length < 2) return items[0] || ''
  if (items.length === 2) return `${items[0]} dan ${items[1]}`
  return `${items.slice(0, -1).join(', ')}, dan ${items.at(-1)}`
}

function AyamGeybokOrderPage() {
  const [zoomOpen, setZoomOpen] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [pendingWhatsAppUrl, setPendingWhatsAppUrl] = useState('')
  const [quantities, setQuantities] = useState({ food: 1, extra: 0, drink: 0 })
  const [selections, setSelections] = useState({ food: [''], extra: [], drink: [] })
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

  const updateForm = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  const updateQuantity = (category, rawValue) => {
    const value = rawValue === '' ? '' : Math.max(0, Math.min(20, Number.parseInt(rawValue, 10) || 0))
    setQuantities((current) => ({ ...current, [category]: value }))
    if (value !== '') setSelections((current) => ({ ...current, [category]: Array.from({ length: value }, (_, index) => current[category][index] || '') }))
  }
  const updateSelection = (category, index, value) => setSelections((current) => {
    const next = [...current[category]]
    next[index] = value
    return { ...current, [category]: next }
  })

  const directMessage = 'Halo Ayam Geybok Bang Jarwo! Saya mau tanya dan pesan menu. Berapa harganya ya?'
  const submitOrder = (event) => {
    event.preventDefault()
    const name = form.name.trim()
    const orderedItems = ['food', 'extra', 'drink'].flatMap((category) => selections[category].slice(0, Number(quantities[category]) || 0).filter(Boolean))
    const order = joinOrderItems(orderedItems)
    const parts = [name ? `Halo, nama saya ${name}. Saya ingin memesan${order ? ` ${order}` : ' menu Ayam Geybok Bang Jarwo'} ya. Berapa harganya ya?` : `Halo, saya ingin memesan${order ? ` ${order}` : ' menu Ayam Geybok Bang Jarwo'} ya. Berapa harganya ya?`]
    if (form.pickup.trim()) parts.push(`Nanti saya ambil di ${form.pickup.trim()}.`)
    if (form.note.trim()) parts.push(`Catatan: ${form.note.trim()}.`)
    setPendingWhatsAppUrl(whatsappLink(parts.join(' ')))
  }
  const continueToWhatsApp = () => {
    if (pendingWhatsAppUrl) window.location.href = pendingWhatsAppUrl
  }

  return (
    <main className="ojolali-page ayam-geybok-page">
      <header className="ojolali-header">
        <a className="ojolali-back" href="/#kios">← Kembali ke daftar kios</a>
        <p className="ojolali-eyebrow">Kios dekat Untar</p>
        <h1>Ayam Geybok<br /><span>Bang Jarwo</span></h1>
        <p className="ojolali-subtitle">Menu & pemesanan</p>
      </header>

      <section className="ojolali-menu-card" aria-labelledby="ayam-geybok-menu-title">
        <div className="ojolali-section-heading">
          <div><p className="ojolali-eyebrow">Lihat dulu, pilih nanti</p><h2 id="ayam-geybok-menu-title">Menu Ayam Geybok</h2></div>
          <button className="ojolali-zoom-trigger" type="button" onClick={() => { setZoom(1); setZoomOpen(true) }}>⊕ Perbesar menu</button>
        </div>
        <button className="ojolali-poster-button" type="button" aria-label="Buka menu untuk diperbesar" onClick={() => { setZoom(1); setZoomOpen(true) }}>
          <img className="ojolali-poster" src="/menu-ayam-geybok-bang-jarwo.svg" alt="Ilustrasi pixel menu Ayam Geybok Bang Jarwo tanpa harga" />
        </button>
        <p className="ojolali-hint">Ketuk menu untuk memperbesar. Harga dan ketersediaan bisa ditanyakan langsung ke penjual.</p>
      </section>

      <MenuPhotoUpload kioskSlug="ayam-geybok" kioskName="Ayam Geybok Bang Jarwo" />

      <section className="ojolali-form-card" aria-labelledby="ayam-geybok-form-title">
        <p className="ojolali-eyebrow">Biar pesananmu langsung siap dikirim</p>
        <h2 id="ayam-geybok-form-title">Isi pesananmu</h2>
        <p className="ojolali-form-intro">Atur jumlah menu, lalu pilih pesanan untuk setiap kategori. Form ini opsional.</p>
        <form onSubmit={submitOrder}>
          <label className="ojolali-field">Nama
            <input name="name" value={form.name} onChange={updateForm} placeholder="Contoh: Valen" autoComplete="given-name" />
          </label>
          <div className="ojolali-select-grid order-categories">
            <OrderQuantityGroup id="geybok-food" label="Makanan" quantity={quantities.food} selections={selections.food} groups={foodOptionGroups} onQuantityChange={(value) => updateQuantity('food', value)} onSelectionChange={(index, value) => updateSelection('food', index, value)} />
            <OrderQuantityGroup id="geybok-extra" label="Tambahan" quantity={quantities.extra} selections={selections.extra} groups={extraOptionGroups} onQuantityChange={(value) => updateQuantity('extra', value)} onSelectionChange={(index, value) => updateSelection('extra', index, value)} />
            <OrderQuantityGroup id="geybok-drink" label="Minuman" quantity={quantities.drink} selections={selections.drink} groups={drinkOptionGroups} onQuantityChange={(value) => updateQuantity('drink', value)} onSelectionChange={(index, value) => updateSelection('drink', index, value)} />
          </div>
          <label className="ojolali-field">Tempat pengambilan makanan
            <input name="pickup" value={form.pickup} onChange={updateForm} placeholder="Contoh: kios Ayam Geybok Bang Jarwo" />
          </label>
          <label className="ojolali-field">Catatan khusus <span className="ojolali-optional">(opsional)</span>
            <textarea name="note" value={form.note} onChange={updateForm} rows="3" placeholder="Contoh: sambalnya dipisah, ya" />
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
          <section className="ojolali-zoom-dialog" role="dialog" aria-modal="true" aria-label="Perbesar menu Ayam Geybok Bang Jarwo">
            <div className="ojolali-zoom-toolbar">
              <span>Menu Ayam Geybok · {Math.round(zoom * 100)}%</span>
              <div>
                <button type="button" aria-label="Perkecil menu" onClick={() => setZoom((current) => Math.max(1, current - 0.25))}>−</button>
                <button type="button" aria-label="Perbesar menu" onClick={() => setZoom((current) => Math.min(2.5, current + 0.25))}>+</button>
                <button type="button" aria-label="Tutup menu" onClick={() => setZoomOpen(false)}>×</button>
              </div>
            </div>
            <div className="ojolali-zoom-canvas"><img src="/menu-ayam-geybok-bang-jarwo.svg" alt="Menu lengkap Ayam Geybok Bang Jarwo tanpa harga" style={{ width: `${zoom * 100}%` }} /></div>
          </section>
        </div>
      )}
    </main>
  )
}

export default AyamGeybokOrderPage
