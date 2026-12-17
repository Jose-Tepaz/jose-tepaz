'use client'

export default function ConfirmButton({ message, children }: { message: string; children: React.ReactNode }) {
  return (
    <button className="ad-mini ad-mini--danger" onClick={(e) => !window.confirm(message) && e.preventDefault()}>
      {children}
    </button>
  )
}
