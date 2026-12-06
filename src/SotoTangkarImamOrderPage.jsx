import { useEffect, useState } from 'react'
import './OjolaliOrderPage.css'
import MenuPhotoUpload from './MenuPhotoUpload'
import OrderConfirmDialog from './OrderConfirmDialog'
import OrderQuantityGroup from './OrderQuantityGroup'

const whatsappNumber = '6281390183346'
const menuOptions = [{
  label: 'Menu Soto Tangkar Imam',
  items: ['Sate Kuah', 'Soto Tangkar', 'Nasi'].map((name) => ({ value: name, label: name })),
}]

function whatsappLink(message) {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
}

function SotoTangkarImamOrderPage() {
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
      setValidationError('Pilih menu untuk setiap jumlah pesanan yang kamu masukkan.')
      return
    }
    setValidationError('')
    const parts = [form.name.trim() ? `Halo, nama saya ${form.name.trim()}. Saya ingin memesan:` : 'Halo, saya ingin memesan:']
    selectedItems.forEach((item, index) => parts.push(`${index + 1}. ${item}`))
    if (form.pickup.trim()) parts.push(`Nanti saya ambil di ${form.pickup.trim()}.`)
    if (form.note.trim()) parts.push(`Catatan: ${form.note.trim()}.`)
    parts.push('Mohon konfirmasi harga dan ketersediaan menu ya.')
    setPendingWhatsAppUrl(whatsappLink(parts.join('\n')))
  }

  const continueToWhatsApp = () => { if (pendingWhatsAppUrl) window.location.href = pendingWhatsAppUrl }
  const directMessage = 'Halo Soto Tangkar Imam! Saya mau tanya menu dan ketersediaannya.'
  const openZoom = () => { setZoom(1); setZoomOpen(true) }

  return (
    <main className="ojolali-page namura-page soto-tangkar-imam-page">
      <header className="ojolali-header">
        <a className="ojolali-back" href="/#kios">← Kembali ke daftar kios</a>
        <p className="ojolali-eyebrow">Kios dekat Untar</p>
        <h1><span>Soto Tangkar Imam</span></h1>
        <p className="ojolali-subtitle">Menu &amp; pemesanan</p>
      </header>

      <section className="ojolali-menu-card" aria-labelledby="soto-menu-title">
        <div className="ojolali-section-heading">
          <div><p className="ojolali-eyebrow">Sate kuah, soto tangkar &amp; nasi</p><h2 id="soto-menu-title">Menu Soto Tangkar Imam</h2></div>
          <button className="ojolali-zoom-trigger" type="button" onClick={openZoom}>⊕ Perbesar menu</button>
        </div>
        <button className="ojolali-poster-button" type="button" aria-label="Buka menu Soto Tangkar Imam untuk diperbesar" onClick={openZoom}>
          <img className="ojolali-poster" src="/menu-soto-tangkar-imam.svg" alt="Ilustrasi pixel menu Soto Tangkar Imam tanpa harga: sate kuah, soto tangkar, dan nasi" />
        </button>
        <p className="ojolali-hint">Ketuk menu untuk memperbesar. Harga dan ketersediaan bisa ditanyakan langsung ke kios.</p>
      </section>

      <MenuPhotoUpload kioskSlug="soto-tangkar-imam" kioskName="Soto Tangkar Imam" />

      <section className="ojolali-form-card" aria-labelledby="soto-form-title">
        <p className="ojolali-eyebrow">Biar pesananmu langsung siap dikirim</p>
        <h2 id="soto-form-title">Isi pesananmu</h2>
        <p className="ojolali-form-intro">Pilih menu untuk setiap pesanan. Harga bisa dikonfirmasi langsung melalui WhatsApp.</p>
        <form onSubmit={submitOrder}>
          <label className="ojolali-field">Nama
            <input name="name" value={form.name} onChange={updateForm} placeholder="Contoh: Valen" autoComplete="given-name" />
          </label>
          <div className="ojolali-select-grid namura-select-grid">
            <OrderQuantityGroup id="soto-food" label="Menu" quantity={quantity} selections={selections} groups={menuOptions} onQuantityChange={updateQuantity} onSelectionChange={updateSelection} />
          </div>
          {validationError && <p className="dkriuk-form-error" role="alert">{validationError}</p>}
          <label className="ojolali-field">Tempat pengambilan makanan
            <input name="pickup" value={form.pickup} onChange={updateForm} placeholder="Contoh: kios Soto Tangkar Imam" />
          </label>
          <label className="ojolali-field">Catatan khusus <span className="ojolali-optional">(opsional)</span>
            <textarea name="note" value={form.note} onChange={updateForm} rows="3" placeholder="Contoh: kuah dipisah" />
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
          <section className="ojolali-zoom-dialog" role="dialog" aria-modal="true" aria-label="Perbesar menu Soto Tangkar Imam">
            <div className="ojolali-zoom-toolbar">
              <span>Menu Soto Tangkar Imam · {Math.round(zoom * 100)}%</span>
              <div>
                <button type="button" aria-label="Perkecil menu" onClick={() => setZoom((current) => Math.max(1, current - 0.25))}>−</button>
                <button type="button" aria-label="Perbesar menu" onClick={() => setZoom((current) => Math.min(2.5, current + 0.25))}>+</button>
                <button type="button" aria-label="Tutup menu" onClick={() => setZoomOpen(false)}>×</button>
              </div>
            </div>
            <div className="ojolali-zoom-canvas"><img src="/menu-soto-tangkar-imam.svg" alt="Daftar menu Soto Tangkar Imam tanpa harga" style={{ width: `${zoom * 100}%` }} /></div>
          </section>
        </div>
      )}
    </main>
  )
}

export default SotoTangkarImamOrderPage
