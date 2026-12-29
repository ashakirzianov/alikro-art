import { AssetQuery, and, tag } from "./query"

// A work belongs to it when it is of the kind, where there is one, and carries the tag, where there is one
export type Collection = {
    id: string,
    title: string,
    description: string | undefined,
    kind: string | undefined,
    tag: string | undefined,
}

// The one collection that is no file in monore: the code itself links to `/all`
export const all: Collection = {
    id: 'all',
    title: 'Alikro, an artist.',
    description: 'All works by Alikro.',
    kind: undefined,
    tag: undefined,
}

export function queryForCollection(collection: Collection): AssetQuery {
    return and(
        ...collection.kind !== undefined ? [collection.kind] : [],
        ...collection.tag !== undefined ? [tag(collection.tag)] : [],
    )
}

// Listed among the kinds, with a slide on the landing; any other is listed among the selected
export function isKindCollection(collection: Collection): boolean {
    return collection.kind !== undefined && collection.tag === undefined
}
