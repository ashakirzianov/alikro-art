import { cacheLife, cacheTag } from "next/cache"
import { ImageResponse } from "next/og"
import sharp from "sharp"
import { assetAlt, AssetMetadata } from "@/shared/asset"
import { assetHeight, assetWidth } from "@/shared/asset"
import { allCollections } from "@/shared/collection"
import { imageSrc } from "@/shared/image"
import { getAssetsForCollection, getUniqueTags, getUniqueYears } from "@/shared/metadataStore"
import { getTiles } from "@/app/(detailed)/tiles"

const WIDTH = 1200
const HEIGHT = 600
// The widths xaxis serves variants at; a placed image fetches the smallest one that covers it
const VARIANT_WIDTHS = [96, 160, 320, 480, 640, 768, 960, 1200, 1600, 1920, 2560]
// Covers the wait too: monore makes the variants it lacks one at a time, and a render asks for up to ~35
const IMAGE_TIMEOUT_MS = 30_000
// For the renders on demand: ~15 images through satori can exceed Vercel's 10s default
export const maxDuration = 60

// The galleries whose previews the build renders. Materials are left to their first request:
// they are as many as the rest together, and each render fetches ~15 images from monore.
export async function generateStaticParams(): Promise<{ slug: string[] }[]> {
  const collections = await Promise.all(allCollections().map(async ({ id }) => ({
    id,
    assets: await getAssetsForCollection(id),
  })))
  const tags = await getUniqueTags()
  const years = await getUniqueYears()
  return [
    ...collections.filter(({ assets }) => assets.length > 0).map(({ id }) => [id]),
    ...tags.map(tag => ['tag', tag]),
    ...years.map(year => ['year', `${year}`]),
  ].map(slug => ({ slug }))
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string[] }> },
) {
  const { slug } = await params
  const image = await renderOgImage(slug)
  if (image === undefined) {
    return new Response('Not found', { status: 404 })
  }
  return new Response(image, { headers: { 'content-type': 'image/jpeg' } })
}

// The preview of a gallery as a JPEG, or undefined when the gallery has no works.
// Throws when an image is missing, so neither a build nor the cache stores a preview with a gap.
async function renderOgImage(slug: string[]): Promise<Uint8Array<ArrayBuffer> | undefined> {
  'use cache'
  cacheLife('max')
  cacheTag('cms-content')
  const assets = await assetsForSlug(slug)
  if (assets.length === 0) {
    return undefined
  }
  const lines = computeLines({
    assets,
    fractions: [40, 45, 15],
    width: WIDTH,
    height: HEIGHT,
  })
  // Fetch and convert every placed image up front, all at once, so the render itself does no I/O
  const images = await Promise.all(lines.map(line => Promise.all(
    line.assets.map(asset => imageForAsset({ asset, height: line.height })),
  )))
  const png = await new ImageResponse(
    <Preview lines={lines.map((line, index) => ({
      height: line.height,
      images: images[index],
    }))} />,
    { width: WIDTH, height: HEIGHT },
  ).arrayBuffer()
  // Few works leave part of the canvas transparent, which a JPEG would show black
  return new Uint8Array(await sharp(png).flatten({ background: '#fff' }).jpeg({ quality: 80 }).toBuffer())
}

type PlacedImage = {
  asset: AssetMetadata,
  width: number,
  // A JPEG data URI
  dataUri: string,
}

async function assetsForSlug(slug: string[]): Promise<AssetMetadata[]> {
  const [filter, value] = slug
  if (filter === undefined) {
    return []
  }
  const tiles = await getTiles(filter, value)
  return tiles
    .map(tile => tile.kind === 'asset' ? tile.asset : null)
    .filter(a => a !== null) as AssetMetadata[]
}

function Preview({ lines }: {
  lines: Array<{ height: number, images: PlacedImage[] }>,
}) {
  return <div style={{
    display: 'flex',
    flexDirection: 'column',
    padding: '0 0 0 0',
    margin: '0 0 0 0',
    gap: '0 0 0 0',
  }}>
    {
      lines.map(({ height, images }, index) => {
        return <AssetLine
          key={index}
          images={images}
          height={height}
        />
      })
    }
  </div>
}

function AssetLine({ images, height, }: {
  images: PlacedImage[],
  height: number,
}) {
  return <div style={{
    display: 'flex',
    overflow: 'hidden',
    width: '100%',
  }}>
    <div style={{
      display: 'flex',
      flexDirection: 'row',
      flexWrap: 'nowrap',
      justifyContent: 'flex-start',
      height,
      padding: '0 0 0 0',
      margin: '0 0 0 0',
      gap: '0 0 0 0',
    }}>
      {images.map(({ asset, width, dataUri }) => {
        // eslint-disable-next-line @next/next/no-img-element
        return <img
          key={asset.id}
          src={dataUri}
          alt={assetAlt(asset)}
          style={{
            height,
            aspectRatio: `${assetWidth(asset)} / ${assetHeight(asset)}`,
            width,
            objectFit: 'fill',
          }}
        />
      })}
    </div>
  </div >
}

// Satori cannot decode WebP, and xaxis serves WebP only, so convert to JPEG here
async function imageForAsset({ asset, height }: {
  asset: AssetMetadata,
  height: number,
}): Promise<PlacedImage> {
  const width = Math.ceil(assetWidth(asset) * (height / assetHeight(asset)))
  const variantWidth = VARIANT_WIDTHS.find(w => w >= width) ?? VARIANT_WIDTHS[VARIANT_WIDTHS.length - 1]
  const url = imageSrc({ src: asset.src, width: variantWidth })
  // The timeout covers reading the body too
  const res = await fetch(url, { signal: AbortSignal.timeout(IMAGE_TIMEOUT_MS) })
  if (!res.ok) {
    throw new Error(`OG image fetch failed: ${res.status} ${url}`)
  }
  const webp = Buffer.from(await res.arrayBuffer())
  const jpeg = await sharp(webp).jpeg({ quality: 80 }).toBuffer()
  return { asset, width, dataUri: `data:image/jpeg;base64,${jpeg.toString('base64')}` }
}

function computeLines({
  assets, fractions, width, height,
}: {
  assets: AssetMetadata[],
  fractions: number[],
  width: number,
  height: number
}) {
  const lines: Array<{
    height: number,
    assets: AssetMetadata[],
  }> = fractions.map(fraction => ({
    height: Math.floor(height * fraction / 100),
    assets: [],
  }))
  let totalWidth = 0
  let currentLineIdx = 0
  for (const asset of assets) {
    if (currentLineIdx >= lines.length) {
      break
    }
    const line = lines[currentLineIdx]
    line.assets.push(asset)
    totalWidth += assetWidth(asset) * (line.height / assetHeight(asset))
    if (totalWidth > width) {
      currentLineIdx += 1
      totalWidth = 0
    }
  }
  return lines
}