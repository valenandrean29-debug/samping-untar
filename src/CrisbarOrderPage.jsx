import { useEffect, useState } from 'react'
import './OjolaliOrderPage.css'
import MenuPhotoUpload from './MenuPhotoUpload'
import OrderConfirmDialog from './OrderConfirmDialog'
import OrderQuantityGroup from './OrderQuantityGroup'

const whatsappNumber = '6282121214145'
const groups = (label, items) => [{ label, items: items.map((name) => ({ value: name, label: name })) }]
const foodOptions = [
  ...groups('Menu nikmat', ['Nikmat Crisbar Spesial', 'Nikmat Crisbar Regular', 'Nikmat Crisbar Ala Carte', 'Nikmat Crisbee Spesial', 'Nikmat Crisbee Regular', 'Nikmat Crisbee Ala Carte', 'Nikmat Crisbar Madah Spesial', 'Nikmat Crisbar Madah Regular', 'Nikmat Crisbar Madah Crispy Madah', 'Nikmat Spicy Spesial', 'Nikmat Spicy Regular', 'Nikmat Spicy Ala Carte', 'Nikmat Crispy Bumbu Hitam Madura Spesial', 'Nikmat Crispy Bumbu Hitam Madura Regular']),
  ...groups('Generasi geprek', ['Geprek Crisbar', 'Geprek Manis', 'Geprek Crispy']),
]
const drinkOptions = groups('Moodbooster', ['Strawberry Soda Float', 'Strawberry Yakult', 'Es Kopi Susu Crisbar', 'Ice Choco Fondue', 'Ice Lychee Yakult', 'Lemon Squash', 'Ice Lemon Tea', 'Ice Lychee Tea', 'Sweet Iced Tea', 'Mineral Water'])
const extraOptions = [
  ...groups('Upgrade', ['Upgrade Fries', 'Upgrade Butter Rice', 'Upgrade Nasi Daun Jeruk']),
  ...groups('Side dish', ['Cireng Salju Saus Keju', 'Cireng Salju', 'Fries Daun Jeruk', 'Swicy Fries', 'Jamur Crispy', 'Chicken Skin Crisbar', 'Chicken Skin Crispy', 'Scrambled Egg', 'Kol Crispy', 'Spicy Cake']),
  ...groups('Dessert', ['Vanilla Ice Cream', 'Silky Pudding Sigulmer']),
]

function whatsappLink(message) {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
}

function joinItems(items) {
  if (items.length < 2) return items[0] || ''
  if (items.length === 2) return `${items[0]} dan ${items[1]}`
  return `${items.slice(0, -1).join(', ')}, dan ${items.at(-1)}`
}

function CrisbarOrderPage() {
  const [zoomOpen, setZoomOpen] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [pendingWhatsAppUrl, setPendingWhatsAppUrl] = useState('')
  const [quantities, setQuantities] = useState({ food: 1, drink: 0, extra: 0 })
  const [selections, setSelections] = useState({ food: [''], drink: [], extra: [] })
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

  const directMessage = 'Halo Crisbar! Saya mau tanya dan pesan menu. Berapa harganya ya?'
  const submitOrder = (event) => {
    event.preventDefault()
    const name = form.name.trim()
    const ordered = ['food', 'drink', 'extra'].flatMap((category) => selections[category].slice(0, Number(quantities[category]) || 0).filter(Boolean))
    const order = joinItems(ordered)
    const greeting = name
      ? `Halo, nama saya ${name}. Saya ingin memesan${order ? ` ${order}` : ' menu Crisbar'} ya. Berapa harganya ya?`
      : `Halo, saya ingin memesan${order ? ` ${order}` : ' menu Crisbar'} ya. Berapa harganya ya?`
    const parts = [greeting]
    if (form.pickup.trim()) parts.push(`Nanti saya ambil di ${form.pickup.trim()}.`)
    if (form.note.trim()) parts.push(`Catatan: ${form.note.trim()}.`)
    setPendingWhatsAppUrl(whatsappLink(parts.join(' ')))
  }
  const continueToWhatsApp = () => { if (pendingWhatsAppUrl) window.location.href = pendingWhatsAppUrl }
  const openZoom = () => { setZoom(1); setZoomOpen(true) }

  return (
    <main className="ojolali-page crisbar-page">
      <header className="ojolali-header">
        <a className="ojolali-back" href="/#kios">← Kembali ke daftar kios</a>
        <p className="ojolali-eyebrow">Kios dekat Untar</p>
        <h1>Crisbar<br /><span>Ayam Crispy Bakar</span></h1>
        <p className="ojolali-subtitle">Menu &amp; pemesanan</p>
      </header>
      <section className="ojolali-menu-card" aria-labelledby="crisbar-menu-title">
        <div className="ojolali-section-heading">
          <div><p className="ojolali-eyebrow">Lihat dulu, pilih nanti</p><h2 id="crisbar-menu-title">Menu Crisbar</h2></div>
          <button className="ojolali-zoom-trigger" type="button" onClick={openZoom}>⊕ Perbesar menu</button>
        </div>
        <button className="ojolali-poster-button" type="button" aria-label="Buka menu untuk diperbesar" onClick={openZoom}>
          <img className="ojolali-poster" src="/menu-crisbar.svg" alt="Ilustrasi pixel menu Crisbar tanpa harga" />
        </button>
        <p className="ojolali-hint">Ketuk menu untuk memperbesar. Harga dan ketersediaan bisa ditanyakan langsung ke penjual.</p>
      </section>

      <MenuPhotoUpload kioskSlug="crisbar" kioskName="Crisbar" />

      <section className="ojolali-form-card" aria-labelledby="crisbar-form-title">
        <p className="ojolali-eyebrow">Biar pesananmu langsung siap dikirim</p>
        <h2 id="crisbar-form-title">Isi pesananmu</h2>
        <p className="ojolali-form-intro">Atur jumlah makanan, minuman, dan tambahan, lalu pilih tiap pesanannya. Form ini opsional.</p>
        <form onSubmit={submitOrder}>
          <label className="ojolali-field">Nama
            <input name="name" value={form.name} onChange={updateForm} placeholder="Contoh: Valen" autoComplete="given-name" />
          </label>
          <div className="ojolali-select-grid order-categories">
            <OrderQuantityGroup id="crisbar-food" label="Makanan" quantity={quantities.food} selections={selections.food} groups={foodOptions} onQuantityChange={(value) => updateQuantity('food', value)} onSelectionChange={(index, value) => updateSelection('food', index, value)} />
            <OrderQuantityGroup id="crisbar-drink" label="Minuman" quantity={quantities.drink} selections={selections.drink} groups={drinkOptions} onQuantityChange={(value) => updateQuantity('drink', value)} onSelectionChange={(index, value) => updateSelection('drink', index, value)} />
            <OrderQuantityGroup id="crisbar-extra" label="Tambahan" quantity={quantities.extra} selections={selections.extra} groups={extraOptions} onQuantityChange={(value) => updateQuantity('extra', value)} onSelectionChange={(index, value) => updateSelection('extra', index, value)} />
          </div>
          <label className="ojolali-field">Tempat pengambilan makanan
            <input name="pickup" value={form.pickup} onChange={updateForm} placeholder="Contoh: kios Crisbar" />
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
          <section className="ojolali-zoom-dialog" role="dialog" aria-modal="true" aria-label="Perbesar menu Crisbar">
            <div className="ojolali-zoom-toolbar">
              <span>Menu Crisbar · {Math.round(zoom * 100)}%</span>
              <div>
                <button type="button" aria-label="Perkecil menu" onClick={() => setZoom((current) => Math.max(1, current - 0.25))}>−</button>
                <button type="button" aria-label="Perbesar menu" onClick={() => setZoom((current) => Math.min(2.5, current + 0.25))}>+</button>
                <button type="button" aria-label="Tutup menu" onClick={() => setZoomOpen(false)}>×</button>
              </div>
            </div>
            <div className="ojolali-zoom-canvas"><img src="/menu-crisbar.svg" alt="Menu lengkap Crisbar tanpa harga" style={{ width: `${zoom * 100}%` }} /></div>
          </section>
        </div>
      )}
    </main>
  )
}

export default CrisbarOrderPage
