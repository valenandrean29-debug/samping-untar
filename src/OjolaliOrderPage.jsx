import { useEffect, useState } from 'react'
import './OjolaliOrderPage.css'
import MenuPhotoUpload from './MenuPhotoUpload'
import OrderConfirmDialog from './OrderConfirmDialog'
import OrderQuantityGroup from './OrderQuantityGroup'

const whatsappNumber = '628174807745'

const menuOptions = {
  food: [
    'Nasi Ayam Bakar', 'Nasi Ayam Goreng Kremes', 'Nasi Ayam Bakar Goreng (ABG)', 'Nasi Ayam Penyet',
    'Nasi Ikan Gurame Bakar/Goreng', 'Nasi Ikan Bawal/Kue Bakar', 'Nasi Ikan Bawal/Kue Goreng',
    'Nasi Iga Bakar Sapi', 'Nasi Sop Iga Sapi', 'Ayam Bakar', 'Ayam Goreng Kremes',
    'Ayam Bakar Goreng (ABG)', 'Ayam Penyet', 'Ikan Gurame Bakar/Goreng', 'Ikan Bawal/Kue Bakar',
    'Ikan Bawal/Kue Goreng', 'Iga Bakar Sapi', 'Sop Iga Sapi',
  ],
  drink: ['Es Teh Manis', 'Es Teh Tawar', 'Teh Tawar', 'Es Jeruk', 'Jeruk Panas', 'Aqua'],
  extra: ['Nasi Putih', 'Nasi Merah', 'Nasi Uduk', 'Sayur Asam', 'Cah Kangkung', 'Tahu', 'Tempe', 'Kremes', 'Kuah'],
}

function whatsappLink(message) {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
}

function joinOrderItems(items) {
  if (items.length < 2) return items[0] || ''
  if (items.length === 2) return `${items[0]} dan ${items[1]}`
  return `${items.slice(0, -1).join(', ')}, dan ${items.at(-1)}`
}

function makeOptionGroups(label, items) {
  return [{ label, items: items.map((item) => ({ value: item, label: item })) }]
}

function OjolaliOrderPage() {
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

  const directMessage = 'Halo Ojolali! Saya mau tanya dan pesan menu. Berapa harganya ya?'
  const submitOrder = (event) => {
    event.preventDefault()
    const name = form.name.trim()
    const orderedItems = ['food', 'drink', 'extra'].flatMap((category) => selections[category].slice(0, Number(quantities[category]) || 0).filter(Boolean))
    const order = joinOrderItems(orderedItems)
    const parts = [name ? `Halo, nama saya ${name}. Saya ingin memesan${order ? ` ${order}` : ' menu Ojolali'} ya. Berapa harganya ya?` : `Halo, saya ingin memesan${order ? ` ${order}` : ' menu Ojolali'} ya. Berapa harganya ya?`]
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

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))

  return (
    <main className="ojolali-page">
      <header className="ojolali-header">
        <a className="ojolali-back" href="/#kios">← Kembali ke daftar kios</a>
        <p className="ojolali-eyebrow">Kios dekat Untar</p>
        <h1>Ayam Bakar<br /><span>Ojo Lali</span></h1>
        <p className="ojolali-subtitle">Tomang · Menu & pemesanan</p>
      </header>

      <section className="ojolali-menu-card" aria-labelledby="ojolali-menu-title">
        <div className="ojolali-section-heading">
          <div><p className="ojolali-eyebrow">Lihat dulu, pilih nanti</p><h2 id="ojolali-menu-title">Menu Ojolali</h2></div>
          <button className="ojolali-zoom-trigger" type="button" onClick={() => { setZoom(1); setZoomOpen(true) }}>⊕ Perbesar menu</button>
        </div>
        <button className="ojolali-poster-button" type="button" aria-label="Buka menu untuk diperbesar" onClick={() => { setZoom(1); setZoomOpen(true) }}>
          <img className="ojolali-poster" src="/menu-ayam-bakar-ojolali-tomang.svg" alt="Ilustrasi menu Ayam Bakar Ojo Lali Tomang dengan daftar makanan dan minuman" />
        </button>
        <p className="ojolali-hint">Ketuk menu untuk memperbesar. Harga atau ketersediaan bisa dikonfirmasi ke kios.</p>
      </section>

      <MenuPhotoUpload kioskSlug="ojolali" kioskName="Ayam Bakar Ojo Lali Tomang" />

      <section className="ojolali-form-card" aria-labelledby="ojolali-form-title">
        <p className="ojolali-eyebrow">Biar pesananmu langsung siap dikirim</p>
        <h2 id="ojolali-form-title">Isi pesananmu</h2>
        <p className="ojolali-form-intro">Form ini opsional. Pilih yang kamu mau, nanti WhatsApp terbuka dengan pesan yang sudah dirangkai.</p>
        <form onSubmit={submitOrder}>
          <label className="ojolali-field">Nama
            <input name="name" value={form.name} onChange={update} placeholder="Contoh: Valen" autoComplete="given-name" />
          </label>
          <div className="ojolali-select-grid order-categories">
            <OrderQuantityGroup id="ojolali-food" label="Makanan" quantity={quantities.food} selections={selections.food} groups={makeOptionGroups('Pilihan makanan', menuOptions.food)} onQuantityChange={(value) => updateQuantity('food', value)} onSelectionChange={(index, value) => updateSelection('food', index, value)} />
            <OrderQuantityGroup id="ojolali-drink" label="Minuman" quantity={quantities.drink} selections={selections.drink} groups={makeOptionGroups('Pilihan minuman', menuOptions.drink)} onQuantityChange={(value) => updateQuantity('drink', value)} onSelectionChange={(index, value) => updateSelection('drink', index, value)} />
            <OrderQuantityGroup id="ojolali-extra" label="Tambahan" quantity={quantities.extra} selections={selections.extra} groups={makeOptionGroups('Pilihan tambahan', menuOptions.extra)} onQuantityChange={(value) => updateQuantity('extra', value)} onSelectionChange={(index, value) => updateSelection('extra', index, value)} />
          </div>
          <label className="ojolali-field">Tempat pengambilan makanan
            <input name="pickup" value={form.pickup} onChange={update} placeholder="Contoh: kios Ojolali Tomang" />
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
          <section className="ojolali-zoom-dialog" role="dialog" aria-modal="true" aria-label="Perbesar menu Ojolali">
            <div className="ojolali-zoom-toolbar">
              <span>Menu Ojolali · {Math.round(zoom * 100)}%</span>
              <div>
                <button type="button" aria-label="Perkecil menu" onClick={() => setZoom((current) => Math.max(1, current - 0.25))}>−</button>
                <button type="button" aria-label="Perbesar menu" onClick={() => setZoom((current) => Math.min(2.5, current + 0.25))}>+</button>
                <button type="button" aria-label="Tutup menu" onClick={() => setZoomOpen(false)}>×</button>
              </div>
            </div>
            <div className="ojolali-zoom-canvas"><img src="/menu-ayam-bakar-ojolali-tomang.svg" alt="Menu lengkap Ayam Bakar Ojo Lali Tomang" style={{ width: `${zoom * 100}%` }} /></div>
          </section>
        </div>
      )}
    </main>
  )
}

export default OjolaliOrderPage
