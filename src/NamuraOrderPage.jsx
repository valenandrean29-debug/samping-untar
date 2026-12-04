import { useEffect, useState } from 'react'
import './OjolaliOrderPage.css'
import MenuPhotoUpload from './MenuPhotoUpload'
import OrderConfirmDialog from './OrderConfirmDialog'
import OrderQuantityGroup from './OrderQuantityGroup'

const whatsappNumber = '62895413528767'

const menuGroups = [
  {
    label: 'Nasi Goreng',
    items: [
      'Nasi Goreng Katsu', 'Nasi Goreng Seafood', 'Nasi Goreng Special', 'Nasi Goreng Singapore',
      'Nasi Goreng Ayam', 'Nasi Goreng Sosis', 'Nasi Goreng Bakso', 'Nasi Goreng Mawut',
      'Nasi Goreng Sapi', 'Nasi Goreng Teri Medan',
    ],
  },
  {
    label: 'Mie',
    items: [
      'Mie Goreng Sapi', 'Mie Goreng Seafood', 'Mie Goreng Ayam', 'Mie Goreng Sosis',
      'Mie Goreng Bakso', 'Mie Siram Sapi', 'Mie Siram Ayam', 'Mie Siram Sosis',
      'Mie Siram Bakso', 'Mie Siram Seafood',
    ],
  },
  {
    label: 'Bihun',
    items: [
      'Bihun Goreng Sapi', 'Bihun Goreng Seafood', 'Bihun Goreng Ayam', 'Bihun Goreng Sosis',
      'Bihun Goreng Bakso', 'Bihun Siram Sapi', 'Bihun Siram Seafood', 'Bihun Siram Ayam',
      'Bihun Siram Sosis', 'Bihun Siram Bakso',
    ],
  },
  {
    label: 'Kwetiau',
    items: [
      'Kwetiau Goreng Ayam', 'Kwetiau Goreng Sapi', 'Kwetiau Goreng Seafood', 'Kwetiau Goreng Sosis',
      'Kwetiau Goreng Bakso', 'Kwetiau Siram Sapi', 'Kwetiau Siram Ayam', 'Kwetiau Siram Sosis',
      'Kwetiau Siram Bakso', 'Kwetiau Siram Seafood',
    ],
  },
  {
    label: 'Nasi + Ayam',
    items: [
      'Nasi + Ayam Goreng Mentega', 'Nasi + Ayam Goreng BBQ', 'Nasi + Ayam Goreng Asam Manis',
      'Nasi + Ayam Goreng Kuluyuk', 'Nasi + Ayam Goreng Katsu', 'Nasi + Ayam Goreng Sambal Bawang',
      'Nasi + Ayam Keju Meleleh', 'Nasi + Ayam Goreng Lada Hitam', 'Nasi + Ayam Goreng Nanking',
      'Nasi + Ayam Goreng Rica-rica', 'Nasi + Ayam Goreng Tempura', 'Nasi + Ayam Saus Padang',
      'Nasi + Ayam Goreng Bistik',
    ],
  },
  {
    label: 'Nasi + Cumi',
    items: [
      'Nasi + Cumi Goreng Mentega', 'Nasi + Cumi BBQ', 'Nasi + Cumi Tempura',
      'Nasi + Cumi Asam Manis', 'Nasi + Cumi Kuluyuk', 'Nasi + Cumi Lada Hitam',
      'Nasi + Cumi Nanking', 'Nasi + Cumi Rica-rica', 'Nasi + Cumi Saus Padang',
    ],
  },
  {
    label: 'Nasi + Sapi',
    items: [
      'Nasi + Sapi Goreng Mentega', 'Nasi + Sapi BBQ', 'Nasi + Sapi Goreng Tempura',
      'Nasi + Sapi Goreng Kuluyuk', 'Nasi + Sapi Goreng Asam Manis', 'Nasi + Sapi Goreng Lada Hitam',
      'Nasi + Sapi Goreng Rica-rica', 'Nasi + Sapi Goreng Nanking', 'Nasi + Sapi Saus Padang',
    ],
  },
  {
    label: 'Nasi + Sayur',
    items: ['Cap Cay Kuah', 'Cap Cay Goreng', 'Sapo Tahu', 'Mun Tahu', 'Sop Ayam'],
  },
]

const foodOptionGroups = menuGroups.map((group) => ({
  label: group.label,
  items: group.items.map((name) => ({ value: name, label: name })),
}))

function whatsappLink(message) {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
}

function joinOrderItems(items) {
  if (items.length < 2) return items[0] || ''
  if (items.length === 2) return `${items[0]} dan ${items[1]}`
  return `${items.slice(0, -1).join(', ')}, dan ${items.at(-1)}`
}

function NamuraOrderPage() {
  const [zoomOpen, setZoomOpen] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [pendingWhatsAppUrl, setPendingWhatsAppUrl] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [selections, setSelections] = useState([''])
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
  const updateQuantity = (rawValue) => {
    const value = rawValue === '' ? '' : Math.max(0, Math.min(20, Number.parseInt(rawValue, 10) || 0))
    setQuantity(value)
    if (value !== '') setSelections((current) => Array.from({ length: value }, (_, index) => current[index] || ''))
  }
  const updateSelection = (index, value) => setSelections((current) => {
    const next = [...current]
    next[index] = value
    return next
  })

  const directMessage = 'Halo Nasi Goreng Namura! Saya mau tanya dan pesan menu. Berapa harganya ya?'
  const submitOrder = (event) => {
    event.preventDefault()
    const name = form.name.trim()
    const order = joinOrderItems(selections.slice(0, Number(quantity) || 0).filter(Boolean))
    const parts = [name ? `Halo, nama saya ${name}. Saya ingin memesan${order ? ` ${order}` : ' menu Nasi Goreng Namura'} ya. Berapa harganya ya?` : `Halo, saya ingin memesan${order ? ` ${order}` : ' menu Nasi Goreng Namura'} ya. Berapa harganya ya?`]
    if (form.pickup.trim()) parts.push(`Nanti saya ambil di ${form.pickup.trim()}.`)
    if (form.note.trim()) parts.push(`Catatan: ${form.note.trim()}.`)
    setPendingWhatsAppUrl(whatsappLink(parts.join(' ')))
  }

  const continueToWhatsApp = () => {
    if (pendingWhatsAppUrl) window.location.href = pendingWhatsAppUrl
  }

  return (
    <main className="ojolali-page namura-page">
      <header className="ojolali-header">
        <a className="ojolali-back" href="/#kios">← Kembali ke daftar kios</a>
        <p className="ojolali-eyebrow">Kios dekat Untar</p>
        <h1>Nasi Goreng<br /><span>Namura</span></h1>
        <p className="ojolali-subtitle">Menu & pemesanan</p>
      </header>

      <section className="ojolali-menu-card" aria-labelledby="namura-menu-title">
        <div className="ojolali-section-heading">
          <div><p className="ojolali-eyebrow">Lihat dulu, pilih nanti</p><h2 id="namura-menu-title">Menu Nasi Goreng Namura</h2></div>
          <button className="ojolali-zoom-trigger" type="button" onClick={() => { setZoom(1); setZoomOpen(true) }}>⊕ Perbesar menu</button>
        </div>
        <button className="ojolali-poster-button" type="button" aria-label="Buka menu untuk diperbesar" onClick={() => { setZoom(1); setZoomOpen(true) }}>
          <img className="ojolali-poster" src="/menu-nasi-goreng-namura.svg" alt="Ilustrasi menu Nasi Goreng Namura tanpa harga, dikelompokkan berdasarkan jenis hidangan" />
        </button>
        <p className="ojolali-hint">Ketuk menu untuk memperbesar. Harga dan ketersediaan bisa ditanyakan langsung ke kios.</p>
      </section>

      <MenuPhotoUpload kioskSlug="namura" kioskName="Nasi Goreng Namura" />

      <section className="ojolali-form-card" aria-labelledby="namura-form-title">
        <p className="ojolali-eyebrow">Biar pesananmu langsung siap dikirim</p>
        <h2 id="namura-form-title">Isi pesananmu</h2>
        <p className="ojolali-form-intro">Tentukan jumlah makanan, lalu pilih menu untuk setiap pesanan. Form ini opsional.</p>
        <form onSubmit={submitOrder}>
          <label className="ojolali-field">Nama
            <input name="name" value={form.name} onChange={updateForm} placeholder="Contoh: Valen" autoComplete="given-name" />
          </label>
          <div className="ojolali-select-grid order-categories namura-select-grid">
            <OrderQuantityGroup id="namura-food" label="Makanan" quantity={quantity} selections={selections} groups={foodOptionGroups} onQuantityChange={updateQuantity} onSelectionChange={updateSelection} />
          </div>
          <label className="ojolali-field">Tempat pengambilan makanan
            <input name="pickup" value={form.pickup} onChange={updateForm} placeholder="Contoh: kios Nasi Goreng Namura" />
          </label>
          <label className="ojolali-field">Catatan khusus <span className="ojolali-optional">(opsional)</span>
            <textarea name="note" value={form.note} onChange={updateForm} rows="3" placeholder="Contoh: tidak pedas, ya" />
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
          <section className="ojolali-zoom-dialog" role="dialog" aria-modal="true" aria-label="Perbesar menu Nasi Goreng Namura">
            <div className="ojolali-zoom-toolbar">
              <span>Menu Namura · {Math.round(zoom * 100)}%</span>
              <div>
                <button type="button" aria-label="Perkecil menu" onClick={() => setZoom((current) => Math.max(1, current - 0.25))}>−</button>
                <button type="button" aria-label="Perbesar menu" onClick={() => setZoom((current) => Math.min(2.5, current + 0.25))}>+</button>
                <button type="button" aria-label="Tutup menu" onClick={() => setZoomOpen(false)}>×</button>
              </div>
            </div>
            <div className="ojolali-zoom-canvas"><img src="/menu-nasi-goreng-namura.svg" alt="Menu lengkap Nasi Goreng Namura tanpa harga" style={{ width: `${zoom * 100}%` }} /></div>
          </section>
        </div>
      )}
    </main>
  )
}

export default NamuraOrderPage
