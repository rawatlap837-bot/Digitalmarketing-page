import { useEffect } from 'react'
import Hero from './sections/Hero'
import ContentSections from './sections/ContentSections'
import Roadmap from './sections/Roadmap'
import Mentor from './sections/Mentor'
import Testimonials from './sections/Testimonials'
import Location from './sections/Location'
import FAQ from './sections/FAQ'
import Footer from './components/Footer'
import LeadFormModal from './components/LeadFormModal'

export default function App() {
  useEffect(() => {
    // Fade page sections in as they enter the screen. Leave motion off when
    // the visitor prefers reduced motion or the browser lacks this feature.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return

    const revealTargets = document.querySelectorAll('main > section:not(:first-child) > div:not([aria-hidden]), main .page-section > div:not([aria-hidden]), #audience .audience-card, #audience .audience-entry, footer')
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0, rootMargin: '0px 0px -24px 0px' })

    revealTargets.forEach(target => {
      target.classList.add('page-reveal')
      observer.observe(target)
    })

    // Fade every visible text and UI component upward as it enters the viewport.
    // Includes headings, cards, lists, buttons, images, carousels, maps, forms and FAQ rows.
    const componentSelector = [
      'main h1', 'main h2', 'main h3', 'main p',
      'main li:not(.tools-track li):not(.institute-carousel li):not(.rm-item):not(.comparison-row)',
      'main label', 'main details', 'main summary', 'main blockquote', 'main dt', 'main dd',
      'main button', 'main a', 'main form', 'main article', 'main img:not(.tools-track img):not(.institute-carousel img)',
      'main iframe', 'main aside', 'main .tools-carousel', 'main .institute-carousel',
      'main [class*="card"]:not(.rm-item)', 'main [class*="grid"] > li:not(.rm-item):not(.comparison-row)',
      'footer h2', 'footer h3', 'footer p', 'footer li', 'footer a', 'footer button',
    ].join(', ')

    const textObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('text-fade-up-is-visible')
          textObserver.unobserve(entry.target)
        }
      })
    }, { threshold: 0.01, rootMargin: '0px 0px -12px 0px' })

    let staggerIndex = 0

    function prepareFadeTargets(root = document) {
      root.querySelectorAll(componentSelector).forEach(target => {
        if (target.classList.contains('text-fade-up')) return
        target.classList.add('text-fade-up')
        target.style.setProperty('--fade-delay', `${Math.min(staggerIndex++ % 5, 4) * 45}ms`)
        textObserver.observe(target)
      })
    }

    prepareFadeTargets()

    // Catch components mounted after initial render, especially the lead form modal.
    const mutationObserver = new MutationObserver(mutations => {
      let changed = false
      mutations.forEach(mutation => {
        if (mutation.addedNodes.length) changed = true
      })
      if (changed) prepareFadeTargets(document)
    })
    mutationObserver.observe(document.body, { childList: true, subtree: true })

    return () => {
      observer.disconnect()
      textObserver.disconnect()
      mutationObserver.disconnect()
      revealTargets.forEach(target => target.classList.remove('page-reveal', 'is-revealed'))
      document.querySelectorAll('.text-fade-up').forEach(target => {
        target.classList.remove('text-fade-up', 'text-fade-up-is-visible')
        target.style.removeProperty('--fade-delay')
      })
    }
  }, [])

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 bg-cta text-ink px-3 py-2 rounded z-50">Skip to content</a>
      <main id="main">
        <Hero />
        <ContentSections />
        <Roadmap />
        <Mentor />
        <Testimonials />
        <Location />
        <FAQ />
      </main>
      <Footer />
      <LeadFormModal />
    </>
  )
}
