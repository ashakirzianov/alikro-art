import { all, Collection, queryForCollection } from "./collection"
import { hrefForCollection } from "./href"
import { AssetQuery, and, not, tag } from "./query"

export type Slide = {
    title: string,
    href: string,
    query: AssetQuery,
    includeLinks?: boolean,
}

const selfPortraits = tag('Self-portrait')

export const firstSlide: Slide = {
    title: all.title,
    href: hrefForCollection({ collectionId: all.id }),
    query: selfPortraits,
    includeLinks: true,
}

export function slidesForKinds(kindCollections: Collection[]): Slide[] {
    return [firstSlide, ...kindCollections.map(collection => ({
        title: `${collection.title.charAt(0).toUpperCase()}${collection.title.slice(1)}.`,
        href: hrefForCollection({ collectionId: collection.id }),
        // The self-portraits have the first slide
        query: and(queryForCollection(collection), not(selfPortraits)),
    }))]
}
