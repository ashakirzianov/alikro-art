import Image from "next/image"
import Link from "next/link"
import type { SocialLinks as Links } from "@/shared/cms"

export function SocialLinks({ links, size = 32 }: {
    links: Links,
    size?: number,
}) {
    return <>
        {links.instagram && <InstagramLink href={links.instagram} size={size} />}
        {links.behance && <BehanceLink href={links.behance} size={size} />}
        {links.email && <MailLink email={links.email} size={size} />}
    </>
}

export function InstagramLink({ href, size = 32 }: {
    href: string,
    size?: number,
}) {
    return <IconLink href={href} src="/icons/instagram.png" alt="Instagram" size={size} />
}

export function BehanceLink({ href, size = 32 }: {
    href: string,
    size?: number,
}) {
    return <IconLink href={href} src="/icons/behance.png" alt="Behance" size={size} />
}

export function MailLink({ email, size = 32 }: {
    email: string,
    size?: number,
}) {
    return <IconLink href={`mailto:${email}`} src="/icons/mail.png" alt="Mail" size={size} />
}

function IconLink({ href, src, alt, size }: {
    href: string,
    src: string,
    alt: string,
    size: number,
}) {
    return <Link href={href}>
        <Image src={src} width={size} height={size} alt={alt} />
    </Link>
}