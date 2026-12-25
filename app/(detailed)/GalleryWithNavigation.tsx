import Link from "next/link"
import { AssetImage } from "@/app/AssetImage"
import { AssetDescription } from "./AssetDescription"
import { OpenWorkLink } from "./OpenWorkLink"
import { clsx } from "clsx"
import { GalleryTile, GalleryTileAsset, GalleryTileNavigation, GalleryTileSection } from "./tiles"

export function GalleryWithNavigation({
    tiles, pathname,
}: {
    tiles: GalleryTile[],
    pathname: string,
}) {
    const columns = buildColumns({
        tiles, count: 4,
    })
    return (
        <div className="flex flex-row gap-2">
            {columns.map((column, columnIdx) => (
                <div key={columnIdx} className="flex flex-col w-1/4 gap-1 overflow-hidden min-w-0">
                    {column.map((tile, tileIdx) => (
                        <GalleryTileView
                            key={tileIdx}
                            tile={tile}
                            pathname={pathname}
                        />
                    ))}
                </div>
            ))}
        </div>
    )
}

function buildColumns({ tiles, count }: {
    tiles: GalleryTile[],
    count: number,
}) {

    const columns: GalleryTile[][] = Array.from({ length: count }, () => [])
    tiles.forEach((tile, index) => {
        const columnIndex = index % count
        columns[columnIndex].push(tile)
    })

    return columns
}

function GalleryTileView({ tile, pathname }: { tile: GalleryTile, pathname: string }) {
    switch (tile.kind) {
        case 'asset':
            return <AssetTileView tile={tile} pathname={pathname} />
        case 'section':
            return <SectionTileView tile={tile} />
        case 'navigation':
            return <NavigationTileView tile={tile} />
    }
}

function AssetTileView({ tile, pathname }: {
    tile: GalleryTileAsset,
    pathname: string,
}) {
    return (
        <div id={tile.asset.id} className="flex flex-col break-inside-avoid-column">
            <OpenWorkLink assetId={tile.asset.id} pathname={pathname}>
                <AssetImage asset={tile.asset} sizes="25vw" />
            </OpenWorkLink>
            <span className="text-xs text-accent block overflow-hidden min-w-0 wrap-break-word">
                <AssetDescription asset={tile.asset} pathname={pathname} responsive />
            </span>
        </div>
    )
}

function SectionTileView({ tile }: { tile: GalleryTileSection }) {
    const content = tile.href ? <Link href={tile.href} className="hover:text-secondary hover:bg-accent">{tile.title}</Link>
        : tile.title
    return <div className="p-4 flex flex-col items-center justify-center text-center border-accent border-0">
        <h2 className="text-accent text-lg sm:text-3xl lg:text-6xl" id={tile.id}>{content}</h2>
    </div>
}

function NavigationTileView({ tile }: {
    tile: GalleryTileNavigation,
}) {
    return (
        <nav className="@container flex flex-col gap-0 items-end px-0 py-0 lg:px-4 lg:py-1 border-accent border-y-2 sm:border-2 lg:border-4">
            {tile.links.map((link, index) => {
                return <span key={index}>
                    <Link
                        key={index}
                        scroll={true}
                        href={link.href}
                        // Capped at 18% of the tile's width, where the longest word, `illustrations`, still fits
                        className={clsx(
                            'text-[min(1.125rem,18cqi)] sm:text-[min(1.875rem,18cqi)] lg:text-[min(3.75rem,18cqi)]',
                            'leading-normal sm:leading-tight lg:leading-none', {
                            'text-secondary bg-accent': link.selected,
                            'text-accent hover:text-secondary hover:bg-accent': !link.selected,
                        })}
                    >
                        {link.title}
                    </Link>
                </span>
            })}
        </nav>
    )
}