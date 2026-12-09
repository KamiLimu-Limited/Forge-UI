import Link from 'next/link'
import { KamiLimuLogo } from './KamiLimuLogo'

interface BrandProps {
  // Where the logo links to, usually the signed-in home page
  href?: string
}

// The full logo at shell size, linking home. The phone header is narrower than the sidebar.
export function Brand({ href = '/dashboard' }: BrandProps) {
  return (
    <Link href={href} aria-label="KamiLimu home" className="inline-flex min-h-control items-center">
      <KamiLimuLogo className="w-36 md:w-44" />
    </Link>
  )
}
