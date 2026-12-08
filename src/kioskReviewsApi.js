const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim().replace(/\/+$/, '')
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
const PHOTO_BUCKET = 'kiosk-review-photos'

const kioskSlugs = {
  'Ayam Geybok': 'ayam-geybok',
  'Ayam Bakar Ojo Lali Tomang': 'ojolali',
  'Kantin Sahera Pak Kirno': 'kantin-sahera-pak-kirno',
  'Sate Bang Dopir': 'sate-bang-dopir',
  'Bakso & Soto Larissa Bahari': 'larissa-bahari',
  'Nasi Goreng Namura': 'namura',
  'Nasi Goreng Pakde Har': 'nasi-goreng-pakde-har',
  'Ayam Dedy Jaya Bang Bestie': 'ayam-dedy-jaya',
  'Mie Yamin Samping Untar': 'mie-yamin',
  'Crisbar Ayam Crispy Bakar': 'crisbar',
  'RM Sakato Jaya': 'rm-sakato-jaya',
  'Kedai Ayam 23': 'kedai-ayam-23',
  'Kedai Nurlela': 'kedai-nurlela',
  'Chicken Dinner': 'chicken-dinner',
  'Dkriuk Tanjung Gedong': 'dkriuk-tanjung-gedong',
  'Cemilan Mama Boyen': 'cemilan-mama-boyen',
  'Soto Tangkar Imam': 'soto-tangkar-imam',
}

export function getKioskSlug(kiosk) {
  return kioskSlugs[kiosk?.name] ?? ''
}

function requireConfig() {
  if (!supabaseUrl || !publishableKey) {
    throw new Error('Supabase belum dikonfigurasi di .env.local.')
  }
}

function apiHeaders(extra = {}) {
  return {
    apikey: publishableKey,
    Authorization: `Bearer ${publishableKey}`,
    ...extra,
  }
}

export async function loadKioskReviewSummaries() {
  requireConfig()
  const pageSize = 1000
  const rows = []

  for (let offset = 0; ; offset += pageSize) {
    const url = new URL(`${supabaseUrl}/rest/v1/kiosk_reviews`)
    url.searchParams.set('select', 'kiosk_slug,rating')
    url.searchParams.set('status', 'eq.approved')
    url.searchParams.set('order', 'created_at.desc')

    const response = await fetch(url, {
      headers: apiHeaders({ Range: `${offset}-${offset + pageSize - 1}`, 'Range-Unit': 'items' }),
    })
    if (!response.ok) throw new Error('Rating kios belum berhasil dimuat.')

    const page = await response.json()
    rows.push(...page)
    if (page.length < pageSize) break
  }

  return rows.reduce((summaries, row) => {
    const current = summaries[row.kiosk_slug] ?? { count: 0, total: 0, average: 0 }
    current.count += 1
    current.total += row.rating
    current.average = current.total / current.count
    summaries[row.kiosk_slug] = current
    return summaries
  }, {})
}

async function makeSignedPhotoUrl(objectPath) {
  const encodedPath = objectPath.split('/').map(encodeURIComponent).join('/')
  const response = await fetch(
    `${supabaseUrl}/storage/v1/object/sign/${PHOTO_BUCKET}/${encodedPath}`,
    {
      method: 'POST',
      headers: apiHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ expiresIn: 3600 }),
    },
  )
  const result = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error('Foto ulasan belum berhasil dimuat.')
  const signedUrl = result.signedURL ?? result.signedUrl
  if (!signedUrl) throw new Error('URL foto ulasan tidak tersedia.')
  if (signedUrl?.startsWith('http')) return signedUrl
  if (signedUrl?.startsWith('/storage/v1')) return `${supabaseUrl}${signedUrl}`
  return `${supabaseUrl}/storage/v1${signedUrl}`
}

export async function loadKioskReviews(kioskSlug) {
  requireConfig()
  const url = new URL(`${supabaseUrl}/rest/v1/kiosk_reviews`)
  url.searchParams.set(
    'select',
    'id,kiosk_slug,rating,testimonial,is_anonymous,display_name,created_at,kiosk_review_photos(id,object_path,content_type)',
  )
  url.searchParams.set('kiosk_slug', `eq.${kioskSlug}`)
  url.searchParams.set('status', 'eq.approved')
  url.searchParams.set('order', 'created_at.desc')
  url.searchParams.set('limit', '50')

  const response = await fetch(url, { headers: apiHeaders() })
  if (!response.ok) throw new Error('Ulasan kios belum berhasil dimuat.')
  const reviews = await response.json()

  return Promise.all(reviews.map(async (review) => ({
    ...review,
    kiosk_review_photos: await Promise.all((review.kiosk_review_photos ?? []).map(async (photo) => ({
      ...photo,
      signedUrl: await makeSignedPhotoUrl(photo.object_path),
    }))),
  })))
}

export async function submitKioskReview({ kioskSlug, rating, testimonial, isAnonymous, displayName, photos }) {
  requireConfig()
  const form = new FormData()
  form.append('kiosk_slug', kioskSlug)
  form.append('rating', String(rating))
  form.append('testimonial', testimonial)
  form.append('is_anonymous', String(isAnonymous))
  form.append('display_name', displayName)
  photos.forEach((photo) => form.append('photos', photo))

  const response = await fetch(`${supabaseUrl}/functions/v1/submit-kiosk-review`, {
    method: 'POST',
    headers: apiHeaders(),
    body: form,
  })
  const result = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(result.error || 'Ulasan belum berhasil dikirim.')
  return result
}
