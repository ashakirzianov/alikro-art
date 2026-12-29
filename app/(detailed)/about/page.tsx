import { EditLink } from "@/app/(detailed)/EditLink"
import { SocialLinks } from "@/app/(detailed)/about/SocialLinks"
import { hrefForAboutSource } from "@/shared/href"
import { getAbout } from "@/shared/metadataStore"
import Link from "next/link"
import Markdown from "react-markdown"

const linkClassName = "hover:text-secondary hover:bg-accent underline decoration-dotted"

export default async function About() {
    const { text, links } = await getAbout()
    return <div className="flex flex-col items-center text-accent text-2xl mt-4">
        <span>Hi, I&apos;m <Link href={'/'} className={linkClassName}>
            Alikro
        </Link>
        </span>
        <div className="flex flex-col max-w-prose p-4 gap-8">
            <Markdown components={{
                a: ({ href, children }) => <a href={href} className={linkClassName}>{children}</a>,
            }}>
                {text}
            </Markdown>
            <div className="flex flex-col items-end">
                <div className="bg-accent p-4">
                    <div className="flex flex-row gap-4" style={{
                        filter: 'brightness(0) invert(1)',
                    }}>
                        <SocialLinks links={links} size={32} />
                    </div>
                </div>
                <EditLink href={hrefForAboutSource()} />
            </div>
        </div>
    </div>
}
