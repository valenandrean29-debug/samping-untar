import { useEffect, useRef, useState } from 'react'
import './MenuPhotoUpload.css'

const MAX_FILE_SIZE = 6 * 1024 * 1024
const ALLOWED_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp'])
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

function MenuPhotoUpload({ kioskSlug, kioskName }) {
  const inputRef = useRef(null)
  const [file, setFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [status, setStatus] = useState('idle')
  const [message, setMessage] = useState('')
  const [thankYouOpen, setThankYouOpen] = useState(false)

  useEffect(() => {
    if (!file) {
      setPreviewUrl('')
      return undefined
    }

    const objectUrl = URL.createObjectURL(file)
    setPreviewUrl(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [file])

  useEffect(() => {
    if (!thankYouOpen) return undefined

    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setThankYouOpen(false)
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [thankYouOpen])

  const selectFile = (event) => {
    const selectedFile = event.target.files?.[0] ?? null
    setMessage('')
    setStatus('idle')

    if (!selectedFile) {
      setFile(null)
      return
    }

    if (!ALLOWED_TYPES.has(selectedFile.type)) {
      setFile(null)
      event.target.value = ''
      setMessage('Pilih gambar dengan format PNG, JPEG, atau WebP.')
      setStatus('error')
      return
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setFile(null)
      event.target.value = ''
      setMessage('Ukuran gambar maksimal 6 MB.')
      setStatus('error')
      return
    }

    setFile(selectedFile)
  }

  const uploadFile = async (event) => {
    event.preventDefault()
    if (!file || status === 'uploading') return

    if (!supabaseUrl || !publishableKey) {
      setStatus('error')
      setMessage('Konfigurasi Supabase belum diisi. Lengkapi .env.local terlebih dahulu.')
      return
    }

    setStatus('uploading')
    setMessage('Mengunggah gambar…')

    const formData = new FormData()
    formData.append('file', file)
    formData.append('kiosk', kioskSlug)

    try {
      const response = await fetch(
        `${supabaseUrl.replace(/\/+$/, '')}/functions/v1/gambar_menu_upload`,
        {
          method: 'POST',
          headers: {
            apikey: publishableKey,
            Authorization: `Bearer ${publishableKey}`,
          },
          body: formData,
        },
      )
      const result = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(result.error || 'Gambar belum berhasil diunggah. Coba lagi.')
      }

      setStatus('success')
      setMessage('')
      setFile(null)
      if (inputRef.current) inputRef.current.value = ''
      setThankYouOpen(true)
      window.setTimeout(() => {
        document.querySelector('.ojolali-form-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 0)
    } catch (error) {
      setStatus('error')
      setMessage(error.message || 'Terjadi kendala saat mengunggah gambar.')
    }
  }

  return (
    <section className="menu-photo-upload" aria-labelledby={`menu-photo-title-${kioskSlug}`}>
      <p className="ojolali-eyebrow">Bantu lengkapi informasi kios</p>
      <h2 id={`menu-photo-title-${kioskSlug}`}>Kirim foto menu {kioskName}</h2>
      <p className="menu-photo-upload__description">
        Foto akan membantu kami memperbarui informasi menu. Format PNG, JPEG, atau WebP; maksimal 6 MB.
      </p>

      <form className="menu-photo-upload__form" onSubmit={uploadFile}>
        <label className="ojolali-field" htmlFor={`menu-photo-file-${kioskSlug}`}>
          Pilih gambar menu
          <input
            ref={inputRef}
            id={`menu-photo-file-${kioskSlug}`}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={selectFile}
            disabled={status === 'uploading'}
          />
        </label>

        {previewUrl && file && (
          <div className="menu-photo-upload__preview">
            <img src={previewUrl} alt={`Pratinjau foto menu ${kioskName}`} />
            <span>{file.name}</span>
          </div>
        )}

        {message && (
          <p className={`menu-photo-upload__message menu-photo-upload__message--${status}`} role={status === 'error' ? 'alert' : 'status'}>
            {message}
          </p>
        )}

        <button className="ojolali-submit menu-photo-upload__submit" type="submit" disabled={!file || status === 'uploading'}>
          {status === 'uploading' ? 'Mengunggah…' : 'Kirim foto menu'}
        </button>
      </form>

      {thankYouOpen && (
        <div
          className="menu-photo-thanks-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setThankYouOpen(false)
          }}
        >
          <section
            className="menu-photo-thanks-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby={`menu-photo-thanks-title-${kioskSlug}`}
          >
            <span className="menu-photo-thanks-dialog__icon" aria-hidden="true">✓</span>
            <p className="ojolali-eyebrow">Unggahan berhasil</p>
            <h2 id={`menu-photo-thanks-title-${kioskSlug}`}>Terima kasih!</h2>
            <p>
              Terima kasih telah mengunggah gambar menu Anda. Tindakan Anda membantu pengguna lain yang menggunakan website ini.
            </p>
            <button
              className="ojolali-submit menu-photo-thanks-dialog__button"
              type="button"
              onClick={() => setThankYouOpen(false)}
            >
              Kembali ke form kios
            </button>
          </section>
        </div>
      )}
    </section>
  )
}

export default MenuPhotoUpload
