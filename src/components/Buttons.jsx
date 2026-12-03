export const primaryButtonClass = 'primary-cta group relative isolate overflow-hidden inline-flex items-center justify-center min-h-[56px] px-8 py-3.5 rounded-2xl font-bold text-xl text-[#21123B] bg-gradient-to-b from-[#FFE047] via-[#FFCC1E] to-[#F5B400] hover:from-[#FFE666] hover:via-[#FFD43B] hover:to-[#F7BC14] border border-[#E0A100] transition-all duration-200'

export function PrimaryButton({ href = '#lead', children, className = '' }) {
  function handleClick() {
    if (href === '#lead') {
      window.dispatchEvent(new CustomEvent('open-lead-form'))
    }
  }
  const content = (
    <span className="relative z-10 inline-flex items-center justify-center gap-2.5">
      <span>{children}</span>
      <span aria-hidden="true" className="primary-cta-arrow text-[28px] sm:text-[30px] font-bold leading-none transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
    </span>
  )
  return href === '#lead'
    ? <button type="button" onClick={handleClick} className={`${primaryButtonClass} ${className}`}>{content}</button>
    : <a href={href} className={`${primaryButtonClass} ${className}`}>{content}</a>
}

export function SecondaryButton({ href, children, className = '' }) {
  function handleClick() {
    if (href === '#lead') {
      window.dispatchEvent(new CustomEvent('open-lead-form'))
    }
  }
  return href === '#lead'
    ? <button type="button" onClick={handleClick} className={`inline-flex items-center justify-center min-h-[58px] px-9 py-3.5 rounded-full border border-white/35 bg-white/10 font-semibold text-lg sm:text-xl text-white hover:border-white/65 hover:bg-white/20 transition-all duration-200 ${className}`}>{children}</button>
    : <a href={href} className={`inline-flex items-center justify-center min-h-[58px] px-9 py-3.5 rounded-full border border-white/35 bg-white/10 font-semibold text-lg sm:text-xl text-white hover:border-white/65 hover:bg-white/20 transition-all duration-200 ${className}`}>{children}</a>
}
