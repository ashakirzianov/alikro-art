import { Children, ReactNode, RefObject } from "react"

export function Slider({ ref, children }: {
    ref: RefObject<HTMLDivElement | null>,
    children: ReactNode[],
}) {
    return <div ref={ref} style={{
        scrollTimeline: '--landing-slider y',
        scrollSnapType: 'y mandatory',
        height: '100svh',
        maxHeight: '100svh',
        overflowX: 'hidden',
        overflowY: 'auto',
        scrollPaddingTop: '0svh',
    }}>
        {Children.map(children, (child, idx) =>
            <section key={idx} style={{
                scrollSnapAlign: 'start',
                scrollSnapStop: 'always',
                width: '100svw',
                height: '100svh',
            }}>
                {child}
            </section>)}
    </div>
}