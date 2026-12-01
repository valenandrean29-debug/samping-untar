import './FloatingDonationButton.css'

function FloatingDonationButton() {
  return (
    <a
      className="donation-fab"
      href="https://trakteer.id/sampinguntar/gift"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Donasi untuk Samping Untar melalui Trakteer"
      title="Dukung Samping Untar"
    >
      <svg className="donation-fab__icon" viewBox="0 0 32 32" aria-hidden="true">
        <path d="M4 13h24v5H4zM7 18v10h18V18M16 13v15M16 13c-4.7 0-8-1-8-4a3 3 0 0 1 3-3c2.5 0 5 4 5 7ZM16 13c4.7 0 8-1 8-4a3 3 0 0 0-3-3c-2.5 0-5 4-5 7Z" />
      </svg>
    </a>
  )
}

export default FloatingDonationButton
