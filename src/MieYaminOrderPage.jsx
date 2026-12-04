import { useEffect, useState } from 'react'
import './OjolaliOrderPage.css'
import MenuPhotoUpload from './MenuPhotoUpload'
import OrderConfirmDialog from './OrderConfirmDialog'
import OrderQuantityGroup from './OrderQuantityGroup'

const whatsappNumber = '6282112507867'

const foodGroups = [
  {
    label: 'Mie Ayam / Yamin',
    items: [
      ['Mie Ayam / Yamin Biasa', '16.000'], ['Mie Ayam / Yamin Pangsit Biasa', '20.000'],
      ['Mie Ayam / Yamin Bakso Biasa', '20.000'], ['Mie Ayam / Yamin Komplit Biasa', '25.000'],
      ['Mie Ayam Yamin 1½ Biasa', '23.000'], ['Mie Ayam Yamin 1½ Pangsit', '26.000'],
      ['Mie Ayam Yamin 1½ Bakso', '27.000'], ['Mie Ayam Yamin 1½ Komplit', '29.000'],
      ['Mie Ayam Double', '32.000'],
    ],
  },
  {
    label: 'Bihun Ayam / Yamin',
    items: [
      ['Bihun Ayam / Yamin Biasa', '16.000'], ['Bihun Ayam / Yamin Pangsit', '20.000'],
      ['Bihun Ayam / Yamin Bakso', '20.000'], ['Bihun Ayam / Yamin Komplit', '25.000'],
      ['Bihun Ayam / Yamin 1½ Biasa', '23.000'], ['Bihun Ayam / Yamin 1½ Pangsit', '26.000'],
      ['Bihun Ayam / Yamin 1½ Bakso', '27.000'], ['Bihun Ayam / Yamin 1½ Komplit', '29.000'],
      ['Bihun Ayam / Yamin Double', '32.000'],
    ],
  },
  {
    label: 'Kwetiaw Ayam / Yamin',
    items: [
      ['Kwetiaw Ayam / Yamin Biasa', '16.000'], ['Kwetiaw Ayam / Yamin Pangsit', '20.000'],
      ['Kwetiaw Ayam / Yamin Bakso', '20.000'], ['Kwetiaw Ayam / Yamin Komplit', '25.000'],
      ['Kwetiaw Ayam / Yamin 1½ Bakso', '27.000'], ['Kwetiaw Ayam / Yamin 1½ Pangsit', '26.000'],
      ['Kwetiaw Ayam / Yamin 1½ Komplit', '29.000'], ['Kwetiaw Ayam Double', '32.000'],
    ],
  },
]
const extraOptions = [['Pangsit isi 6', '16.000'], ['Bakso isi 5', '16.000']]
const foodOptionGroups = foodGroups.map((group) => ({
  label: group.label,
  items: group.items.map(([name, price]) => ({ value: name, label: `${name} — Rp ${price}` })),
}))
const extraOptionGroups = [{
  label: 'Menu pelengkap',
  items: extraOptions.map(([name, price]) => ({ value: name, label: `${name} — Rp ${price}` })),
}]

function whatsappLink(message) {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
}

function joinOrderItems(items) {
  if (items.length < 2) return items[0] || ''
  if (items.length === 2) return `${items[0]} dan ${items[1]}`
  return `${items.slice(0, -1).join(', ')}, dan ${items.at(-1)}`
}

function MieYaminOrderPage() {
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

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  const directMessage = 'Halo Mie Yamin Samping Untar! Saya mau tanya dan pesan menu. Berapa harganya ya?'
  const submitOrder = (event) => {
    event.preventDefault()
    const name = form.name.trim()
    const order = joinOrderItems(['food', 'extra'].flatMap((category) => selections[category].slice(0, Number(quantities[category]) || 0).filter(Boolean)))
    const parts = [name ? `Halo, nama saya ${name}. Saya ingin memesan${order ? ` ${order}` : ' menu Mie Yamin'} ya. Berapa harganya ya?` : `Halo, saya ingin memesan${order ? ` ${order}` : ' menu Mie Yamin'} ya. Berapa harganya ya?`]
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
    <main className="ojolali-page mie-yamin-page">
      <header className="ojolali-header">
        <a className="ojolali-back" href="/#kios">← Kembali ke daftar kios</a>
        <p className="ojolali-eyebrow">Kios dekat Untar</p>
        <h1>Mie Yamin<br /><span>Samping Untar</span></h1>
        <p className="ojolali-subtitle">Menu & pemesanan</p>
      </header>

      <section className="ojolali-menu-card" aria-labelledby="mie-yamin-menu-title">
        <div className="ojolali-section-heading">
          <div><p className="ojolali-eyebrow">Lihat dulu, pilih nanti</p><h2 id="mie-yamin-menu-title">Menu Mie Yamin</h2></div>
          <button className="ojolali-zoom-trigger" type="button" onClick={() => { setZoom(1); setZoomOpen(true) }}>⊕ Perbesar menu</button>
        </div>
        <button className="ojolali-poster-button" type="button" aria-label="Buka menu untuk diperbesar" onClick={() => { setZoom(1); setZoomOpen(true) }}>
          <img className="ojolali-poster" src="/menu-mie-yamin-samping-untar.svg" alt="Ilustrasi menu Mie Yamin Samping Untar dengan daftar mie, bihun, dan kwetiaw" />
        </button>
        <p className="ojolali-hint">Ketuk menu untuk memperbesar. Harga atau ketersediaan bisa dikonfirmasi ke kios.</p>
      </section>

      <MenuPhotoUpload kioskSlug="mie-yamin" kioskName="Mie Yamin" />

      <section className="ojolali-form-card" aria-labelledby="mie-yamin-form-title">
        <p className="ojolali-eyebrow">Biar pesananmu langsung siap dikirim</p>
        <h2 id="mie-yamin-form-title">Isi pesananmu</h2>
        <p className="ojolali-form-intro">Form ini opsional. Pilih yang kamu mau, nanti WhatsApp terbuka dengan pesan yang sudah dirangkai.</p>
        <form onSubmit={submitOrder}>
          <label className="ojolali-field">Nama
            <input name="name" value={form.name} onChange={update} placeholder="Contoh: Valen" autoComplete="given-name" />
          </label>
          <div className="ojolali-select-grid order-categories mie-yamin-select-grid">
            <OrderQuantityGroup id="mie-yamin-food" label="Makanan" quantity={quantities.food} selections={selections.food} groups={foodOptionGroups} onQuantityChange={(value) => updateQuantity('food', value)} onSelectionChange={(index, value) => updateSelection('food', index, value)} />
            <OrderQuantityGroup id="mie-yamin-extra" label="Tambahan" quantity={quantities.extra} selections={selections.extra} groups={extraOptionGroups} onQuantityChange={(value) => updateQuantity('extra', value)} onSelectionChange={(index, value) => updateSelection('extra', index, value)} />
          </div>
          <label className="ojolali-field">Tempat pengambilan makanan
            <input name="pickup" value={form.pickup} onChange={update} placeholder="Contoh: kios Mie Yamin Samping Untar" />
          </label>
          <label className="ojolali-field">Catatan khusus <span className="ojolali-optional">(opsional)</span>
            <textarea name="note" value={form.note} onChange={update} rows="3" placeholder="Contoh: pangsitnya dipisah, ya" />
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
          <section className="ojolali-zoom-dialog" role="dialog" aria-modal="true" aria-label="Perbesar menu Mie Yamin">
            <div className="ojolali-zoom-toolbar">
              <span>Menu Mie Yamin · {Math.round(zoom * 100)}%</span>
              <div>
                <button type="button" aria-label="Perkecil menu" onClick={() => setZoom((current) => Math.max(1, current - 0.25))}>−</button>
                <button type="button" aria-label="Perbesar menu" onClick={() => setZoom((current) => Math.min(2.5, current + 0.25))}>+</button>
                <button type="button" aria-label="Tutup menu" onClick={() => setZoomOpen(false)}>×</button>
              </div>
            </div>
            <div className="ojolali-zoom-canvas"><img src="/menu-mie-yamin-samping-untar.svg" alt="Menu lengkap Mie Yamin Samping Untar" style={{ width: `${zoom * 100}%` }} /></div>
          </section>
        </div>
      )}
    </main>
  )
}

export default MieYaminOrderPage
