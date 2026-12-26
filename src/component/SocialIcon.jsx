export default function SocialIcon({ icon }) {
  return icon ? (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d={icon.path} />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="2" />
      <path d="M7 10v8M7 7h.01M11 18v-8M11 13a3 3 0 0 1 6 0v5" />
    </svg>
  )
}
