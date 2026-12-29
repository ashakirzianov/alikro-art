import { notFound } from "next/navigation"
import { getTiles } from "@/app/(detailed)/tiles"
import { Gallery } from "@/app/(detailed)/Gallery"
import { generateMetadataForCollectionId } from "@/app/(detailed)/metadata"
import { all } from "@/shared/collection"
import { getCollections } from "@/shared/metadataStore"

type Props = {
    filter: string,
}

export async function generateStaticParams(): Promise<Props[]> {
    const collections = await getCollections()
    return [all.id, ...collections.map(collection => collection.id), 'tag'].map(filter => ({
        filter,
    }))
}

export async function generateMetadata({
    params,
}: {
    params: Promise<Props>,
}) {
    const { filter } = await params
    return generateMetadataForCollectionId(decodeURIComponent(filter))
}

export default async function Page({
    params,
}: {
    params: Promise<Props>,
}) {
    const { filter } = await params
    const pathname = `/${filter}`

    const tiles = await getTiles(decodeURIComponent(filter), undefined)
    if (tiles.length === 0) {
        notFound()
    }

    return <Gallery
        tiles={tiles}
        pathname={pathname}
    />
}