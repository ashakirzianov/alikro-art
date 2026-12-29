import { AssetMetadata } from "@/shared/asset"
import { getAbout, getAssetsForSlideshow } from "@/shared/metadataStore"
import { allSlides, Slide } from "@/shared/slide"
import { SlideData, ClientsideSlideshow } from "./Slideshow"
import { assetsForQuery } from "@/shared/query"

export default async function Page() {
    const [assets, about] = await Promise.all([getAssetsForSlideshow(), getAbout()])
    const slides = buildSlides(assets, allSlides())
    return <ClientsideSlideshow slides={slides} links={about.links} />
}

const MIN_ASSETS_PER_SLIDE = 10
function buildSlides(allAssets: AssetMetadata[], slides: Slide[]): SlideData[] {
    return slides
        .map(slide => slideDataForSlide(allAssets, slide))
        .filter(slide => slide.assets.length >= MIN_ASSETS_PER_SLIDE)
}

function slideDataForSlide(allAssets: AssetMetadata[], slide: Slide): SlideData {
    const assets = assetsForQuery(allAssets, slide.query)
    return {
        href: slide.href,
        title: slide.title,
        assets,
        includeLinks: slide.includeLinks === true,
    }
}
