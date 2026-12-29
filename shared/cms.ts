import { AssetMetadata } from "./asset"
import { Collection } from "./collection"

// Get all released works from xaxis
export async function fetchAllAssetMetadata(): Promise<AssetMetadata[]> {
    const res = await fetchRetryingRefusals(worksEndpoint())
    // Every failure throws rather than answering [], so neither a build nor the cache ever stores an empty site
    if (!res.ok) {
        throw new Error(`Fetching works failed: ${res.status} ${res.statusText}`)
    }
    const works: Work[] = await res.json()
    const assets = works.flatMap(work => {
        const asset = assetFromWork(work)
        return asset ? [asset] : []
    })
    // A 200 whose works all lack `src` (or with no works at all) would be an empty site too
    if (assets.length === 0) {
        throw new Error(`Fetching works answered ${works.length} works, none with an image`)
    }
    return assets
}

export type About = {
    text: string, // markdown
    links: SocialLinks,
}

export type SocialLinks = {
    instagram: string | undefined,
    behance: string | undefined,
    email: string | undefined,
}

// Get the About page's text and links from xaxis. It throws on every failure, as the works' read does
export async function fetchAbout(): Promise<About> {
    const { url, key } = worksEndpoint()
    const res = await fetchRetryingRefusals({ url: new URL('about', url).href, key })
    if (!res.ok) {
        throw new Error(`Fetching about failed: ${res.status} ${res.statusText}`)
    }
    const { text, links }: AboutAnswer = await res.json()
    if (text.trim() === '') {
        throw new Error('Fetching about answered no text')
    }
    return {
        text,
        links: {
            instagram: links.instagram ?? undefined,
            behance: links.behance ?? undefined,
            email: links.email ?? undefined,
        },
    }
}

// Get the collections from xaxis, in their order. It throws on every failure, as the works' read does
export async function fetchCollections(): Promise<Collection[]> {
    const { url, key } = worksEndpoint()
    const res = await fetchRetryingRefusals({ url: new URL('collections', url).href, key })
    if (!res.ok) {
        throw new Error(`Fetching collections failed: ${res.status} ${res.statusText}`)
    }
    const collections: CollectionAnswer[] = await res.json()
    return collections.map(({ id, title, description, kind, tag }) => ({
        id,
        title,
        description: description ?? undefined,
        kind: kind ?? undefined,
        tag: tag ?? undefined,
    }))
}

function worksEndpoint() {
    const url = process.env.XAXIS_WORKS_URL
    const key = process.env.XAXIS_SITE_KEY
    if (!url || !key) {
        throw new Error('XAXIS_WORKS_URL and XAXIS_SITE_KEY must both be set')
    }
    return { url, key }
}

// monore runs a few evaluations at once and refuses the rest with a 429, by design, and after a revalidation
// every process of the site asks at once. The waits sum to at most 6.5 s, inside Vercel's 10 s for a function,
// and are random so that the refused don't ask again together.
const RETRY_WAITS_MS = [500, 1000, 2000, 3000]

async function fetchRetryingRefusals({ url, key }: {
    url: string,
    key: string,
}): Promise<Response> {
    for (const wait of RETRY_WAITS_MS) {
        const res = await fetchWithKey({ url, key })
        if (res.status !== 429) {
            return res
        }
        await new Promise(resolve => setTimeout(resolve, wait * (0.5 + Math.random() / 2)))
    }
    return fetchWithKey({ url, key })
}

function fetchWithKey({ url, key }: {
    url: string,
    key: string,
}) {
    return fetch(url, {
        headers: { Authorization: `Bearer ${key}` },
        // Next answers a repeated fetch from the first one's response, the 429 too, unless it carries a signal
        signal: new AbortController().signal,
    })
}

// The shape `api/works` answers with: absent values are `null`
type Work = {
    id: string,
    src: string | null,
    width: number | null,
    height: number | null,
    uploaded: string | null,
    order: number | null,
    kind: string | null,
    title: string | null,
    year: number | null,
    material: string | null,
    tags: string[] | null,
}

// The shape `api/about` answers with: a link left empty is `null`
type AboutAnswer = {
    text: string,
    links: {
        instagram: string | null,
        behance: string | null,
        email: string | null,
    },
}

// The shape `api/collections` answers a list of, never an empty one: absent values are `null`
type CollectionAnswer = {
    id: string,
    title: string,
    description: string | null,
    kind: string | null,
    tag: string | null,
}

// A work without `src` has no public image, so the site cannot show it
function assetFromWork(work: Work): AssetMetadata | undefined {
    if (work.src === null) {
        return undefined
    }
    return {
        id: work.id,
        src: work.src,
        width: work.width ?? undefined,
        height: work.height ?? undefined,
        uploaded: timestampFromIso(work.uploaded),
        order: work.order ?? undefined,
        kind: work.kind ?? undefined,
        title: work.title ?? undefined,
        year: work.year ?? undefined,
        material: work.material ?? undefined,
        tags: work.tags ?? undefined,
    }
}

// A work without an upload time sorts as the newest
function timestampFromIso(iso: string | null): number {
    const timestamp = iso === null ? NaN : Date.parse(iso)
    return Number.isNaN(timestamp) ? Number.MAX_SAFE_INTEGER : timestamp
}
