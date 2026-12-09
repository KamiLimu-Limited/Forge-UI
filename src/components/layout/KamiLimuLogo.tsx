import Image from 'next/image'

interface KamiLimuLogoProps {
  // Sets the width; the height follows the logo's proportions
  className?: string
  // "light" always uses the white logo, for dark surfaces such as the graduation sequence
  tone?: 'auto' | 'light'
  priority?: boolean
}

// The full logo: the KL mark beside "KamiLimu" over "Limited". The black lettering would vanish
// on dark surfaces, so dark mode swaps in the white file. SVGs skip the image optimizer
// (unoptimized) so next.config never needs dangerouslyAllowSVG.
export function KamiLimuLogo({
  className = 'w-44 md:w-48',
  tone = 'auto',
  priority = false,
}: KamiLimuLogoProps) {
  const white = (
    <Image
      src="/logos/kamilimu-logo-white.svg"
      alt="KamiLimu"
      width={241}
      height={57}
      unoptimized
      priority={priority}
      className={tone === 'light' ? 'h-auto w-full' : 'hidden h-auto w-full dark:block'}
    />
  )
  if (tone === 'light') return <div className={className}>{white}</div>
  return (
    <div className={className}>
      <Image
        src="/logos/kamilimu-logo.svg"
        alt="KamiLimu"
        width={501}
        height={117}
        unoptimized
        priority={priority}
        className="h-auto w-full dark:hidden"
      />
      {white}
    </div>
  )
}
