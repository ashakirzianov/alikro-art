'use client'
import Link from "next/link"
import { ReactNode } from "react"
import { hrefForAssetModal } from "@/shared/href"

// Opens a work over its gallery. Only client code reads `?show=`, so it is a native history entry, not a router
// navigation; the entry's `gallery` tells WorkModal's close that the gallery is right behind it.
export function OpenWorkLink({ assetId, pathname, children }: {
    assetId: string,
    pathname: string,
    children: ReactNode,
}) {
    const href = hrefForAssetModal({ pathname, assetId })
    return <Link
        href={href}
        className="block"
        prefetch={false}
        onNavigate={e => {
            e.preventDefault()
            window.history.pushState({ gallery: pathname }, '', href)
        }}
    >
        {children}
    </Link>
}
