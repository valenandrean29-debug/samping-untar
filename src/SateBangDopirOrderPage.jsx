import { useEffect, useState } from 'react'
import './OjolaliOrderPage.css'
import MenuPhotoUpload from './MenuPhotoUpload'
import OrderConfirmDialog from './OrderConfirmDialog'
import OrderQuantityGroup from './OrderQuantityGroup'

const whatsappNumber = '6283171936128'

const foodGroups = [
  {
    label: 'Makanan',
    items: [
      '10 Sate Campur (5 tusuk ayam + 5 tusuk kambing)',
      'Nasi Putih', 'Kuah Sop Kambing', 'Lontong', 'Sop Kambing',
    ],
  },
  {
    label: 'Sate Ayam Fitnes',
    items: ['10 Sate Ayam Fitnes', '15 Sate Ayam Fitnes', '20 Sate Ayam Fitnes'],
  },
  {
    label: 'Sate Ayam',
    items: ['10 Sate Ayam', '15 Sate Ayam', '20 Sate Ayam'],
  },
  {
    label: 'Sate Taichan',
    items: ['10 Sate Taichan', '15 Sate Taichan', '20 Sate Taichan'],
  },
  {
    label: 'Sate Kambing',
    items: ['10 Sate Kambing', '15 Sate Kambing', '20 Sate Kambing'],
  },
  {
    label: 'Sate Daging Sapi',
    items: ['10 Sate Daging Sapi', '15 Sate Daging Sapi', '20 Sate Daging Sapi'],
  },
]

const toOptionGroups = (groups) => groups.map((group) => ({
  label: group.label,
  items: group.items.map((name) => ({ value: name, label: name })),
}))
const foodOptionGroups = toOptionGroups(foodGroups)
const drinkOptionGroups = toOptionGroups([{ label: 'Minuman', items: ['Es Teh Manis', 'Teh Manis Panas'] }])

function whatsappLink(message) {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
}

function joinOrderItems(items) {
  if (items.length < 2) return items[0] || ''
  if (items.length === 2) return `${items[0]} dan ${items[1]}`
  return `${items.slice(0, -1).join(', ')}, dan ${items.at(-1)}`
}

function SateBangDopirOrderPage() {
  const [zoomOpen, setZoomOpen] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [pendingWhatsAppUrl, setPendingWhatsAppUrl] = useState('')
  const [quantities, setQuantities] = useState({ food: 1, drink: 0 })
  const [selections, setSelections] = useState({ food: [''], drink: [] })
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

  const directMessage = 'Halo Sate Bang Dopir! Saya mau tanya dan pesan menu. Berapa harganya ya?'
  const submitOrder = (event) => {
    event.preventDefault()
    const name = form.name.trim()
    const orderedItems = ['food', 'drink'].flatMap((category) => selections[category].slice(0, Number(quantities[category]) || 0).filter(Boolean))
    const order = joinOrderItems(orderedItems)
    const parts = [name ? `Halo, nama saya ${name}. Saya ingin memesan${order ? ` ${order}` : ' menu Sate Bang Dopir'} ya. Berapa harganya ya?` : `Halo, saya ingin memesan${order ? ` ${order}` : ' menu Sate Bang Dopir'} ya. Berapa harganya ya?`]
    if (form.pickup.trim()) parts.push(`Nanti saya ambil di ${form.pickup.trim()}.`)
    if (form.note.trim()) parts.push(`Catatan: ${form.note.trim()}.`)
    setPendingWhatsAppUrl(whatsappLink(parts.join(' ')))
  }
  const continueToWhatsApp = () => {
    if (pendingWhatsAppUrl) window.location.href = pendingWhatsAppUrl
  }

  return (
    <main className="ojolali-page sate-bang-dopir-page">
      <header className="ojolali-header">
        <a className="ojolali-back" href="/#kios">← Kembali ke daftar kios</a>
        <p className="ojolali-eyebrow">Kios dekat Untar</p>
        <h1>Sate Bang<br /><span>Dopir</span></h1>
        <p className="ojolali-subtitle">Menu & pemesanan</p>
      </header>

      <section className="ojolali-menu-card" aria-labelledby="sate-bang-dopir-menu-title">
        <div className="ojolali-section-heading">
          <div><p className="ojolali-eyebrow">Lihat dulu, pilih nanti</p><h2 id="sate-bang-dopir-menu-title">Menu Sate Bang Dopir</h2></div>
          <button className="ojolali-zoom-trigger" type="button" onClick={() => { setZoom(1); setZoomOpen(true) }}>⊕ Perbesar menu</button>
        </div>
        <button className="ojolali-poster-button" type="button" aria-label="Buka menu untuk diperbesar" onClick={() => { setZoom(1); setZoomOpen(true) }}>
          <img className="ojolali-poster" src="/menu-sate-bang-dopir.svg" alt="Ilustrasi pixel menu Sate Bang Dopir tanpa harga" />
        </button>
        <p className="ojolali-hint">Ketuk menu untuk memperbesar. Harga dan ketersediaan bisa ditanyakan langsung ke penjual.</p>
      </section>

      <MenuPhotoUpload kioskSlug="sate-bang-dopir" kioskName="Sate Bang Dopir" />

      <section className="ojolali-form-card" aria-labelledby="sate-bang-dopir-form-title">
        <p className="ojolali-eyebrow">Biar pesananmu langsung siap dikirim</p>
        <h2 id="sate-bang-dopir-form-title">Isi pesananmu</h2>
        <p className="ojolali-form-intro">Atur jumlah sate, makanan, atau minuman, lalu pilih menu untuk tiap pesanan. Form ini opsional.</p>
        <form onSubmit={submitOrder}>
          <label className="ojolali-field">Nama
            <input name="name" value={form.name} onChange={updateForm} placeholder="Contoh: Valen" autoComplete="given-name" />
          </label>
          <div className="ojolali-select-grid order-categories sate-select-grid">
            <OrderQuantityGroup id="sate-dopir-food" label="Makanan" quantity={quantities.food} selections={selections.food} groups={foodOptionGroups} onQuantityChange={(value) => updateQuantity('food', value)} onSelectionChange={(index, value) => updateSelection('food', index, value)} />
            <OrderQuantityGroup id="sate-dopir-drink" label="Minuman" quantity={quantities.drink} selections={selections.drink} groups={drinkOptionGroups} onQuantityChange={(value) => updateQuantity('drink', value)} onSelectionChange={(index, value) => updateSelection('drink', index, value)} />
          </div>
          <label className="ojolali-field">Tempat pengambilan makanan
            <input name="pickup" value={form.pickup} onChange={updateForm} placeholder="Contoh: kios Sate Bang Dopir" />
          </label>
          <label className="ojolali-field">Catatan khusus <span className="ojolali-optional">(opsional)</span>
            <textarea name="note" value={form.note} onChange={updateForm} rows="3" placeholder="Contoh: bumbu kacangnya dipisah, ya" />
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
          <section className="ojolali-zoom-dialog" role="dialog" aria-modal="true" aria-label="Perbesar menu Sate Bang Dopir">
            <div className="ojolali-zoom-toolbar">
              <span>Menu Sate Bang Dopir · {Math.round(zoom * 100)}%</span>
              <div>
                <button type="button" aria-label="Perkecil menu" onClick={() => setZoom((current) => Math.max(1, current - 0.25))}>−</button>
                <button type="button" aria-label="Perbesar menu" onClick={() => setZoom((current) => Math.min(2.5, current + 0.25))}>+</button>
                <button type="button" aria-label="Tutup menu" onClick={() => setZoomOpen(false)}>×</button>
              </div>
            </div>
            <div className="ojolali-zoom-canvas"><img src="/menu-sate-bang-dopir.svg" alt="Menu lengkap Sate Bang Dopir tanpa harga" style={{ width: `${zoom * 100}%` }} /></div>
          </section>
        </div>
      )}
    </main>
  )
}

export default SateBangDopirOrderPage

