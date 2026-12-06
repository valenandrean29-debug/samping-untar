import { useEffect, useState } from 'react'
import './OjolaliOrderPage.css'
import MenuPhotoUpload from './MenuPhotoUpload'
import OrderConfirmDialog from './OrderConfirmDialog'
import OrderQuantityGroup from './OrderQuantityGroup'

const whatsappNumber = '6281398020989'
const savoryItems = [
  'Pempek kulit',
  'Bakso goreng',
  'Pangsit rebus chili oil',
  'Pangsit goreng chili oil',
  'Dimsum goreng keju lumer',
  'Tahu bakso keju lumer',
  'Tahu jeletot',
  'Tahu bakso original',
]
const risolItems = [
  'Risol coklat double cheese',
  'Risol matcha double cheese',
  'Risol smokebeef mental moza',
  'Risol pizza bolognese',
]
const menuGroups = [
  { label: 'Semua menu · Rp3.500', price: 3500, items: savoryItems },
  { label: 'Aneka risol · Rp7.000', price: 7000, items: risolItems },
]
const foodOptionGroups = menuGroups.map((group) => ({
  label: group.label,
  items: group.items.map((name) => ({ value: name, label: name })),
}))
const itemPrices = Object.fromEntries(menuGroups.flatMap((group) => group.items.map((name) => [name, group.price])))

function whatsappLink(message) {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
}

function CemilanMamaBoyenOrderPage() {
  const [zoomOpen, setZoomOpen] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [pendingWhatsAppUrl, setPendingWhatsAppUrl] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [selections, setSelections] = useState([''])
  const [form, setForm] = useState({ name: '', pickup: '', note: '' })
  const [validationError, setValidationError] = useState('')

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

  const submitOrder = (event) => {
    event.preventDefault()
    const count = Number(quantity) || 0
    const selectedItems = selections.slice(0, count)
    if (!count || selectedItems.length !== count || selectedItems.some((item) => !item)) {
      setValidationError('Pilih makanan untuk setiap jumlah pesanan yang kamu masukkan.')
      return
    }
    setValidationError('')
    const total = selectedItems.reduce((sum, item) => sum + itemPrices[item], 0)
    const parts = [form.name.trim() ? `Halo, nama saya ${form.name.trim()}. Saya ingin memesan:` : 'Halo, saya ingin memesan:']
    selectedItems.forEach((item, index) => parts.push(`${index + 1}. ${item} — Rp${itemPrices[item].toLocaleString('id-ID')}`))
    parts.push(`Perkiraan total: Rp${total.toLocaleString('id-ID')}`)
    if (form.pickup.trim()) parts.push(`Nanti saya ambil di ${form.pickup.trim()}.`)
    if (form.note.trim()) parts.push(`Catatan: ${form.note.trim()}.`)
    parts.push('Mohon konfirmasi ketersediaan dan total pesanannya ya.')
    setPendingWhatsAppUrl(whatsappLink(parts.join('\n')))
  }

  const continueToWhatsApp = () => {
    if (pendingWhatsAppUrl) window.location.href = pendingWhatsAppUrl
  }
  const directMessage = 'Halo Cemilan Mama Boyen! Saya mau tanya menu dan ketersediaannya.'

  return (
    <main className="ojolali-page namura-page cemilan-mama-boyen-page">
      <header className="ojolali-header">
        <a className="ojolali-back" href="/#kios">← Kembali ke daftar kios</a>
        <p className="ojolali-eyebrow">Kios dekat Untar</p>
        <h1><span>Cemilan Mama Boyen</span></h1>
        <p className="ojolali-subtitle">Menu &amp; pemesanan</p>
      </header>

      <section className="ojolali-menu-card" aria-labelledby="cemilan-menu-title">
        <div className="ojolali-section-heading">
          <div><p className="ojolali-eyebrow">Gorengan, tahu, dimsum &amp; risol</p><h2 id="cemilan-menu-title">Menu Cemilan Mama Boyen</h2></div>
          <button className="ojolali-zoom-trigger" type="button" onClick={() => { setZoom(1); setZoomOpen(true) }}>⊕ Perbesar menu</button>
        </div>
        <button className="ojolali-poster-button" type="button" aria-label="Buka menu Cemilan Mama Boyen untuk diperbesar" onClick={() => { setZoom(1); setZoomOpen(true) }}>
          <img className="ojolali-poster" src="/menu-cemilan-mama-boyen.svg" alt="Poster menu pixel Cemilan Mama Boyen; semua menu Rp3.500 dan aneka risol Rp7.000" />
        </button>
        <p className="ojolali-hint">Harga sesuai daftar menu. Ketuk poster untuk memperbesar.</p>
      </section>

      <MenuPhotoUpload kioskSlug="cemilan-mama-boyen" kioskName="Cemilan Mama Boyen" />

      <section className="ojolali-form-card" aria-labelledby="cemilan-form-title">
        <p className="ojolali-eyebrow">Biar pesananmu langsung siap dikirim</p>
        <h2 id="cemilan-form-title">Isi pesananmu</h2>
        <p className="ojolali-form-intro">Tentukan jumlah, lalu pilih menu untuk setiap pesanan. Harga dihitung otomatis dari pilihan menu.</p>
        <form onSubmit={submitOrder}>
          <label className="ojolali-field">Nama
            <input name="name" value={form.name} onChange={updateForm} placeholder="Contoh: Valen" autoComplete="given-name" />
          </label>
          <div className="ojolali-select-grid namura-select-grid">
            <OrderQuantityGroup id="cemilan-food" label="Cemilan" quantity={quantity} selections={selections} groups={foodOptionGroups} onQuantityChange={updateQuantity} onSelectionChange={updateSelection} />
          </div>
          {validationError && <p className="dkriuk-form-error" role="alert">{validationError}</p>}
          <label className="ojolali-field">Tempat pengambilan makanan
            <input name="pickup" value={form.pickup} onChange={updateForm} placeholder="Contoh: kios Cemilan Mama Boyen" />
          </label>
          <label className="ojolali-field">Catatan khusus <span className="ojolali-optional">(opsional)</span>
            <textarea name="note" value={form.note} onChange={updateForm} rows="3" placeholder="Contoh: level pedas atau catatan pesanan" />
          </label>
          <button className="ojolali-submit" type="submit">Kirim pesanan ke WhatsApp <span aria-hidden="true">↗</span></button>
        </form>
        <div className="ojolali-direct">
          <p>Mau langsung chat tanpa isi form?</p>
          <a className="ojolali-direct-button" href={whatsappLink(directMessage)}>Langsung tanya lewat WhatsApp <span aria-hidden="true">↗</span></a>
        </div>
      </section>

      <OrderConfirmDialog open={Boolean(pendingWhatsAppUrl)} onContinue={continueToWhatsApp} onCancel={() => setPendingWhatsAppUrl('')} />

      {zoomOpen && (
        <div className="ojolali-zoom-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setZoomOpen(false) }}>
          <section className="ojolali-zoom-dialog" role="dialog" aria-modal="true" aria-label="Perbesar menu Cemilan Mama Boyen">
            <div className="ojolali-zoom-toolbar">
              <span>Menu Cemilan Mama Boyen · {Math.round(zoom * 100)}%</span>
              <div>
                <button type="button" aria-label="Perkecil menu" onClick={() => setZoom((current) => Math.max(1, current - 0.25))}>−</button>
                <button type="button" aria-label="Perbesar menu" onClick={() => setZoom((current) => Math.min(2.5, current + 0.25))}>+</button>
                <button type="button" aria-label="Tutup menu" onClick={() => setZoomOpen(false)}>×</button>
              </div>
            </div>
            <div className="ojolali-zoom-canvas"><img src="/menu-cemilan-mama-boyen.svg" alt="Daftar menu dan harga Cemilan Mama Boyen" style={{ width: `${zoom * 100}%` }} /></div>
          </section>
        </div>
      )}
    </main>
  )
}

export default CemilanMamaBoyenOrderPage
