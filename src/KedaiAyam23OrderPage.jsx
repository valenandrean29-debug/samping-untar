import { useEffect, useState } from 'react'
import './OjolaliOrderPage.css'
import MenuPhotoUpload from './MenuPhotoUpload'
import OrderConfirmDialog from './OrderConfirmDialog'
import OrderQuantityGroup from './OrderQuantityGroup'

const whatsappNumber = '6285817999170'
const toGroups = (groups) => groups.map(({ label, items }) => ({
  label,
  items: items.map((name) => ({ value: name, label: name })),
}))
const foodOptions = toGroups([
  { label: 'Ayam goreng rempah', items: ['Ayam Goreng Rempah', 'Ayam Goreng Rempah + Nasi', 'Ayam Goreng Rempah + Nasi + Tahu/Tempe', 'Ayam Goreng Rempah + Nasi + Tahu + Tempe'] },
  { label: 'Ayam goreng bawang putih', items: ['Ayam Goreng Bawang Putih', 'Ayam Goreng Bawang Putih + Nasi', 'Ayam Goreng Bawang Putih + Nasi + Tahu/Tempe', 'Ayam Goreng Bawang Putih + Nasi + Tahu + Tempe'] },
])
const drinkOptions = toGroups([{ label: 'Minuman', items: ['Milk Tea Original', 'Choco Milk Tea', 'Choco Hazelnut Milk Tea', 'Matcha Milk Tea', 'Taro Milk Tea', 'Air Mineral', 'Teh Botol', 'Teh Pucuk'] }])
const extraOptions = toGroups([
  { label: 'Tambahan makanan', items: ['Tahu', 'Tempe', 'Sate Usus', 'Sate Kulit', 'Sate Ati Ampela', 'Nasi Putih', 'Nasi Jeruk', 'Nasi Uduk', 'Kerupuk Finna', 'Kerupuk Raja (isi dua)', 'Snack'] },
  { label: 'Topping milk tea', items: ['Cincau', 'Jelly Chocolate'] },
])

function whatsappLink(message) {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
}

function joinItems(items) {
  if (items.length < 2) return items[0] || ''
  if (items.length === 2) return `${items[0]} dan ${items[1]}`
  return `${items.slice(0, -1).join(', ')}, dan ${items.at(-1)}`
}

function KedaiAyam23OrderPage() {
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

  const directMessage = 'Halo Kedai Ayam 23! Saya mau tanya dan pesan menu. Berapa harganya ya?'
  const submitOrder = (event) => {
    event.preventDefault()
    const name = form.name.trim()
    const ordered = ['food', 'drink', 'extra'].flatMap((category) => selections[category].slice(0, Number(quantities[category]) || 0).filter(Boolean))
    const order = joinItems(ordered)
    const greeting = name
      ? `Halo, nama saya ${name}. Saya ingin memesan${order ? ` ${order}` : ' menu Kedai Ayam 23'} ya. Berapa harganya ya?`
      : `Halo, saya ingin memesan${order ? ` ${order}` : ' menu Kedai Ayam 23'} ya. Berapa harganya ya?`
    const parts = [greeting]
    if (form.pickup.trim()) parts.push(`Nanti saya ambil di ${form.pickup.trim()}.`)
    if (form.note.trim()) parts.push(`Catatan: ${form.note.trim()}.`)
    setPendingWhatsAppUrl(whatsappLink(parts.join(' ')))
  }
  const continueToWhatsApp = () => { if (pendingWhatsAppUrl) window.location.href = pendingWhatsAppUrl }
  const openZoom = () => { setZoom(1); setZoomOpen(true) }

  return (
    <main className="ojolali-page kedai-ayam-23-page">
      <header className="ojolali-header">
        <a className="ojolali-back" href="/#kios">← Kembali ke daftar kios</a>
        <p className="ojolali-eyebrow">Kios dekat Untar</p>
        <h1>Kedai Ayam<br /><span>23</span></h1>
        <p className="ojolali-subtitle">Menu &amp; pemesanan</p>
      </header>
      <section className="ojolali-menu-card" aria-labelledby="kedai23-menu-title">
        <div className="ojolali-section-heading">
          <div><p className="ojolali-eyebrow">Lihat dulu, pilih nanti</p><h2 id="kedai23-menu-title">Menu Kedai Ayam 23</h2></div>
          <button className="ojolali-zoom-trigger" type="button" onClick={openZoom}>⊕ Perbesar menu</button>
        </div>
        <button className="ojolali-poster-button" type="button" aria-label="Buka menu untuk diperbesar" onClick={openZoom}>
          <img className="ojolali-poster" src="/menu-kedai-ayam-23.svg" alt="Ilustrasi pixel menu Kedai Ayam 23 tanpa harga" />
        </button>
        <p className="ojolali-hint">Ketuk menu untuk memperbesar. Harga dan ketersediaan bisa ditanyakan langsung ke penjual.</p>
      </section>

      <MenuPhotoUpload kioskSlug="kedai-ayam-23" kioskName="Kedai Ayam 23" />

      <section className="ojolali-form-card" aria-labelledby="kedai23-form-title">
        <p className="ojolali-eyebrow">Biar pesananmu langsung siap dikirim</p>
        <h2 id="kedai23-form-title">Isi pesananmu</h2>
        <p className="ojolali-form-intro">Atur jumlah makanan, minuman, dan tambahan. Tulis pilihan paha/dada atau penggantian nasi di catatan. Form ini opsional.</p>
        <form onSubmit={submitOrder}>
          <label className="ojolali-field">Nama
            <input name="name" value={form.name} onChange={updateForm} placeholder="Contoh: Valen" autoComplete="given-name" />
          </label>
          <div className="ojolali-select-grid order-categories">
            <OrderQuantityGroup id="kedai23-food" label="Makanan" quantity={quantities.food} selections={selections.food} groups={foodOptions} onQuantityChange={(value) => updateQuantity('food', value)} onSelectionChange={(index, value) => updateSelection('food', index, value)} />
            <OrderQuantityGroup id="kedai23-drink" label="Minuman" quantity={quantities.drink} selections={selections.drink} groups={drinkOptions} onQuantityChange={(value) => updateQuantity('drink', value)} onSelectionChange={(index, value) => updateSelection('drink', index, value)} />
            <OrderQuantityGroup id="kedai23-extra" label="Tambahan" quantity={quantities.extra} selections={selections.extra} groups={extraOptions} onQuantityChange={(value) => updateQuantity('extra', value)} onSelectionChange={(index, value) => updateSelection('extra', index, value)} />
          </div>
          <label className="ojolali-field">Tempat pengambilan makanan
            <input name="pickup" value={form.pickup} onChange={updateForm} placeholder="Contoh: Kedai Ayam 23" />
          </label>
          <label className="ojolali-field">Catatan khusus <span className="ojolali-optional">(opsional)</span>
            <textarea name="note" value={form.note} onChange={updateForm} rows="3" placeholder="Contoh: paha, nasi jeruk, sambal dipisah" />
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
          <section className="ojolali-zoom-dialog" role="dialog" aria-modal="true" aria-label="Perbesar menu Kedai Ayam 23">
            <div className="ojolali-zoom-toolbar">
              <span>Menu Kedai Ayam 23 · {Math.round(zoom * 100)}%</span>
              <div>
                <button type="button" aria-label="Perkecil menu" onClick={() => setZoom((current) => Math.max(1, current - 0.25))}>−</button>
                <button type="button" aria-label="Perbesar menu" onClick={() => setZoom((current) => Math.min(2.5, current + 0.25))}>+</button>
                <button type="button" aria-label="Tutup menu" onClick={() => setZoomOpen(false)}>×</button>
              </div>
            </div>
            <div className="ojolali-zoom-canvas"><img src="/menu-kedai-ayam-23.svg" alt="Menu lengkap Kedai Ayam 23 tanpa harga" style={{ width: `${zoom * 100}%` }} /></div>
          </section>
        </div>
      )}
    </main>
  )
}

export default KedaiAyam23OrderPage
