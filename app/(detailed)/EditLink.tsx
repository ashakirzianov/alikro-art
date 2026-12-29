'use client'
import { useIsClient, useShowEditButton } from "@/shared/setting"
import Link from "next/link"

export function EditLink({ href }: { href: string }) {
    const isClient = useIsClient()
    const [showEditButton] = useShowEditButton()
    if (!showEditButton || !isClient) {
        return null
    }
    return <Link href={href}
        className="hover:underline"
        target="_blank" rel="noopener noreferrer"
    >edit</Link>
}