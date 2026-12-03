import { useEffect, useRef } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Location01Icon } from '@hugeicons/core-free-icons'

const institutePhotos = [
  { src: '/images/file_000000003034822fa73bc34086bbe19c.webp', alt: 'Creative Adhyayan institute storefront' },
  { src: '/images/file_00000000bda8820bb42a14908c04f8a7.webp', alt: 'Students attending a digital marketing class at Creative Adhyayan' },
  { src: '/images/file_00000000e7bc81f6bb5f7fbf64b6202d.webp', alt: 'Creative Adhyayan institute building and entrance' },
  { src: '/images/Screenshot_20260929_135254_Gallery.jpg.jpeg', alt: 'Students meeting with mentors at Creative Adhyayan' },
]

export default function InstituteCarousel() {
  const slides = [...institutePhotos, ...Array.from({ length: Math.max(0, 3 - institutePhotos.length) }, (_, i) => ({ placeholder: true, alt: `Institute Photo ${institutePhotos.length + i + 1}` }))]
  const carouselRef = useRef(null)
  const firstListRef = useRef(null)

  useEffect(() => {
    const carousel = carouselRef.current
    const firstList = firstListRef.current
    if (!carousel || !firstList || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let rafId = 0
    let lastTime = performance.now()
    let hovered = false
    let dragging = false
    let dragStartX = 0
    let dragStartScroll = 0
    let resumeAt = 0
    let carry = 0
    let loopWidth = firstList.offsetWidth

    const resizeObserver = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => { loopWidth = firstList.offsetWidth })
      : null
    resizeObserver?.observe(firstList)

    const pauseBriefly = (ms = 2200) => {
      resumeAt = Date.now() + ms
    }

    const tick = now => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      if (!hovered && !dragging && Date.now() >= resumeAt && loopWidth > 0) {
        carry += 80 * dt
        const step = Math.trunc(carry)
        if (step >= 1) {
          carry -= step
          const next = carousel.scrollLeft + step
          carousel.scrollLeft = next >= loopWidth ? next - loopWidth : next
        }
      }

      rafId = window.requestAnimationFrame(tick)
    }

    const onMouseEnter = () => { hovered = true }
    const onMouseLeave = () => { hovered = false; dragging = false }
    const onTouchStart = () => { pauseBriefly(2500) }
    const onWheel = () => { pauseBriefly(2500) }
    const onKeyDown = () => { pauseBriefly(2500) }

    const onPointerDown = event => {
      if (event.pointerType === 'touch') return
      dragging = true
      dragStartX = event.clientX
      dragStartScroll = carousel.scrollLeft
      carousel.setPointerCapture?.(event.pointerId)
    }

    const onPointerMove = event => {
      if (!dragging) return
      carousel.scrollLeft = dragStartScroll - (event.clientX - dragStartX)
    }

    const onPointerUp = event => {
      if (!dragging) return
      dragging = false
      pauseBriefly(2000)
      carousel.releasePointerCapture?.(event.pointerId)
    }

    rafId = window.requestAnimationFrame(tick)
    carousel.addEventListener('mouseenter', onMouseEnter)
    carousel.addEventListener('mouseleave', onMouseLeave)
    carousel.addEventListener('touchstart', onTouchStart, { passive: true })
    carousel.addEventListener('wheel', onWheel, { passive: true })
    carousel.addEventListener('keydown', onKeyDown)
    carousel.addEventListener('pointerdown', onPointerDown)
    carousel.addEventListener('pointermove', onPointerMove)
    carousel.addEventListener('pointerup', onPointerUp)
    carousel.addEventListener('pointercancel', onPointerUp)

    return () => {
      window.cancelAnimationFrame(rafId)
      resizeObserver?.disconnect()
      carousel.removeEventListener('mouseenter', onMouseEnter)
      carousel.removeEventListener('mouseleave', onMouseLeave)
      carousel.removeEventListener('touchstart', onTouchStart)
      carousel.removeEventListener('wheel', onWheel)
      carousel.removeEventListener('keydown', onKeyDown)
      carousel.removeEventListener('pointerdown', onPointerDown)
      carousel.removeEventListener('pointermove', onPointerMove)
      carousel.removeEventListener('pointerup', onPointerUp)
      carousel.removeEventListener('pointercancel', onPointerUp)
    }
  }, [])

  return (
    <div className="mt-6">
      <div className="mb-3">
        <h3 className="text-base font-bold text-[#21123B] sm:text-lg">A Look Inside Our Institute</h3>
      </div>
      <div ref={carouselRef} className="institute-carousel cursor-grab overflow-x-auto pb-2 active:cursor-grabbing select-none" tabIndex={0} role="region" aria-roledescription="carousel" aria-label="Institute photo carousel">
        <div className="flex w-max">
          {[0, 1].map(copy => (
            <ul key={copy} ref={copy === 0 ? firstListRef : undefined} aria-hidden={copy === 1 ? true : undefined} className="flex shrink-0 gap-4 pr-4">
              {slides.map((photo, index) => <li key={`${copy}-${photo.src || index}`} className="w-[82vw] max-w-[340px] shrink-0 overflow-hidden rounded-3xl bg-[#F3ECFC] sm:w-[360px] sm:max-w-none lg:w-[400px]">
                {photo.placeholder ? <div className="flex aspect-[4/3] flex-col items-center justify-center gap-3 rounded-3xl bg-gradient-to-br from-[#F3ECFC] to-[#E6DCEF] text-[#502F81]"><span className="grid h-12 w-12 place-items-center rounded-full bg-white text-[#7147B8]"><HugeiconsIcon icon={Location01Icon} size={25} aria-hidden="true" /></span><span className="text-xs">Institute Photos Coming Soon</span></div> : <img src={photo.src} alt={photo.alt} width="800" height="600" loading="eager" decoding="async" draggable="false" className="pointer-events-none aspect-[4/3] w-full rounded-3xl object-cover" />}
              </li>)}
            </ul>
          ))}
        </div>
      </div>
    </div>
  )
}
