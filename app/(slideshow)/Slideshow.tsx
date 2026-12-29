'use client'
import dynamic from 'next/dynamic'
import { ReactNode, useMemo, useRef } from "react"
import { BehanceLink, InstagramLink, MailLink } from "@/app/(detailed)/about/SocialLinks"
import { Slider } from "./Slider"
import { AssetMetadata } from "@/shared/asset"
import type { SocialLinks } from "@/shared/cms"
import { DynamicLayout } from './DynamicLayout'
import { useAspectRatio } from '@/shared/aspect'
import { allSlides } from '@/shared/slide'

export const ClientsideSlideshow = dynamic(() => Promise.resolve(Slideshow), {
    ssr: false,
    loading: FirstTitle,
})

export type SlideData = {
    assets: AssetMetadata[],
    title: string,
    href: string,
    includeLinks?: boolean,
}
function Slideshow({ slides, links }: {
    slides: SlideData[],
    links: SocialLinks,
}) {
    const sliderRef = useRef<HTMLDivElement>(null)
    const aspect = useAspectRatio()
    const layoutSlides = useMemo(() => slides.map(
        (s, slideIndex) => s.assets.map(a => ({
            ...a,
            pathname: s.href,
            slideIndex,
        }))
    ), [slides])
    const corner = <div className="flex flex-row">
        {links.instagram && <div className="bg-accent hover:bg-white">
            <div className="p-4 invert brightness-0 hover:invert-0 hover:brightness-0">
                <InstagramLink href={links.instagram} />
            </div>
        </div>}
        {links.behance && <div className="bg-accent hover:bg-white">
            <div className="p-4 invert brightness-0 hover:invert-0 hover:brightness-0">
                <BehanceLink href={links.behance} />
            </div>
        </div>}
        {links.email && <div className="bg-accent hover:bg-white">
            <div className="p-4 invert brightness-0 hover:invert-0 hover:brightness-0">
                <MailLink email={links.email} />
            </div>
        </div>}
    </div>
    return <div style={{
        display: 'grid',
        gridTemplateAreas: 'center',
        // The rows are the slider's siblings, so its timeline is named here for them to find
        timelineScope: '--landing-slider',
    }}>
        <div className="flex flex-col" style={{
            width: '100svw',
            height: '100svh',
            gridArea: 'center',
            zIndex: 1,
        }}>
            <DynamicLayout
                slides={layoutSlides}
                aspect={aspect}
                // fractions={[30, 40, 30]}
                // fractions={[25, 50, 25]}
                fractions={[50, 30, 20]}
                sliderRef={sliderRef}
            />
        </div>
        <div style={{
            gridArea: 'center',
            zIndex: 2,
        }}>
            <Slider ref={sliderRef}>
                {
                    slides.map((slide, idx) => {
                        const { title, href, includeLinks } = slide
                        return <TextSlide key={idx} text={title} href={href} corner={includeLinks ? corner : null} />
                    })
                }
            </Slider>
        </div>
    </div>
}

// In the page's HTML, where the first slide will draw the same title, so that the landing isn't blank until its scripts run
function FirstTitle() {
    const { title, href } = allSlides()[0]
    return <div style={{ height: '100svh' }}>
        <TextSlide text={title} href={href} />
    </div>
}

function TextSlide({
    text, href, corner
}: {
    text: string,
    href: string,
    corner?: ReactNode,
}) {
    return <div className="flex flex-col py-[8svh] justify-between h-full cursor-pointer" onClick={(e) => {
        if ((e.target as HTMLElement).closest('a, button')) return
        const elements = document.elementsFromPoint(e.clientX, e.clientY)
        const link = elements.find(el => el.hasAttribute('data-asset-id')) as HTMLAnchorElement | undefined
        if (link) link.click()
    }}>
        <div>
            {/* TODO: make this a Link (once I figure out how to make it work with the slider) */}
            <a href={href} className="inline text-9xl bg-accent text-white mt-[30svh] self-start text-[min(12svw,10svh)] hover:bg-white hover:text-black">{text}</a>
        </div>
        {corner ? <div className="self-end">{corner}</div> : null}
    </div>
}