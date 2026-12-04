import { useEffect, useState } from 'react'
import './OjolaliOrderPage.css'
import MenuPhotoUpload from './MenuPhotoUpload'
import OrderConfirmDialog from './OrderConfirmDialog'
import OrderQuantityGroup from './OrderQuantityGroup'

const whatsappNumber = '6281931266681'

const foodGroups = [
  { label: 'Paket komplit', items: ['Ayam Goreng Komplit + Nasi', 'Ayam Bakar Komplit + Nasi'] },
  { label: 'Paket nasi + ayam', items: ['Ayam Goreng Kremes + Nasi', 'Ayam Bakar Kremes + Nasi', 'Ayam Bumbu Bali + Nasi + Kremes'] },
  { label: 'Ayam selimut', items: ['Ayam Goreng Selimut Telur + Nasi', 'Ayam Suir Selimut Telur + Nasi', 'Ayam Goreng Selimut Telur (Kremes) + Nasi'] },
  { label: 'Menu ayam', items: ['Ayam Bakar (Kremes)', 'Ayam Goreng (Kremes)', 'Chicken Saos Keju'] },
]
const extraGroups = [{
  label: 'Pelengkap, sambal & kriuk',
  items: ['Nasi Putih', 'Sambal Abang', 'Sambal Nyai', 'Extra Kremes', 'Tahu Kikuk', 'Tempe Kikuk'],
}]
const toOptionGroups = (groups) => groups.map((group) => ({
  label: group.label,
  items: group.items.map((name) => ({ value: name, label: name })),
}))
const foodOptions = toOptionGroups(foodGroups)
const extraOptions = toOptionGroups(extraGroups)

function whatsappLink(message) {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
}

function joinItems(items) {
  if (items.length < 2) return items[0] || ''
  if (items.length === 2) return `${items[0]} dan ${items[1]}`
  return `${items.slice(0, -1).join(', ')}, dan ${items.at(-1)}`
}

function AyamDedyJayaOrderPage() {
  const [zoomOpen, setZoomOpen] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [pendingWhatsAppUrl, setPendingWhatsAppUrl] = useState('')
  const [quantities, setQuantities] = useState({ food: 1, extra: 0 })
  const [selections, setSelections] = useState({ food: [''], extra: [] })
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
    if (value !== '') {
      setSelections((current) => ({ ...current, [category]: Array.from({ length: value }, (_, index) => current[category][index] || '') }))
    }
  }
  const updateSelection = (category, index, value) => setSelections((current) => {
    const next = [...current[category]]
    next[index] = value
    return { ...current, [category]: next }
  })

  const directMessage = 'Halo Ayam Dedy Jaya Bang Bestie! Saya mau tanya dan pesan menu. Berapa harganya ya?'
  const submitOrder = (event) => {
    event.preventDefault()
    const name = form.name.trim()
    const ordered = ['food', 'extra'].flatMap((category) => selections[category].slice(0, Number(quantities[category]) || 0).filter(Boolean))
    const order = joinItems(ordered)
    const greeting = name
      ? `Halo, nama saya ${name}. Saya ingin memesan${order ? ` ${order}` : ' menu Ayam Dedy Jaya Bang Bestie'} ya. Berapa harganya ya?`
      : `Halo, saya ingin memesan${order ? ` ${order}` : ' menu Ayam Dedy Jaya Bang Bestie'} ya. Berapa harganya ya?`
    const parts = [greeting]
    if (form.pickup.trim()) parts.push(`Nanti saya ambil di ${form.pickup.trim()}.`)
    if (form.note.trim()) parts.push(`Catatan: ${form.note.trim()}.`)
    setPendingWhatsAppUrl(whatsappLink(parts.join(' ')))
  }
  const continueToWhatsApp = () => {
    if (pendingWhatsAppUrl) window.location.href = pendingWhatsAppUrl
  }

  return (
    <main className="ojolali-page ayam-dedy-jaya-page">
      <header className="ojolali-header">
        <a className="ojolali-back" href="/#kios">← Kembali ke daftar kios</a>
        <p className="ojolali-eyebrow">Kios dekat Untar</p>
        <h1>Ayam Dedy Jaya<br /><span>Bang Bestie</span></h1>
        <p className="ojolali-subtitle">Menu &amp; pemesanan</p>
      </header>

      <section className="ojolali-menu-card" aria-labelledby="dedy-menu-title">
        <div className="ojolali-section-heading">
          <div><p className="ojolali-eyebrow">Lihat dulu, pilih nanti</p><h2 id="dedy-menu-title">Menu Ayam Dedy Jaya</h2></div>
          <button className="ojolali-zoom-trigger" type="button" onClick={() => { setZoom(1); setZoomOpen(true) }}>⊕ Perbesar menu</button>
        </div>
        <button className="ojolali-poster-button" type="button" aria-label="Buka menu untuk diperbesar" onClick={() => { setZoom(1); setZoomOpen(true) }}>
          <img className="ojolali-poster" src="/menu-ayam-dedy-jaya-bang-bestie.svg" alt="Ilustrasi pixel menu Ayam Dedy Jaya Bang Bestie tanpa harga" />
        </button>
        <p className="ojolali-hint">Ketuk menu untuk memperbesar. Harga dan ketersediaan bisa ditanyakan langsung ke penjual.</p>
      </section>

      <MenuPhotoUpload kioskSlug="ayam-dedy-jaya" kioskName="Ayam Dedy Jaya Bang Bestie" />

      <section className="ojolali-form-card" aria-labelledby="dedy-form-title">
        <p className="ojolali-eyebrow">Biar pesananmu langsung siap dikirim</p>
        <h2 id="dedy-form-title">Isi pesananmu</h2>
        <p className="ojolali-form-intro">Atur jumlah makanan dan tambahan, lalu pilih menu untuk setiap pesanan. Form ini opsional.</p>
        <form onSubmit={submitOrder}>
          <label className="ojolali-field">Nama
            <input name="name" value={form.name} onChange={updateForm} placeholder="Contoh: Valen" autoComplete="given-name" />
          </label>
          <div className="ojolali-select-grid order-categories dedy-select-grid">
            <OrderQuantityGroup id="dedy-food" label="Makanan" quantity={quantities.food} selections={selections.food} groups={foodOptions} onQuantityChange={(value) => updateQuantity('food', value)} onSelectionChange={(index, value) => updateSelection('food', index, value)} />
            <OrderQuantityGroup id="dedy-extra" label="Tambahan" quantity={quantities.extra} selections={selections.extra} groups={extraOptions} onQuantityChange={(value) => updateQuantity('extra', value)} onSelectionChange={(index, value) => updateSelection('extra', index, value)} />
          </div>
          <label className="ojolali-field">Tempat pengambilan makanan
            <input name="pickup" value={form.pickup} onChange={updateForm} placeholder="Contoh: kios Ayam Dedy Jaya Bang Bestie" />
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
          <section className="ojolali-zoom-dialog" role="dialog" aria-modal="true" aria-label="Perbesar menu Ayam Dedy Jaya Bang Bestie">
            <div className="ojolali-zoom-toolbar">
              <span>Menu Ayam Dedy Jaya · {Math.round(zoom * 100)}%</span>
              <div>
                <button type="button" aria-label="Perkecil menu" onClick={() => setZoom((current) => Math.max(1, current - 0.25))}>−</button>
                <button type="button" aria-label="Perbesar menu" onClick={() => setZoom((current) => Math.min(2.5, current + 0.25))}>+</button>
                <button type="button" aria-label="Tutup menu" onClick={() => setZoomOpen(false)}>×</button>
              </div>
            </div>
            <div className="ojolali-zoom-canvas"><img src="/menu-ayam-dedy-jaya-bang-bestie.svg" alt="Menu lengkap Ayam Dedy Jaya Bang Bestie tanpa harga" style={{ width: `${zoom * 100}%` }} /></div>
          </section>
        </div>
      )}
    </main>
  )
}

export default AyamDedyJayaOrderPage
