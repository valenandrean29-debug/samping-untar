import { useCallback, useEffect, useState } from 'react'
import { getKioskSlug, loadKioskReviews, submitKioskReview } from './kioskReviewsApi'

const MAX_PHOTOS = 3
const MAX_FILE_SIZE = 5 * 1024 * 1024
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

function KioskReviews({ kiosk, initialMode = 'reviews', onOpenForm }) {
  const kioskSlug = getKioskSlug(kiosk)
  const [mode, setMode] = useState(initialMode)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [rating, setRating] = useState(5)
  const [testimonial, setTestimonial] = useState('')
  const [isAnonymous, setIsAnonymous] = useState(true)
  const [displayName, setDisplayName] = useState('')
  const [photos, setPhotos] = useState([])
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const refreshReviews = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      setReviews(await loadKioskReviews(kioskSlug))
    } catch (error) {
      setLoadError(error.message || 'Ulasan belum berhasil dimuat.')
    } finally {
      setLoading(false)
    }
  }, [kioskSlug])

  useEffect(() => {
    if (mode === 'reviews') refreshReviews()
  }, [mode, refreshReviews])

  const choosePhotos = (event) => {
    const selected = Array.from(event.target.files ?? [])
    if (selected.length > MAX_PHOTOS) {
      setMessage(`Pilih maksimal ${MAX_PHOTOS} foto.`)
      event.target.value = ''
      setPhotos([])
      return
    }
    const invalid = selected.find((file) => !ALLOWED_TYPES.has(file.type) || file.size > MAX_FILE_SIZE)
    if (invalid) {
      setMessage('Foto harus JPEG, PNG, atau WebP dengan ukuran maksimal 5 MB per foto.')
      event.target.value = ''
      setPhotos([])
      return
    }
    setMessage('')
    setPhotos(selected)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const formElement = event.currentTarget
    setSubmitting(true)
    setMessage('')
    try {
      await submitKioskReview({ kioskSlug, rating, testimonial: testimonial.trim(), isAnonymous, displayName: displayName.trim(), photos })
      setMessage('Terima kasih! Ulasanmu menunggu moderasi sebelum ditampilkan.')
      setRating(5)
      setTestimonial('')
      setIsAnonymous(true)
      setDisplayName('')
      setPhotos([])
      formElement.reset()
    } catch (error) {
      setMessage(error.message || 'Ulasan belum berhasil dikirim.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="kiosk-reviews" aria-labelledby={`review-title-${kioskSlug}`}>
      <p className="kiosk-reviews__eyebrow">Cerita pengunjung</p>
      <h3 className="kiosk-reviews__title" id={`review-title-${kioskSlug}`}>{mode === 'form' ? 'Berikan rating' : 'Rating & testimoni'}</h3>

      {mode === 'reviews' && (loading ? <p className="kiosk-reviews__state" role="status">Memuat ulasan…</p>
        : loadError ? <p className="kiosk-reviews__state" role="alert">{loadError}</p>
          : reviews.length === 0 ? <p className="kiosk-reviews__state">Belum ada ulasan. Jadilah yang pertama berbagi pengalaman.</p>
            : <div className="kiosk-reviews__list">
              {reviews.map((review) => (
                <article className="kiosk-review" key={review.id}>
                  <div className="kiosk-review__meta">
                    <strong>{review.is_anonymous ? 'Anonim' : review.display_name}</strong>
                    <span className="kiosk-review__stars" aria-label={`Rating ${review.rating} dari 5`}>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span>
                    <time dateTime={review.created_at}>{new Date(review.created_at).toLocaleDateString('id-ID', { dateStyle: 'medium' })}</time>
                  </div>
                  <p className="kiosk-review__text">{review.testimonial}</p>
                  {review.kiosk_review_photos?.length > 0 && (
                    <div className="kiosk-review__photos">
                      {review.kiosk_review_photos.map((photo) => (
                        <a key={photo.id} href={photo.signedUrl} target="_blank" rel="noreferrer">
                          <img src={photo.signedUrl} alt={`Foto terlampir pada ulasan kios ${kiosk.name}`} loading="lazy" />
                        </a>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>)}

      {mode === 'reviews' && <button className="kios-card__button kios-card__button--primary kiosk-review-form__submit" type="button" onClick={onOpenForm}>Berikan Rating</button>}

      {mode === 'form' && <form className="kiosk-review-form" onSubmit={handleSubmit}>
        <h4 className="kiosk-review-form__title">Bagikan pengalamanmu</h4>
        <fieldset className="kiosk-review-form__rating">
          <legend>Rating</legend>
          {[1, 2, 3, 4, 5].map((value) => (
            <button key={value} type="button" aria-label={`${value} dari 5 bintang`} aria-pressed={rating === value} onClick={() => setRating(value)}>
              {value <= rating ? '★' : '☆'}
            </button>
          ))}
        </fieldset>
        <label className="kiosk-review-form__field">
          Testimoni
          <textarea value={testimonial} onChange={(event) => setTestimonial(event.target.value)} maxLength={1000} required rows={4} placeholder="Ceritakan pengalamanmu di kios ini…" />
        </label>
        <label className="kiosk-review-form__anonymous">
          <input type="checkbox" checked={isAnonymous} onChange={(event) => setIsAnonymous(event.target.checked)} />
          Kirim sebagai anonim
        </label>
        {!isAnonymous && (
          <label className="kiosk-review-form__field">
            Nama yang ditampilkan
            <input value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={80} required />
          </label>
        )}
        <label className="kiosk-review-form__field">
          Foto (opsional, maksimal 3 foto)
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={choosePhotos} />
        </label>
        {photos.length > 0 && <p className="kiosk-review-form__files">{photos.map((photo) => photo.name).join(', ')}</p>}
        {message && <p className="kiosk-review-form__message" role="status">{message}</p>}
        <button className="kios-card__button kios-card__button--primary kiosk-review-form__submit" type="submit" disabled={submitting || !kioskSlug}>
          {submitting ? 'Mengirim…' : 'Kirim ulasan'}
        </button>
      </form>}
    </section>
  )
}

export default KioskReviews
