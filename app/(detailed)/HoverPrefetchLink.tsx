'use client'
import Link from "next/link"
import { ComponentProps, useState } from "react"

// A link that prefetches once hovered: a gallery has hundreds, and `Link` alone prefetches each one scrolled into view
export function HoverPrefetchLink(props: Omit<ComponentProps<typeof Link>, 'prefetch' | 'onMouseEnter'>) {
    const [isHovered, setIsHovered] = useState(false)
    return <Link
        {...props}
        prefetch={isHovered ? null : false}
        onMouseEnter={() => setIsHovered(true)}
    />
}
