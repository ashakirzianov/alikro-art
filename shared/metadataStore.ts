import {
    AssetMetadata, sortAssets,
} from './asset'
import {
    AssetQuery, assetsForQuery,
    year as yearQuery, material as materialQuery, tag as tagQuery,
} from './query'
import { fetchAbout, fetchAllAssetMetadata, fetchCollections } from './cms'
import { all, Collection, isKindCollection, queryForCollection } from './collection'
import { cacheLife, cacheTag } from 'next/cache'
import { preproccessAssets } from './preprocess'

export async function getAssetsForSlideshow() {
    return getSortedAssetsForQuery(null)
}

export async function getAssetsForYear(year: number) {
    const query = yearQuery(year)
    return getSortedAssetsForQuery(query)
}

export async function getAssetsForTag(tag: string) {
    const query = tagQuery(tag)
    return getSortedAssetsForQuery(query)
}

export async function getAssetsForMaterial(material: string) {
    const query = materialQuery(material)
    return getSortedAssetsForQuery(query)
}

export async function getAssetsForCollection(collectionId: string) {
    const collection = await getCollection(collectionId)
    if (collection === undefined) {
        return []
    }
    return getSortedAssetsForQuery(queryForCollection(collection))
}

// The collections with works, in their order, without `all`. The works are matched outside the cache:
// a revalidation serves the old works while it reads the new, and an entry made of them would stay without a new collection
export async function getCollections(): Promise<Collection[]> {
    const [collections, assets] = await Promise.all([getAllCollections(), getAllAssetsMetadata()])
    return collections.filter(collection => assetsForQuery(assets, queryForCollection(collection)).length > 0)
}

export async function getKindCollections(): Promise<Collection[]> {
    const collections = await getCollections()
    return collections.filter(isKindCollection)
}

export async function getSelectedCollections(): Promise<Collection[]> {
    const collections = await getCollections()
    return collections.filter(collection => !isKindCollection(collection))
}

export async function getCollection(id: string): Promise<Collection | undefined> {
    if (id === all.id) {
        return all
    }
    const collections = await getCollections()
    return collections.find(collection => collection.id === id)
}

export async function getUniqueYears() {
    return getUniquePropertyValues('year')
}

export async function getUniqueMaterials() {
    return getUniquePropertyValues('material')
}

export async function getUniqueTags(): Promise<string[]> {
    const assets = await getAllAssetsMetadata()
    return Array.from(new Set(assets.flatMap(asset => asset.tags ?? [])))
}

export async function getAssetMetadata(id: string) {
    const assets = await getAllAssetsMetadata()
    return assets.find(asset => asset.id === id)
}

export async function getAbout() {
    'use cache'
    cacheLife('max')
    cacheTag('cms-content')
    return fetchAbout()
}

async function getUniquePropertyValues<P extends keyof AssetMetadata>(property: P): Promise<AssetMetadata[P][]> {
    const assets = await getAllAssetsMetadata()
    const values = assets
        .map(asset => asset[property])
        .filter((value): value is NonNullable<AssetMetadata[P]> => value !== undefined)
    return Array.from(new Set(values))
}

async function getSortedAssetsForQuery(query: AssetQuery) {
    const unsorted = await getAllAssetsMetadata()
    const assets = sortAssets(unsorted)
    return assetsForQuery(assets, query)
}

async function getAllCollections() {
    'use cache'
    cacheLife('max')
    cacheTag('cms-content')
    return fetchCollections()
}

async function getAllAssetsMetadata() {
    'use cache'
    cacheLife('max')
    cacheTag('cms-content')
    const assets = await fetchAllAssetMetadata()
    return preproccessAssets(assets)
}