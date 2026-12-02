import { useEffect, useRef, useState } from 'react'

const creativeAdhyayanPoints = [
    { text: 'Run By A Real Marketing Agency', highlight: 'Real Marketing Agency' },
    { text: 'Practical-First Learning Approach', highlight: 'Practical-First Learning' },
    { text: 'Work On Live Client Projects', highlight: 'Live Client Projects' },
    { text: 'Separate Experts For Each Specialization', highlight: 'Separate Experts' },
    { text: 'Learn Strategies Used In Actual Campaigns', highlight: 'Actual Campaigns' },
    { text: 'Understand Real Marketing Challenges', highlight: 'Real Marketing Challenges' },
]

const otherInstitutePoints = [
    { text: 'Mostly Education-Focused', highlight: 'Education-Focused' },
    { text: 'Mostly Theory-Based Teaching', highlight: 'Theory-Based Teaching' },
    { text: 'Limited Real-World Exposure', highlight: 'Limited Real-World Exposure' },
    { text: 'Often One Trainer Teaches Everything', highlight: 'One Trainer' },
    { text: 'Mostly Learn From Textbook Examples', highlight: 'Textbook Examples' },
    { text: 'Limited Industry Experience', highlight: 'Limited Industry Experience' },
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
    width: 340px;
    height: 340px;
    border-radius: 9999px;
    filter: blur(80px);
    opacity: .55;
    pointer-events: none;
    animation: comparison-orb-drift 8s ease-in-out infinite;
}
.comparison-orb-left  { top: -110px; left: -110px; background: #FCE5E9; }
.comparison-orb-right { bottom: -110px; right: -110px; background: #DDF5E8; animation-delay: -4s; }

@keyframes comparison-orb-drift {
    0%, 100% { transform: translate(0, 0) scale(1); }
    50% { transform: translate(18px, -14px) scale(1.08); }
}

@keyframes comparison-vs-spin {
    to { transform: rotate(360deg); }
}

@keyframes comparison-vs-pulse {
    0%, 100% { transform: scale(1); box-shadow: 0 8px 22px rgba(68,39,112,.25); }
    50% { transform: scale(1.06); box-shadow: 0 12px 28px rgba(113,71,184,.38); }
}

@keyframes comparison-icon-ring {
    0% { transform: scale(.85); opacity: .5; }
    70%, 100% { transform: scale(1.45); opacity: 0; }
}

@keyframes comparison-row-float {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-2px); }
}

.comparison-vs-ring {
    animation: comparison-vs-spin 16s linear infinite;
}

.comparison-section[data-visible="true"] .comparison-vs-badge {
    animation: comparison-vs-pulse 2.8s ease-in-out infinite;
}

.comparison-icon-pulse {
    position: relative;
}
.comparison-icon-pulse::after {
    content: '';
    position: absolute;
    inset: -3px;
    border-radius: 9999px;
    border: 1.5px solid currentColor;
    opacity: 0;
    animation: comparison-icon-ring 2.8s ease-out infinite;
    animation-delay: var(--row-delay, 0ms);
    pointer-events: none;
}

.comparison-section[data-visible="true"] .comparison-row {
    animation: comparison-row-float 4.5s ease-in-out infinite;
    animation-delay: calc(var(--panel-delay) + var(--row-delay) + 800ms);
}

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
    .comparison-section .comparison-vs,
    .comparison-orb,
    .comparison-vs-ring,
    .comparison-vs-badge,
    .comparison-icon-pulse::after {
        opacity: 1 !important;
        transform: none !important;
        transition: none !important;
        animation: none !important;
    }
    .comparison-icon-pulse::after { opacity: 0 !important; }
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
            className={`comparison-panel h-full rounded-[24px] border-[3px] border-white p-4 shadow-[0_14px_34px_rgba(36,47,65,.08)] sm:p-5 lg:p-6 ${tone.panel}`}
        >
            <div className="comparison-title mx-auto mb-4 flex w-fit items-center gap-2.5 rounded-full border border-white/80 bg-white/95 py-2 pl-2.5 pr-4 shadow-[0_6px_18px_rgba(36,47,65,.08)] sm:mb-5 sm:py-2.5 sm:pl-3 sm:pr-5">
                <span
                    aria-hidden="true"
                    style={{
                        '--pulse-color': tone.color,
                        '--pulse-delay': `${panelDelay + PULSE_START - 300}ms`,
                        '--pulse-scale': 1.5,
                    }}
                    className={`comparison-icon grid h-8 w-8 shrink-0 place-items-center rounded-full font-bold leading-none text-white sm:h-9 sm:w-9 ${positive ? 'text-xl sm:text-2xl' : 'text-[34px] sm:text-[38px]'} ${tone.icon}`}
                >
                    {tone.symbol}
                </span>
                <h3 className="font-['Bricolage_Grotesque'] text-lg font-extrabold leading-tight text-[#18315A] sm:text-xl lg:text-2xl">{title}</h3>
            </div>
            <ul className="grid gap-2.5">
                {items.map(({ text, highlight }, index) => (
                    <li
                        key={text}
                        style={{ '--row-delay': `${index * ROW_STEP}ms` }}
                        className="comparison-row flex min-h-[48px] items-center gap-3 rounded-xl border border-white/85 bg-white/85 px-3 py-2.5 shadow-[0_4px_14px_rgba(36,47,65,.05)] sm:min-h-[52px] sm:px-4"
                    >
                        <span
                            aria-hidden="true"
                            style={{
                                '--pulse-color': tone.color,
                                '--pulse-delay': `${panelDelay + PULSE_START + index * PULSE_STEP}ms`,
                                '--pulse-scale': 1.7,
                            }}
                            className={`comparison-icon grid h-7 w-7 shrink-0 place-items-center rounded-full font-bold leading-none text-white sm:h-8 sm:w-8 ${positive ? 'text-base sm:text-lg' : 'text-[28px] sm:text-[32px]'} ${tone.icon}`}
                        >
                            {tone.symbol}
                        </span>
                        <span className="sr-only">{tone.label}: </span>
                        <span className="text-xs font-medium leading-snug text-[#18315A] sm:text-sm">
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
            className="comparison-section relative overflow-hidden border-b border-[#E8E7E5] bg-[#F7F8F7] px-4 py-10 sm:px-7 sm:py-12 lg:px-10 lg:py-14"
        >
            <style>{styles}</style>
            <div aria-hidden="true" className="comparison-orb comparison-orb-left" />
            <div aria-hidden="true" className="comparison-orb comparison-orb-right" />
            <h2 className="relative mx-auto mb-7 max-w-3xl text-center font-['Bricolage_Grotesque'] text-2xl font-bold leading-tight text-[#18315A] sm:mb-9 sm:text-3xl lg:text-4xl">
                Agency-Backed Learning, <span className="text-[#7147B8]">Not Just Classroom Theory</span>
            </h2>
            <div className="relative mx-auto grid max-w-5xl items-stretch lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-center">
                <ComparisonPanel title="Other Institutes" items={otherInstitutePoints} side="left" />
                <div
                    aria-hidden="true"
                    className="comparison-vs relative z-10 mx-auto -my-4 grid h-[64px] w-[64px] place-items-center lg:-mx-5 lg:my-0 lg:h-[74px] lg:w-[74px]"
                >
                    <span className="comparison-vs-ring absolute -inset-1.5 rounded-full border-2 border-dashed border-[#8E63D2]/50" />
                    <span className="comparison-vs-badge grid h-full w-full place-items-center rounded-full border-[4px] border-[#F7F8F7] bg-[#7147B8] text-lg font-black uppercase text-white shadow-[0_8px_22px_rgba(68,39,112,.25)] lg:text-xl">
                        VS
                    </span>
                </div>
                <ComparisonPanel title="At Creative Adhyayan" items={creativeAdhyayanPoints} positive side="right" />
            </div>
        </section>
    )
}