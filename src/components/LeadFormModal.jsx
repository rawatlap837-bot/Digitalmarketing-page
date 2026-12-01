import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import LeadForm from './LeadForm'

export default function LeadFormModal() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const show = () => setOpen(true)

    const openFromCta = event => {
      const cta = event.target.closest?.('.primary-cta')
      if (!cta || cta.closest('[role="dialog"]')) return
      event.preventDefault()
      setOpen(true)
    }

    window.addEventListener('open-lead-form', show)
    document.addEventListener('click', openFromCta)
    return () => {
      window.removeEventListener('open-lead-form', show)
      document.removeEventListener('click', openFromCta)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const closeOnEscape = event => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', closeOnEscape)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      document.body.style.overflow = ''
    }
  }, [open])

  if (!open) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-[#100D1B]/85 p-3 backdrop-blur-md sm:items-center sm:p-6"
      role="presentation"
      onMouseDown={event => {
        if (event.target === event.currentTarget) setOpen(false)
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Get the free syllabus and seat details"
        className="relative my-3 w-full max-w-[440px] sm:my-auto"
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close form"
          autoFocus
          className="absolute right-3 top-3 z-20 grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-[#24163A]/95 text-2xl leading-none text-white shadow-lg transition-colors hover:bg-white/20"
        >
          ×
        </button>
        <LeadForm id="modal" onSuccess={() => setOpen(false)} />
      </div>
    </div>,
    document.body
  )
}
