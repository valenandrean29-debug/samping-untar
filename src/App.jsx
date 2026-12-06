import Hero from './Hero'
import KiosSection from './KiosSection'
import SiteNavigation from './SiteNavigation'
import SiteFooter from './SiteFooter'
import OjolaliOrderPage from './OjolaliOrderPage'
import MieYaminOrderPage from './MieYaminOrderPage'
import SaheraOrderPage from './SaheraOrderPage'
import NamuraOrderPage from './NamuraOrderPage'
import PakdeHarOrderPage from './PakdeHarOrderPage'
import ChickenDinnerOrderPage from './ChickenDinnerOrderPage'
import DkriukOrderPage from './DkriukOrderPage'
import SateBangDopirOrderPage from './SateBangDopirOrderPage'
import AyamGeybokOrderPage from './AyamGeybokOrderPage'
import LarissaBahariOrderPage from './LarissaBahariOrderPage'
import AyamDedyJayaOrderPage from './AyamDedyJayaOrderPage'
import CrisbarOrderPage from './CrisbarOrderPage'
import KedaiAyam23OrderPage from './KedaiAyam23OrderPage'
import KedaiNurlelaOrderPage from './KedaiNurlelaOrderPage'
import CemilanMamaBoyenOrderPage from './CemilanMamaBoyenOrderPage'
import SotoTangkarImamOrderPage from './SotoTangkarImamOrderPage'

function App() {
  if (window.location.pathname.replace(/\/$/, '') === '/animasi') {
    return <KiosSection fullscreen initialViewMode="animation" />
  }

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
  if (window.location.pathname.replace(/\/$/, '') === '/nasi-goreng-pakde-har') {
    return <PakdeHarOrderPage />
  }
  if (window.location.pathname.replace(/\/$/, '') === '/chicken-dinner') {
    return <ChickenDinnerOrderPage />
  }
  if (window.location.pathname.replace(/\/$/, '') === '/dkriuk-tanjung-gedong') {
    return <DkriukOrderPage />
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
  if (window.location.pathname.replace(/\/$/, '') === '/cemilan-mama-boyen') {
    return <CemilanMamaBoyenOrderPage />
  }
  if (window.location.pathname.replace(/\/$/, '') === '/soto-tangkar-imam') {
    return <SotoTangkarImamOrderPage />
  }

  return (
    <>
      <SiteNavigation />
      <Hero />
      <KiosSection />
      <SiteFooter />
    </>
  )
}

export default App
