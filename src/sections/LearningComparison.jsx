import { useEffect, useRef, useState } from 'react'

const creativeAdhyayanPoints = [
    { text: 'Run by a real marketing agency', highlight: 'real marketing agency' },
    { text: 'Practical-first learning approach', highlight: 'Practical-first learning' },
    { text: 'Work on live client projects', highlight: 'live client projects' },
    { text: 'Separate experts for each specialization', highlight: 'Separate experts' },
    { text: 'Learn strategies used in actual campaigns', highlight: 'actual campaigns' },
    { text: 'Understand real marketing challenges', highlight: 'real marketing challenges' },
]

const otherInstitutePoints = [
    { text: 'Mostly education-focused', highlight: 'education-focused' },
    { text: 'Mostly theory-based teaching', highlight: 'theory-based teaching' },
    { text: 'Limited real-world exposure', highlight: 'Limited real-world exposure' },
    { text: 'Often one trainer teaches everything', highlight: 'one trainer' },
    { text: 'Mostly learn from textbook examples', highlight: 'textbook examples' },
    { text: 'Limited industry experience', highlight: 'Limited industry experience' },
]

// Timing (ms): left panel first, then VS badge, then the Creative Adhyayan panel.
const PANEL_DELAY = { left: 0, right: 450 }
const ROW_STEP = 90

// Pulse timing (ms): starts after the reveal finishes, then ripples down the list.
const PULSE_START = 900
const PULSE_STEP = 150

const styles = `
.comparison-orb {
    position: absolute;
    width: 360px;
    height: 360px;
    border-radius: 9999px;
    filter: blur(80px);
    opacity: .5;
    pointer-events: none;
}
.comparison-orb-left  { top: -120px; left: -120px; background: #FCE5E9; }
.comparison-orb-right { bottom: -120px; right: -120px; background: #DDF5E8; }

/* Hidden state: only applied while JS is active and motion is allowed */
.comparison-section[data-animate="true"] .comparison-panel,
.comparison-section[data-animate="true"] .comparison-row,
.comparison-section[data-animate="true"] .comparison-vs {
    opacity: 0;
    will-change: opacity, transform;
}
.comparison-section[data-animate="true"] .comparison-panel { transform: translateY(24px); }
.comparison-section[data-animate="true"] .comparison-row   { transform: translateY(14px); }
.comparison-section[data-animate="true"] .comparison-vs    { transform: scale(.6); }

/* Visible state */
.comparison-section[data-animate="true"][data-visible="true"] .comparison-panel,
.comparison-section[data-animate="true"][data-visible="true"] .comparison-row {
    opacity: 1;
    transform: none;
}
.comparison-section[data-animate="true"][data-visible="true"] .comparison-vs {
    opacity: 1;
    transform: scale(1);
}

.comparison-section[data-animate="true"][data-visible="true"] .comparison-panel {
    transition: opacity .7s ease var(--panel-delay), transform .7s cubic-bezier(.22,.8,.3,1) var(--panel-delay);
}
.comparison-section[data-animate="true"][data-visible="true"] .comparison-row {
    transition: opacity .55s ease calc(var(--panel-delay) + 250ms + var(--row-delay)),
                transform .55s cubic-bezier(.22,.8,.3,1) calc(var(--panel-delay) + 250ms + var(--row-delay));
}
.comparison-section[data-animate="true"][data-visible="true"] .comparison-vs {
    transition: opacity .4s ease 300ms, transform .5s cubic-bezier(.34,1.56,.64,1) 300ms;
}

/* Icon pulse: an expanding ring behind each icon */
.comparison-icon {
    position: relative;
    isolation: isolate; /* keeps the ring behind the icon but above the row background */
}
@keyframes comparison-pulse {
    0%   { transform: scale(1); opacity: .55; }
    70%  { opacity: 0; }
    100% { transform: scale(var(--pulse-scale, 1.7)); opacity: 0; }
}
@media (prefers-reduced-motion: no-preference) {
    .comparison-section[data-visible="true"] .comparison-icon::after {
        content: '';
        position: absolute;
        inset: 0;
        z-index: -1;
        border-radius: 9999px;
        background: var(--pulse-color);
        pointer-events: none;
        animation: comparison-pulse 2.2s ease-out var(--pulse-delay, 0ms) infinite backwards;
    }
}

@media (prefers-reduced-motion: reduce) {
    .comparison-section .comparison-panel,
    .comparison-section .comparison-row,
    .comparison-section .comparison-vs {
        opacity: 1 !important;
        transform: none !important;
        transition: none !important;
    }
}
`

function HighlightedText({ text, highlight }) {
    const start = text.indexOf(highlight)
    if (start === -1) return <>{text}</>
    return (
        <>
            {text.slice(0, start)}
            <strong className="font-bold">{highlight}</strong>
            {text.slice(start + highlight.length)}
        </>
    )
}

function ComparisonPanel({ title, items, positive, side }) {
    const tone = positive
        ? { panel: 'bg-[#DDF5E8]', icon: 'bg-[#18A957] shadow-[0_6px_16px_rgba(24,169,87,.28)]', color: '#18A957', symbol: '\u2713', label: 'Yes' }
        : { panel: 'bg-[#FCE5E9]', icon: 'bg-[#EF4545] shadow-[0_6px_16px_rgba(239,69,69,.28)]', color: '#EF4545', symbol: '\u00D7', label: 'No' }

    const panelDelay = PANEL_DELAY[side]

    return (
        <div
            style={{ '--panel-delay': `${panelDelay}ms` }}
            className={`comparison-panel h-full rounded-[28px] border-[3px] border-white p-4 shadow-[0_18px_42px_rgba(36,47,65,.08)] sm:p-6 lg:p-8 ${tone.panel}`}
        >
            <div className="comparison-title mx-auto mb-5 flex w-fit items-center gap-3 rounded-full border border-white/80 bg-white/90 py-2.5 pl-3 pr-5 shadow-[0_8px_24px_rgba(36,47,65,.08)] sm:mb-7 sm:py-3 sm:pl-4 sm:pr-6">
                <span
                    aria-hidden="true"
                    style={{
                        '--pulse-color': tone.color,
                        '--pulse-delay': `${panelDelay + PULSE_START - 300}ms`,
                        '--pulse-scale': 1.5,
                    }}
                    className={`comparison-icon grid h-11 w-11 shrink-0 place-items-center rounded-full text-3xl font-bold leading-none text-white sm:h-14 sm:w-14 ${tone.icon}`}
                >
                    {tone.symbol}
                </span>
                <h2 className="font-['Bricolage_Grotesque'] text-lg font-bold leading-tight text-[#18315A] sm:text-2xl">{title}</h2>
            </div>
            <ul className="grid gap-3">
                {items.map(({ text, highlight }, index) => (
                    <li
                        key={text}
                        style={{ '--row-delay': `${index * ROW_STEP}ms` }}
                        className="comparison-row flex min-h-[68px] items-center gap-3 rounded-2xl border border-white/80 bg-white/75 px-3 py-3 shadow-[0_6px_18px_rgba(36,47,65,.05)] sm:min-h-[76px] sm:gap-4 sm:px-5 sm:py-4"
                    >
                        <span
                            aria-hidden="true"
                            style={{
                                '--pulse-color': tone.color,
                                '--pulse-delay': `${panelDelay + PULSE_START + index * PULSE_STEP}ms`,
                                '--pulse-scale': 1.7,
                            }}
                            className={`comparison-icon grid h-10 w-10 shrink-0 place-items-center rounded-full text-2xl font-bold leading-none text-white ${tone.icon}`}
                        >
                            {tone.symbol}
                        </span>
                        <span className="sr-only">{tone.label}: </span>
                        <span className="text-sm font-medium leading-snug text-[#18315A] sm:text-base">
                            <HighlightedText text={text} highlight={highlight} />
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    )
}

export default function LearningComparison() {
    const ref = useRef(null)
    const [animate, setAnimate] = useState(false)
    const [visible, setVisible] = useState(false)

    useEffect(() => {
        const node = ref.current
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        if (!node || reduce || !('IntersectionObserver' in window)) return

        setAnimate(true) // enable hidden state only once we know we can reveal it
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true)
                    observer.disconnect() // play once
                }
            },
            { threshold: 0.15 }
        )
        observer.observe(node)
        return () => observer.disconnect()
    }, [])

    return (
        <section
            ref={ref}
            data-animate={animate}
            data-visible={visible}
            aria-label="Creative Adhyayan compared with other institutes"
            className="comparison-section relative overflow-hidden border-b border-[#E8E7E5] bg-[#F7F8F7] px-4 py-12 sm:px-7 sm:py-16 lg:px-10 lg:py-20"
        >
            <style>{styles}</style>
            <div aria-hidden="true" className="comparison-orb comparison-orb-left" />
            <div aria-hidden="true" className="comparison-orb comparison-orb-right" />
            <div className="relative mx-auto grid max-w-6xl items-stretch lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-center">
                <ComparisonPanel title="Other Institutes" items={otherInstitutePoints} side="left" />
                <span
                    aria-hidden="true"
                    className="comparison-vs relative z-10 mx-auto -my-5 grid h-[76px] w-[76px] place-items-center rounded-full border-[6px] border-[#F7F8F7] bg-[#7147B8] text-xl font-black uppercase text-white shadow-[0_8px_22px_rgba(68,39,112,.25)] lg:-mx-5 lg:my-0 lg:h-[88px] lg:w-[88px] lg:text-2xl"
                >
                    VS
                </span>
                <ComparisonPanel title="Creative Adhyayan" items={creativeAdhyayanPoints} positive side="right" />
            </div>
        </section>
    )
}