import { useEffect, useRef } from 'react'
import Hero from './Hero'
import KiosSection from './KiosSection'
import SiteNavigation from './SiteNavigation'
import SiteFooter from './SiteFooter'
import OjolaliOrderPage from './OjolaliOrderPage'
import MieYaminOrderPage from './MieYaminOrderPage'
import SaheraOrderPage from './SaheraOrderPage'
import NamuraOrderPage from './NamuraOrderPage'
import SateBangDopirOrderPage from './SateBangDopirOrderPage'
import AyamGeybokOrderPage from './AyamGeybokOrderPage'
import LarissaBahariOrderPage from './LarissaBahariOrderPage'
import AyamDedyJayaOrderPage from './AyamDedyJayaOrderPage'
import CrisbarOrderPage from './CrisbarOrderPage'
import KedaiAyam23OrderPage from './KedaiAyam23OrderPage'
import KedaiNurlelaOrderPage from './KedaiNurlelaOrderPage'

function AdSenseLoader() {
  const anchorRef = useRef(null)

  useEffect(() => {
    if (!anchorRef.current || document.querySelector('script[data-adsense-loader]')) return
    const script = document.createElement('script')
    script.async = true
    script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5703998158051263'
    script.crossOrigin = 'anonymous'
    script.dataset.adsenseLoader = 'true'
    anchorRef.current.appendChild(script)
  }, [])

  return <div ref={anchorRef} hidden aria-hidden="true" />
}

function App() {
  if (window.location.pathname.replace(/\/$/, '') === '/ojolali') {
    return <OjolaliOrderPage />
  }
  if (window.location.pathname.replace(/\/$/, '') === '/mie-yamin') {
    return <MieYaminOrderPage />
  }
  if (window.location.pathname.replace(/\/$/, '') === '/sahera') {
    return <SaheraOrderPage />
  }
  if (window.location.pathname.replace(/\/$/, '') === '/namura') {
    return <NamuraOrderPage />
  }
  if (window.location.pathname.replace(/\/$/, '') === '/sate-bang-dopir') {
    return <SateBangDopirOrderPage />
  }
  if (window.location.pathname.replace(/\/$/, '') === '/ayam-geybok') {
    return <AyamGeybokOrderPage />
  }
  if (window.location.pathname.replace(/\/$/, '') === '/larissa-bahari') {
    return <LarissaBahariOrderPage />
  }
  if (window.location.pathname.replace(/\/$/, '') === '/ayam-dedy-jaya') {
    return <AyamDedyJayaOrderPage />
  }
  if (window.location.pathname.replace(/\/$/, '') === '/crisbar') {
    return <CrisbarOrderPage />
  }
  if (window.location.pathname.replace(/\/$/, '') === '/kedai-ayam-23') {
    return <KedaiAyam23OrderPage />
  }
  if (window.location.pathname.replace(/\/$/, '') === '/kedai-nurlela') {
    return <KedaiNurlelaOrderPage />
  }

  return (
    <>
      <SiteNavigation />
      <Hero />
      <AdSenseLoader />
      <KiosSection />
      <SiteFooter />
    </>
  )
}

export default App
