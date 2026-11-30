import { useEffect, useRef } from 'react'

function OrderConfirmDialog({ open, onContinue, onCancel }) {
  const continueButtonRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const previousFocus = document.activeElement
    continueButtonRef.current?.focus()
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      previousFocus?.focus?.()
    }
  }, [open, onCancel])

  if (!open) return null

  return (
    <div className="order-warning-backdrop">
      <section className="order-warning-dialog" role="dialog" aria-modal="true" aria-labelledby="order-warning-title" aria-describedby="order-warning-copy">
        <span className="order-warning-icon" aria-hidden="true">!</span>
        <p className="ojolali-eyebrow">Sebelum lanjut</p>
        <h2 id="order-warning-title">Cek harga dan stok, ya</h2>
        <p id="order-warning-copy">Harga dan ketersediaan menu bisa berubah. Tanyakan lagi ke penjual saat chat WhatsApp nanti.</p>
        <div className="order-warning-actions">
          <button className="order-warning-continue" ref={continueButtonRef} type="button" onClick={onContinue}>Lanjut ke WhatsApp <span aria-hidden="true">↗</span></button>
          <button className="order-warning-cancel" type="button" onClick={onCancel}>Cek pesanan lagi</button>
        </div>
      </section>
    </div>
  )
}

export default OrderConfirmDialog
