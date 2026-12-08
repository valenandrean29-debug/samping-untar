import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import './KiosSection.css'
import KioskReviews from './KioskReviews'
import { getKioskSlug, loadKioskReviewSummaries } from './kioskReviewsApi'

const KiosAnimation = lazy(() => import('./KiosAnimation'))

const kiosks = [
  // Isi whatsappNumber tiap kios dengan nomor pemiliknya (format 08... atau +62...).
  {
    name: 'Ayam Geybok',
    categories: ['Ayam'],
    whatsappNumber: '+62 856-7499-238',
    image: '/ayam-geybok-pixel.png',
    foodImage: '/food-ayam-geybok.png',
    foodAlt: 'Ayam Geybok dengan sambal dan keju di atas alas daun pisang',
    alt: 'Ilustrasi pixel-art kios Ayam Geybok berwarna kuning dan merah muda',
    description: 'Ayam dengan sambal khas Bang Jarwo. Publikasi Universitas Tarumanagara menyebut Ayam Blonde dan Blond Krik sebagai menu andalan cabang Tanjung Gedong.',
    source: 'Publikasi Universitas Tarumanagara',
    sourceUrl: 'https://journal.untar.ac.id/index.php/baktimas/article/view/22654/13806',
  },
  {
    name: 'Ayam Bakar Ojo Lali Tomang',
    categories: ['Ayam'],
    whatsappNumber: '+62 817-4807-745',
    image: '/ayam-bakar-ojo-lali-pixel.png',
    foodImage: '/food-ayam-ojolali.png',
    foodAlt: 'Ayam bakar dengan sambal, kol, dan lalapan di atas piring',
    alt: 'Ilustrasi pixel-art kios Ayam Bakar Ojo Lali Tomang dengan logo ayam marun',
    description: 'Menu andalannya ayam bakar yang dioles kecap dan disajikan dengan sambal khas. Sumber kampus juga mencatat pilihan ayam dan ikan bakar.',
    source: 'Jurnal Ekonomi Trisakti',
    sourceUrl: 'https://e-journal.trisakti.ac.id/index.php/jet/article/download/15517/9087/54699',
  },
  {
    name: 'Kantin Sahera Pak Kirno',
    categories: ['Ayam', 'Bakso & soto', 'Menu beragam'],
    whatsappNumber: '+62 812-1846-5155',
    image: '/kantin-sahera-pak-kirno-pixel.png',
    foodImage: '/food-kantin-sahera.png',
    foodAlt: 'Nasi dengan ayam bakar, sambal, dan lalapan',
    alt: 'Ilustrasi pixel-art Kantin Sahera Pak Kirno dengan papan biru dan kios kuning',
    description: 'Pilihan menunya mencakup soto, bakso, ayam penyet, ayam bakar, dan ikan goreng atau bakar. Soto tersedia dalam beberapa pilihan isi dan kuah.',
    source: 'MenuKuliner.net',
    sourceUrl: 'https://menukuliner.net/menu/354124/kantin-sahera-pak-kirno-soto-bakso-ayam-penyet-bakar',
  },
  {
    name: 'Sate Bang Dopir',
    categories: ['Sate'],
    whatsappNumber: '083171936128',
    image: '/sate-bang-dopir-pixel.png',
    foodImage: '/food-sate-bang-dopir.png',
    foodAlt: 'Sate berbumbu dengan irisan mentimun',
    alt: 'Ilustrasi pixel-art kios Sate Bang Dopir dengan sate dan fasad kuning',
    description: 'Menawarkan sate ayam dan kambing, termasuk sate taichan. Pilihan bumbu yang tercantum adalah kacang atau kecap, dengan paket sate dan nasi.',
    source: 'MenuKuliner.net',
    sourceUrl: 'https://menukuliner.net/menu/517013/sate-bang-dopir-tomang',
  },
  {
    name: 'Bakso & Soto Larissa Bahari',
    categories: ['Bakso & soto'],
    whatsappNumber: '+62 878-9303-1472',
    image: '/bakso-soto-larissa-bahari-pixel.png',
    foodImage: '/food-bakso-soto-larissa-bahari.png',
    foodAlt: 'Semangkuk bakso dengan bihun, seledri, dan bawang goreng',
    alt: 'Ilustrasi pixel-art kios Bakso & Soto Larissa Bahari dengan papan kuning dan etalase',
    description: 'Kios ini menawarkan pilihan bakso dan soto. Foto menu bakso ditampilkan sebagai gambaran hidangan yang bisa ditemukan di sini.',
  },
  {
    name: 'Nasi Goreng Namura',
    categories: ['Nasi & nasi goreng'],
    whatsappNumber: '+62 895-4135-28767',
    image: '/nasi-goreng-namura-pixel.png',
    foodImage: '/food-nasi-goreng-namura.png',
    foodAlt: 'Nasi goreng dengan telur mata sapi di atas piring merah',
    alt: 'Ilustrasi pixel-art kios Nasi Goreng Namura dengan papan krem-oranye dan fasad kuning',
    description: 'Nasi Goreng Namura menawarkan nasi goreng sebagai menu utamanya. Foto menu dari kios ditampilkan di atas.',
  },
  {
    name: 'Nasi Goreng Pakde Har',
    categories: ['Nasi & nasi goreng', 'Mie'],
    whatsappNumber: '+62 878-1213-4731',
    image: '/nasi-goreng-pakde-har-pixel.png',
    foodImage: '/food-nasi-goreng-pakde-har.png',
    foodAlt: 'Nasi goreng Pakde Har tersaji di atas piring putih',
    alt: 'Ilustrasi pixel-art kios Nasi Goreng Pakde Har dengan tulisan nama kios dan wajan wok di area memasak',
    description: 'Tersedia pilihan nasi goreng, mie goreng, bihun goreng, dan kwetiau goreng. Lihat daftar menu lengkap dan kirim pesanan langsung ke kios melalui WhatsApp.',
    menuSummary: 'Nasi goreng · Mie goreng · Bihun goreng · Kwetiau goreng',
    menuHref: '/nasi-goreng-pakde-har',
  },
  {
    name: 'Ayam Dedy Jaya Bang Bestie',
    categories: ['Ayam'],
    whatsappNumber: '0819-3126-6681',
    image: '/ayam-dedy-jaya-bang-bestie-pixel.png',
    foodImage: '/food-ayam-dedy-jaya-bang-bestie.png',
    foodAlt: 'Nasi dengan ayam berbumbu kuning, sambal, dan lalapan',
    alt: 'Ilustrasi pixel-art kios Ayam Dedy Jaya Bang Bestie berwarna kuning dan hijau toska',
    description: 'Menu ayam dengan nasi, sambal, dan lalapan seperti yang terlihat pada foto menu kios.',
  },
  {
    name: 'Mie Yamin Samping Untar',
    categories: ['Mie'],
    whatsappNumber: '+62 821-1250-7867',
    image: '/mie-yamin-samping-untar-1-pixel.png',
    foodImage: '/food-mie-yamin-samping-untar.png',
    foodAlt: 'Semangkuk mie yamin dengan bakso, sayuran, dan pangsit',
    alt: 'Ilustrasi pixel-art kios Mie Yamin Samping Untar dengan banner putih-merah dan rangka kuning',
    description: 'Mie Yamin Samping Untar menyajikan mie yamin dengan pelengkap seperti bakso dan pangsit, sesuai foto menu yang dikirim.',
  },
  {
    name: 'Crisbar Ayam Crispy Bakar',
    categories: ['Ayam'],
    whatsappNumber: '0821-2121-4145',
    image: '/crisbar-pixel.png',
    foodImage: '/food-crisbar-ayam-crispy-bakar.png',
    foodAlt: 'Ayam crispy bakar dengan nasi, sayuran, dan pelengkap di piring kuning',
    alt: 'Ilustrasi pixel-art kios Crisbar dengan fasad putih-kuning dan papan nama hitam-kuning',
    description: 'Ayam crispy bakar disajikan dengan nasi dan pelengkap seperti yang tampak pada foto menu kios.',
  },
  {
    name: 'RM Sakato Jaya',
    categories: ['Masakan Padang'],
    whatsappNumber: '+62 856-9738-9664',
    image: '/rm-sakato-jaya-pixel.png',
    foodImage: '/food-rm-sakato-jaya.png',
    foodAlt: 'Hidangan nasi Padang dengan rendang, lauk goreng, sayur, dan sambal',
    alt: 'Ilustrasi pixel-art warung Padang RM Sakato Jaya',
    description: 'RM Sakato Jaya menyajikan hidangan bergaya rumah makan Padang. Foto menu memperlihatkan nasi dengan rendang, lauk, sayur, dan sambal.',
  },
  {
    name: 'Kedai Ayam 23',
    categories: ['Ayam'],
    whatsappNumber: '+62 858 1799 9170',
    image: '/kedai-ayam-23-pixel.png',
    foodImage: '/food-kedai-ayam-23.png',
    foodAlt: 'Nasi dengan ayam goreng, tempe, tahu, sambal, dan lalapan',
    alt: 'Ilustrasi pixel-art kios Kedai Ayam 23 dengan tenda putih-marun dan aksen kuning',
    description: 'Kedai Ayam 23 menyajikan hidangan ayam dengan nasi dan aneka pelengkap. Foto menu menampilkan ayam goreng, tahu, tempe, sambal, dan lalapan.',
  },
  {
    name: 'Kedai Nurlela',
    categories: ['Ayam', 'Bakso & soto', 'Mie', 'Nasi & nasi goreng', 'Menu beragam'],
    whatsappNumber: '+62 895-3914-51895',
    image: '/kedai-nurlela-pixel.png',
    foodImage: '/kedai-nurlela-pixel.png',
    foodAlt: 'Ilustrasi pixel kios Kedai Nurlela dengan papan nama dan potret pemilik di dalam logo',
    alt: 'Ilustrasi pixel kios Kedai Nurlela berwarna merah marun dan kuning dengan pemiliknya',
    description: 'Menu Kedai Nurlela menyediakan ayam penyet atau goreng serundeng, ayam bakar di madu, soto ayam, iga, ikan bakar atau goreng, serta nasi goreng, mie, bihun, dan kwetiau khas Sibolga. Ada aneka tambahan dan minuman. Foto menu mencantumkan free refill teh tawar.',
  },
  {
    name: 'Chicken Dinner',
    categories: ['Ayam'],
    whatsappNumber: '+62 821-1250-7867',
    image: '/chicken-dinner-pixel.png',
    foodImage: '/food-chicken-dinner.png',
    foodAlt: 'Ayam geprek dengan sambal, nasi, dan lalapan timun di piring',
    alt: 'Ilustrasi pixel-art kios Chicken Dinner dengan ayam geprek di konter',
    description: 'Chicken Dinner menyajikan paket ayam geprek dengan pilihan sambal, serta ayam gepuk, bebek bumbu ireng, dan lauk tambahan.',
    menuSummary: 'Paket ayam geprek · Ayam gepuk · Bebek · Lauk & sambal',
    menuHref: '/chicken-dinner',
  },
  {
    name: 'Dkriuk Tanjung Gedong',
    categories: ['Ayam'],
    whatsappNumber: '+62 812-2568-0134',
    image: '/dkriuk-pixel.png',
    foodImage: '/food-dkriuk-tanjung-gedong.png',
    foodAlt: 'Ayam goreng crispy Dkriuk di dalam kemasan merah dan putih',
    alt: 'Ilustrasi pixel-art kios gerobak Dkriuk merah dan kuning dengan etalase ayam goreng',
    description: 'Dkriuk Tanjung Gedong menyajikan ayam goreng dengan pilihan rasa, ayam geprek, rice box, dan camilan.',
    menuSummary: 'Ayam goreng · Ayam geprek · Rice box · Camilan',
    menuHref: '/dkriuk-tanjung-gedong',
  },
  {
    name: 'Cemilan Mama Boyen',
    categories: ['Menu beragam'],
    whatsappNumber: '+62 813-9802-0989',
    image: '/cemilan-mama-boyen-pixel.png',
    foodImage: '/food-cemilan-mama-boyen.png',
    foodAlt: 'Risol matcha berbalut remah hijau dengan isian keju lumer',
    alt: 'Ilustrasi pixel-art kios Cemilan Mama Boyen dengan etalase aneka gorengan',
    description: 'Cemilan Mama Boyen menyediakan aneka gorengan, dimsum, tahu, dan risol dengan pilihan isian gurih serta manis.',
    menuSummary: 'Aneka gorengan · Dimsum · Tahu · Risol',
    menuHref: '/cemilan-mama-boyen',
  },
  {
    name: 'Soto Tangkar Imam',
    categories: ['Bakso & soto', 'Sate'],
    whatsappNumber: '+62 813-9018-3346',
    image: '/soto-tangkar-imam-pixel.png',
    foodImage: '/food-soto-tangkar-imam.png',
    foodAlt: 'Semangkuk soto tangkar berkuah rempah dengan nasi putih di piring',
    alt: 'Ilustrasi pixel-art kios Soto Tangkar Imam dengan panci soto dan etalase',
    description: 'Soto Tangkar Imam menyajikan soto tangkar khas Betawi, sate kuah, dan nasi.',
    menuSummary: 'Soto tangkar · Sate kuah · Nasi',
    menuHref: '/soto-tangkar-imam',
  },
]

const kioskCategories = [
  'Ayam',
  'Nasi & nasi goreng',
  'Bakso & soto',
  'Sate',
  'Mie',
  'Masakan Padang',
  'Menu beragam',
]

const animationKiosks = kiosks
const DIRECT_ANIMATION_ORDER_KIOSKS = new Set(['Nasi Goreng Pakde Har', 'Chicken Dinner', 'Dkriuk Tanjung Gedong'])

const SUGGEST_KIOSK_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLScdN2MCeoCFSAfDLh-d1kMgvz98qISw34AxtEjxwfLvWgx0JA/viewform?usp=publish-editor'

function normalizeSearchText(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
}

function getWhatsAppUrl(kiosk) {
  const digits = kiosk.whatsappNumber.replace(/\D/g, '')
  if (!digits) return ''

  const internationalNumber = digits.startsWith('0') ? `62${digits.slice(1)}` : digits
  const message = encodeURIComponent(`Halo, saya ingin pesan dari ${kiosk.name}.`)
  return `https://wa.me/${internationalNumber}?text=${message}`
}

function getOrderHref(kiosk) {
  const formPages = {
    'Ayam Bakar Ojo Lali Tomang': '/ojolali',
    'Mie Yamin Samping Untar': '/mie-yamin',
    'Kantin Sahera Pak Kirno': '/sahera',
    'Nasi Goreng Namura': '/namura',
    'Nasi Goreng Pakde Har': '/nasi-goreng-pakde-har',
    'Chicken Dinner': '/chicken-dinner',
    'Dkriuk Tanjung Gedong': '/dkriuk-tanjung-gedong',
    'Sate Bang Dopir': '/sate-bang-dopir',
    'Ayam Geybok': '/ayam-geybok',
    'Bakso & Soto Larissa Bahari': '/larissa-bahari',
    'Ayam Dedy Jaya Bang Bestie': '/ayam-dedy-jaya',
    'Crisbar Ayam Crispy Bakar': '/crisbar',
    'Kedai Ayam 23': '/kedai-ayam-23',
    'Kedai Nurlela': '/kedai-nurlela',
    'Cemilan Mama Boyen': '/cemilan-mama-boyen',
    'Soto Tangkar Imam': '/soto-tangkar-imam',
  }
  return formPages[kiosk.name] || getWhatsAppUrl(kiosk)
}

function KiosCard({ kiosk, onAbout, onOpenReviews, onGiveRating, cardClassName = '', cardId, reviewSummary, reviewSummaryStatus }) {
  const whatsappUrl = getWhatsAppUrl(kiosk)

  return (
    <article id={cardId} className={`kios-card ${cardClassName}`.trim()}>
      <div className="kios-card__image-frame">
        <img className="kios-card__image" src={kiosk.image} alt={kiosk.alt} draggable="false" />
      </div>
      <div className="kios-card__body">
        <h3 className="kios-card__name">{kiosk.name}</h3>
        <div className="kios-card__rating-row">
          <button className="kios-card__rating" type="button" onClick={() => onOpenReviews(kiosk)} aria-label={reviewSummary?.count ? `Lihat rating ${reviewSummary.average.toFixed(1)} dari 5 dan ${reviewSummary.count} ulasan` : 'Lihat ulasan kios'}>
            <span className="kios-card__rating-stars" aria-hidden="true">{reviewSummary?.count ? `${'★'.repeat(Math.round(reviewSummary.average))}${'☆'.repeat(5 - Math.round(reviewSummary.average))}` : '☆☆☆☆☆'}</span>
            {reviewSummary?.count
              ? <span>{reviewSummary.average.toFixed(1)} · {reviewSummary.count} ulasan</span>
              : <span>{reviewSummaryStatus === 'loading' ? 'Memuat rating…' : reviewSummaryStatus === 'error' ? 'Rating tidak tersedia' : 'Belum ada rating'}</span>}
          </button>
          <button className="kios-card__rate-button" type="button" onClick={() => onGiveRating(kiosk)}>Berikan Rating</button>
        </div>
        <div className="kios-card__actions">
          {kiosk.name === 'Ayam Bakar Ojo Lali Tomang' ? (
            <a className="kios-card__button kios-card__button--primary" href="/ojolali">
              Pesan Sekarang <span aria-hidden="true">↗</span>
            </a>
          ) : kiosk.name === 'Ayam Geybok' ? (
            <a className="kios-card__button kios-card__button--primary" href="/ayam-geybok">
              Pesan Sekarang <span aria-hidden="true">↗</span>
            </a>
          ) : kiosk.name === 'Bakso & Soto Larissa Bahari' ? (
            <a className="kios-card__button kios-card__button--primary" href="/larissa-bahari">
              Pesan Sekarang <span aria-hidden="true">↗</span>
            </a>
          ) : kiosk.name === 'Mie Yamin Samping Untar' ? (
            <a className="kios-card__button kios-card__button--primary" href="/mie-yamin">
              Pesan Sekarang <span aria-hidden="true">↗</span>
            </a>
          ) : kiosk.name === 'Kantin Sahera Pak Kirno' ? (
            <a className="kios-card__button kios-card__button--primary" href="/sahera">
              Pesan Sekarang <span aria-hidden="true">↗</span>
            </a>
          ) : kiosk.name === 'Nasi Goreng Namura' ? (
            <a className="kios-card__button kios-card__button--primary" href="/namura">
              Pesan Sekarang <span aria-hidden="true">↗</span>
            </a>
          ) : kiosk.name === 'Nasi Goreng Pakde Har' ? (
            <a className="kios-card__button kios-card__button--primary" href="/nasi-goreng-pakde-har">
              Pesan Sekarang <span aria-hidden="true">↗</span>
            </a>
          ) : kiosk.name === 'Chicken Dinner' ? (
            <a className="kios-card__button kios-card__button--primary" href="/chicken-dinner">
              Pesan Sekarang <span aria-hidden="true">↗</span>
            </a>
          ) : kiosk.name === 'Dkriuk Tanjung Gedong' ? (
            <a className="kios-card__button kios-card__button--primary" href="/dkriuk-tanjung-gedong">
              Pesan Sekarang <span aria-hidden="true">↗</span>
            </a>
          ) : kiosk.name === 'Sate Bang Dopir' ? (
            <a className="kios-card__button kios-card__button--primary" href="/sate-bang-dopir">
              Pesan Sekarang <span aria-hidden="true">↗</span>
            </a>
          ) : kiosk.name === 'Ayam Dedy Jaya Bang Bestie' ? (
            <a className="kios-card__button kios-card__button--primary" href="/ayam-dedy-jaya">
              Pesan Sekarang <span aria-hidden="true">↗</span>
            </a>
          ) : kiosk.name === 'Crisbar Ayam Crispy Bakar' ? (
            <a className="kios-card__button kios-card__button--primary" href="/crisbar">
              Pesan Sekarang <span aria-hidden="true">↗</span>
            </a>
          ) : kiosk.name === 'Kedai Ayam 23' ? (
            <a className="kios-card__button kios-card__button--primary" href="/kedai-ayam-23">
              Pesan Sekarang <span aria-hidden="true">↗</span>
            </a>
          ) : kiosk.name === 'Kedai Nurlela' ? (
            <a className="kios-card__button kios-card__button--primary" href="/kedai-nurlela">
              Pesan Sekarang <span aria-hidden="true">↗</span>
            </a>
          ) : kiosk.name === 'Cemilan Mama Boyen' ? (
            <a className="kios-card__button kios-card__button--primary" href="/cemilan-mama-boyen">
              Pesan Sekarang <span aria-hidden="true">↗</span>
            </a>
          ) : kiosk.name === 'Soto Tangkar Imam' ? (
            <a className="kios-card__button kios-card__button--primary" href="/soto-tangkar-imam">
              Pesan Sekarang <span aria-hidden="true">↗</span>
            </a>
          ) : whatsappUrl ? (
            <a className="kios-card__button kios-card__button--primary" href={whatsappUrl}>
              Pesan Sekarang <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <button className="kios-card__button kios-card__button--primary" type="button" disabled title="Tambahkan nomor WhatsApp kios di KiosSection.jsx">
              Pesan Sekarang <span aria-hidden="true">↗</span>
            </button>
          )}
          <button className="kios-card__button kios-card__button--secondary" type="button" onClick={() => onAbout(kiosk)}>
            Tentang Kios
          </button>
        </div>
      </div>
    </article>
  )
}

function KiosSection({ fullscreen = false, initialViewMode, initialKioskIndex }) {
  const [selectedKiosk, setSelectedKiosk] = useState(null)
  const [reviewDialog, setReviewDialog] = useState(null)
  const [reviewSummaries, setReviewSummaries] = useState({})
  const [reviewSummaryStatus, setReviewSummaryStatus] = useState('loading')
  const [viewMode, setViewMode] = useState(() => initialViewMode ?? (new URLSearchParams(window.location.search).get('view') === 'carousel' ? 'carousel' : 'grid'))
  const [activeKioskIndex, setActiveKioskIndex] = useState(() => {
    const requestedIndex = initialKioskIndex ?? Number(new URLSearchParams(window.location.search).get('kiosk'))
    return Number.isInteger(requestedIndex) && requestedIndex >= 0 && requestedIndex < kiosks.length ? requestedIndex : 0
  })
  const [dragX, setDragX] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [carouselWidth, setCarouselWidth] = useState(1024)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('Semua kategori')
  const [searchOpen, setSearchOpen] = useState(false)
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(0)
  const closeButtonRef = useRef(null)
  const reviewCloseButtonRef = useRef(null)
  const pointerDrag = useRef(null)
  const carouselRef = useRef(null)
  const searchInputRef = useRef(null)

  useEffect(() => {
    let cancelled = false
    loadKioskReviewSummaries()
      .then((summaries) => {
        if (cancelled) return
        setReviewSummaries(summaries)
        setReviewSummaryStatus('loaded')
      })
      .catch(() => {
        if (cancelled) return
        setReviewSummaries({})
        setReviewSummaryStatus('error')
      })
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    if (!fullscreen) return undefined
    document.body.classList.add('kios-animation-fullscreen-open')
    return () => document.body.classList.remove('kios-animation-fullscreen-open')
  }, [fullscreen])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('view') !== 'carousel' || window.location.hash !== '#kios') return
    requestAnimationFrame(() => document.getElementById('kios')?.scrollIntoView({ block: 'start' }))
  }, [])

  const openKioskOrder = (kiosk) => {
    const orderHref = getOrderHref(kiosk)
    if (orderHref) window.location.href = orderHref
  }

  const handleAnimationKioskSelect = (kiosk) => {
    if (fullscreen || DIRECT_ANIMATION_ORDER_KIOSKS.has(kiosk.name)) {
      openKioskOrder(kiosk)
      return
    }
    setSelectedKiosk(kiosk)
  }

  const selectViewMode = (mode) => {
    if (mode === 'animation') {
      window.location.href = '/animasi'
    } else if (fullscreen) {
      window.location.href = mode === 'carousel'
        ? `/?view=carousel&kiosk=${activeKioskIndex}#kios`
        : '/#kios'
    } else {
      setViewMode(mode)
    }
  }

  const normalizedSearchTerm = normalizeSearchText(searchTerm)
  const filteredKiosks = selectedCategory === 'Semua kategori'
    ? kiosks.map((kiosk, index) => ({ kiosk, index }))
    : kiosks.map((kiosk, index) => ({ kiosk, index })).filter(({ kiosk }) => kiosk.categories.includes(selectedCategory))
  const suggestions = normalizedSearchTerm
    ? filteredKiosks
      .filter(({ kiosk }) => normalizeSearchText(`${kiosk.name} ${kiosk.description}`).includes(normalizedSearchTerm))
      .slice(0, 6)
    : []

  const chooseKioskSuggestion = (index) => {
    const carouselIndex = filteredKiosks.findIndex((item) => item.index === index)
    setActiveKioskIndex(Math.max(0, carouselIndex))
    setSearchTerm('')
    setSearchOpen(false)
    searchInputRef.current?.blur()
    if (viewMode === 'grid') {
      requestAnimationFrame(() => document.getElementById(`kios-card-${index}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
    } else if (viewMode === 'animation') {
      setSelectedKiosk(kiosks[index])
    }
  }

  const handleSearchKeyDown = (event) => {
    if (event.key === 'ArrowDown' && suggestions.length) {
      event.preventDefault()
      setSearchOpen(true)
      setActiveSuggestionIndex((index) => (index + 1) % suggestions.length)
    } else if (event.key === 'ArrowUp' && suggestions.length) {
      event.preventDefault()
      setSearchOpen(true)
      setActiveSuggestionIndex((index) => (index - 1 + suggestions.length) % suggestions.length)
    } else if (event.key === 'Enter' && searchOpen && suggestions.length) {
      event.preventDefault()
      chooseKioskSuggestion(suggestions[activeSuggestionIndex]?.index ?? suggestions[0].index)
    } else if (event.key === 'Escape') {
      setSearchOpen(false)
    }
  }

  useEffect(() => {
    if (viewMode !== 'carousel' || !carouselRef.current) return undefined
    const carousel = carouselRef.current
    const measure = () => setCarouselWidth(carousel.clientWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(carousel)
    return () => observer.disconnect()
  }, [viewMode])

  const isCompactCarousel = filteredKiosks.length <= 2
  const carouselStepAngle = isCompactCarousel ? 0 : 360 / filteredKiosks.length
  const carouselCardWidth = Math.min(carouselWidth * 0.76, 430)
  const carouselRadius = isCompactCarousel ? 0 : carouselCardWidth / (2 * Math.tan(Math.PI / filteredKiosks.length))
  const swipeDistance = Math.max(70, carouselWidth * 0.14)
  const ringAngle = isCompactCarousel ? 0 : -activeKioskIndex * carouselStepAngle + dragX / swipeDistance * carouselStepAngle
  const carouselKiosks = isCompactCarousel ? [filteredKiosks[activeKioskIndex]] : filteredKiosks

  const showPreviousKiosk = () => setActiveKioskIndex((index) => (index - 1 + filteredKiosks.length) % filteredKiosks.length)
  const showNextKiosk = () => setActiveKioskIndex((index) => (index + 1) % filteredKiosks.length)
  const handleCarouselKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      showPreviousKiosk()
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      showNextKiosk()
    }
  }
  const handleCarouselPointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    if (event.target.closest('a, button, input, select, textarea')) return
    pointerDrag.current = { pointerId: event.pointerId, startX: event.clientX }
    event.currentTarget.setPointerCapture(event.pointerId)
    setIsDragging(true)
  }
  const handleCarouselPointerMove = (event) => {
    if (pointerDrag.current?.pointerId !== event.pointerId) return
    setDragX(event.clientX - pointerDrag.current.startX)
  }
  const finishCarouselDrag = (event) => {
    if (pointerDrag.current?.pointerId !== event.pointerId) return
    const distance = event.clientX - pointerDrag.current.startX
    if (Math.abs(distance) > 55) {
      const requestedSteps = Math.round(-distance / swipeDistance)
      const steps = Math.max(-4, Math.min(4, requestedSteps || (distance < 0 ? 1 : -1)))
      setActiveKioskIndex((index) => (index + steps + filteredKiosks.length) % filteredKiosks.length)
    }
    pointerDrag.current = null
    setDragX(0)
    setIsDragging(false)
  }

  useEffect(() => {
    if (!selectedKiosk && !reviewDialog) return undefined
    const previousFocus = document.activeElement
    if (reviewDialog) reviewCloseButtonRef.current?.focus()
    else closeButtonRef.current?.focus()
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        if (reviewDialog) setReviewDialog(null)
        else setSelectedKiosk(null)
      }
    }
    window.addEventListener('keydown', handleEscape)
    return () => {
      window.removeEventListener('keydown', handleEscape)
      previousFocus?.focus?.()
    }
  }, [selectedKiosk, reviewDialog])

  return (
    <section className={`kios-section${fullscreen ? ' kios-section--fullscreen' : ''}`} id="kios" aria-labelledby={fullscreen ? undefined : 'kios-heading'} aria-label={fullscreen ? 'Tampilan animasi kios' : undefined}>
      <div className="kios-section__inner">
        {!fullscreen && <header className="kios-section__header">
          <p className="kios-section__eyebrow">Jajanan dekat kampus</p>
          <h2 className="kios-section__title" id="kios-heading">Pilih Kios Favoritmu</h2>
          <p className="kios-section__description">Lihat kios langganan anak Untar, lalu pesan langsung ke penjual.</p>
        </header>}
        {!fullscreen && <div className="kios-search" onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setSearchOpen(false)
        }}>
          <label className="kios-search__label" htmlFor="kios-search-input">Cari kios favoritmu</label>
          <div className="kios-search__field-wrap">
            <span className="kios-search__icon" aria-hidden="true">⌕</span>
            <input
              ref={searchInputRef}
              className="kios-search__input"
              id="kios-search-input"
              type="search"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={searchOpen && normalizedSearchTerm.length > 0}
              aria-controls="kios-search-suggestions"
              aria-activedescendant={searchOpen && suggestions.length ? `kios-suggestion-${activeSuggestionIndex}` : undefined}
              placeholder="Contoh: mie yamin, soto, ayam..."
              value={searchTerm}
              onFocus={() => { if (normalizedSearchTerm) setSearchOpen(true) }}
              onChange={(event) => {
                setSearchTerm(event.target.value)
                setActiveSuggestionIndex(0)
                setSearchOpen(Boolean(event.target.value.trim()))
              }}
              onKeyDown={handleSearchKeyDown}
            />
            {searchTerm && (
              <button className="kios-search__clear" type="button" aria-label="Hapus pencarian" onClick={() => {
                setSearchTerm('')
                setSearchOpen(false)
                searchInputRef.current?.focus()
              }}>×</button>
            )}
          </div>
          {searchOpen && normalizedSearchTerm && (
            <div className="kios-search__suggestions" id="kios-search-suggestions" role="listbox" aria-label="Saran kios">
              {suggestions.length ? suggestions.map(({ kiosk, index }, suggestionIndex) => (
                <button
                  className={`kios-search__suggestion ${suggestionIndex === activeSuggestionIndex ? 'is-active' : ''}`}
                  id={`kios-suggestion-${suggestionIndex}`}
                  key={kiosk.name}
                  type="button"
                  role="option"
                  aria-selected={suggestionIndex === activeSuggestionIndex}
                  onPointerDown={(event) => event.preventDefault()}
                  onMouseEnter={() => setActiveSuggestionIndex(suggestionIndex)}
                  onClick={() => chooseKioskSuggestion(index)}
                >
                  <span className="kios-search__suggestion-icon" aria-hidden="true">✦</span>
                  <span>{kiosk.name}</span>
                  <span className="kios-search__suggestion-enter" aria-hidden="true">↵</span>
                </button>
              )) : (
                <p className="kios-search__empty">Belum ada kios yang cocok. Coba kata kunci lain.</p>
              )}
            </div>
          )}
        </div>}
        {!fullscreen && viewMode !== 'animation' && (
          <div className="kios-category-filter" role="group" aria-label="Filter kategori kios">
            <p className="kios-category-filter__label">Kategori makanan</p>
            <div className="kios-category-filter__options">
              {['Semua kategori', ...kioskCategories].map((category) => (
                <button
                  className={`kios-category-filter__option${selectedCategory === category ? ' is-active' : ''}`}
                  key={category}
                  type="button"
                  aria-pressed={selectedCategory === category}
                  onClick={() => {
                    setSelectedCategory(category)
                    setActiveKioskIndex(0)
                  }}
                >
                  {category}
                </button>
              ))}
            </div>
            <p className="kios-category-filter__count" aria-live="polite">
              {filteredKiosks.length} kios ditampilkan
            </p>
          </div>
        )}
        <div className="kios-view-switch" role="tablist" aria-label="Pilih tampilan daftar kios" onKeyDown={(event) => {
          if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault()
            const modes = ['grid', 'carousel', 'animation']
            const currentIndex = modes.indexOf(viewMode)
            const step = event.key === 'ArrowRight' ? 1 : -1
            const nextMode = modes[(currentIndex + step + modes.length) % modes.length]
            selectViewMode(nextMode)
            document.getElementById(`kios-${nextMode}-tab`)?.focus()
          }
        }}>
          <button className={`kios-view-switch__tab ${viewMode === 'grid' ? 'is-active' : ''}`} id="kios-grid-tab" type="button" role="tab" tabIndex={viewMode === 'grid' ? 0 : -1} aria-selected={viewMode === 'grid'} onClick={() => selectViewMode('grid')}>
            ▦ Tampilan Grid
          </button>
          <button className={`kios-view-switch__tab ${viewMode === 'carousel' ? 'is-active' : ''}`} id="kios-carousel-tab" type="button" role="tab" tabIndex={viewMode === 'carousel' ? 0 : -1} aria-selected={viewMode === 'carousel'} onClick={() => selectViewMode('carousel')}>
            ◈ Tampilan Carousel
          </button>
          <button className={`kios-view-switch__tab ${viewMode === 'animation' ? 'is-active' : ''}`} id="kios-animation-tab" type="button" role="tab" tabIndex={viewMode === 'animation' ? 0 : -1} aria-selected={viewMode === 'animation'} onClick={() => selectViewMode('animation')}>
            ✦ Tampilan Animasi
          </button>
        </div>
        {viewMode === 'grid' ? (
          <div className="kios-grid" id="kios-grid-panel" role="tabpanel" aria-labelledby="kios-grid-tab">
            {filteredKiosks.map(({ kiosk, index }) => <KiosCard key={kiosk.name} kiosk={kiosk} onAbout={setSelectedKiosk} onOpenReviews={(selected) => setReviewDialog({ kiosk: selected, mode: 'reviews' })} onGiveRating={(selected) => setReviewDialog({ kiosk: selected, mode: 'form' })} cardId={`kios-card-${index}`} reviewSummary={reviewSummaries[getKioskSlug(kiosk)]} reviewSummaryStatus={reviewSummaryStatus} />)}
            {selectedCategory === 'Semua kategori' && <article className="kios-card kios-card--coming-soon" aria-label="Kios lainnya segera hadir">
              <div className="kios-card__image-frame kios-card__image-frame--coming-soon" aria-hidden="true">
                <span className="coming-soon__spark coming-soon__spark--one">✦</span>
                <span className="coming-soon__tile coming-soon__tile--one">?</span>
                <span className="coming-soon__tile coming-soon__tile--two">+</span>
                <span className="coming-soon__spark coming-soon__spark--two">✧</span>
              </div>
              <div className="kios-card__body kios-card__body--coming-soon">
                <h3 className="kios-card__name">Kios lainnya segera hadir</h3>
                <p className="coming-soon__caption">COMING SOON</p>
                <a className="coming-soon__button" href={SUGGEST_KIOSK_FORM_URL} target="_blank" rel="noreferrer">
                  Bagikan Kios <span aria-hidden="true">↗</span>
                </a>
              </div>
            </article>}
          </div>
        ) : viewMode === 'carousel' ? (
          <div className="kios-carousel-panel" id="kios-carousel-panel" role="tabpanel" aria-labelledby="kios-carousel-tab">
            <div ref={carouselRef} className={`kios-carousel ${isDragging ? 'is-dragging' : ''}`} role="region" aria-roledescription="carousel" tabIndex={0} aria-label="Carousel kios. Klik dan tahan kartu lalu geser untuk memutar." style={{ '--carousel-back': `${-carouselRadius}px`, '--carousel-card-width': `${carouselCardWidth}px`, '--ring-angle': `${ringAngle}deg` }} onKeyDown={handleCarouselKeyDown} onPointerDown={handleCarouselPointerDown} onPointerMove={handleCarouselPointerMove} onPointerUp={finishCarouselDrag} onPointerCancel={finishCarouselDrag}>
              <div className="kios-carousel__ring">
                {carouselKiosks.map(({ kiosk }, index) => (
                  <div className={`kios-carousel__slide ${index === activeKioskIndex ? 'is-active' : ''}`} key={kiosk.name} role="group" aria-roledescription="slide" aria-label={`${kiosk.name}${index === activeKioskIndex ? ', di tengah' : ''}`} style={{ '--card-angle': `${index * carouselStepAngle}deg`, '--carousel-radius': `${carouselRadius}px` }}>
                    <KiosCard kiosk={kiosk} onAbout={setSelectedKiosk} onOpenReviews={(selected) => setReviewDialog({ kiosk: selected, mode: 'reviews' })} onGiveRating={(selected) => setReviewDialog({ kiosk: selected, mode: 'form' })} cardClassName="kios-card--carousel" reviewSummary={reviewSummaries[getKioskSlug(kiosk)]} reviewSummaryStatus={reviewSummaryStatus} />
                  </div>
                ))}
              </div>
            </div>
            <div className="kios-carousel__controls">
              <p aria-live="polite"><strong>{activeKioskIndex + 1}</strong> / {filteredKiosks.length} · {filteredKiosks[activeKioskIndex].kiosk.name}</p>
            </div>
            <p className="kios-carousel__hint">Klik dan tahan kartu, lalu geser ke kanan atau kiri. Di layar sentuh, cukup swipe kartunya.</p>
          </div>
        ) : (
          <Suspense fallback={(
            <div className="kios-animation-loading" role="status" aria-live="polite">
              <div className="kios-animation-loading__card">
                <span aria-hidden="true">✦</span>
                <strong>Menyiapkan suasana kios...</strong>
              </div>
            </div>
          )}>
            <KiosAnimation
              kiosks={animationKiosks}
              onKioskSelect={handleAnimationKioskSelect}
              isModalOpen={!fullscreen && Boolean(selectedKiosk)}
            />
          </Suspense>
        )}
      </div>
      {selectedKiosk && (
        <div className="kios-about-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSelectedKiosk(null)
        }}>
          <section className="kios-about" role="dialog" aria-modal="true" aria-labelledby="kios-about-title">
            <button ref={closeButtonRef} className="kios-about__close" type="button" aria-label="Tutup informasi kios" onClick={() => setSelectedKiosk(null)}>×</button>
            <p className="kios-about__eyebrow">Tentang kios</p>
            <h2 className="kios-about__title" id="kios-about-title">{selectedKiosk.name}</h2>
            <div className="kios-about__food-frame">
              {selectedKiosk.foodImage ? (
                <img className="kios-about__food-image" src={selectedKiosk.foodImage} alt={selectedKiosk.foodAlt} />
              ) : (
                <div className="kios-about__food-placeholder" role="img" aria-label="Slot foto makanan menunggu foto dari kios">
                  <span className="kios-about__food-icon" aria-hidden="true">✦</span>
                  <span>Foto menu kios</span>
                  <span className="kios-about__food-icon" aria-hidden="true">✧</span>
                </div>
              )}
            </div>
            <p className="kios-about__description">{selectedKiosk.description}</p>
            {selectedKiosk.menuHref && (
              <div className="kios-about__menu-available">
                <span className="kios-about__menu-label">Menu tersedia</span>
                <p>{selectedKiosk.menuSummary}</p>
              </div>
            )}
            {getOrderHref(selectedKiosk) ? (
              <a className="kios-card__button kios-card__button--primary kios-about__order" href={getOrderHref(selectedKiosk)}>
                {selectedKiosk.menuHref ? 'Lihat menu & pesan' : 'Pesan Sekarang'} <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <button className="kios-card__button kios-card__button--primary kios-about__order" type="button" disabled>
                Kontak pemesanan belum tersedia
              </button>
            )}
            {selectedKiosk.sourceUrl && (
              <a className="kios-about__source" href={selectedKiosk.sourceUrl} target="_blank" rel="noreferrer">
                Sumber info: {selectedKiosk.source} <span aria-hidden="true">↗</span>
              </a>
            )}
            <p className="kios-about__note">Menu dan ketersediaan dapat berubah. Konfirmasi langsung ke kios sebelum memesan.</p>
          </section>
        </div>
      )}
      {reviewDialog && (
        <div className="kios-about-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setReviewDialog(null)
        }}>
          <section className="kios-about kios-about--review-dialog" role="dialog" aria-modal="true" aria-labelledby={`review-title-${getKioskSlug(reviewDialog.kiosk)}`}>
            <button ref={reviewCloseButtonRef} className="kios-about__close" type="button" aria-label="Tutup rating kios" onClick={() => setReviewDialog(null)}>×</button>
            <p className="kios-about__eyebrow">Rating pengunjung</p>
            <h2 className="kios-about__title">{reviewDialog.kiosk.name}</h2>
            <KioskReviews key={`${getKioskSlug(reviewDialog.kiosk)}-${reviewDialog.mode}`} kiosk={reviewDialog.kiosk} initialMode={reviewDialog.mode} onOpenForm={() => setReviewDialog({ ...reviewDialog, mode: 'form' })} />
          </section>
        </div>
      )}
    </section>
  )
}

export default KiosSection
