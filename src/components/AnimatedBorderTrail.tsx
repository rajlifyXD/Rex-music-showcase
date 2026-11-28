import type { CSSProperties, ReactNode } from 'react'
import './animated-border-trail.css'

type TrailSize = 'sm' | 'md' | 'lg'
type Props = {
  children: ReactNode
  className?: string
  contentClassName?: string
  duration?: string
  trailColor?: string
  trailSize?: TrailSize
}
const trailSizeMap: Record<TrailSize, number> = { sm: 5, md: 10, lg: 18 }

/**
 * Adapted from Animata's AnimatedBorderTrail component.
 * Source: https://github.com/codse/animata
 * MIT licensed; attribution is retained in THIRD_PARTY_NOTICES.md.
 */
export default function AnimatedBorderTrail({
  children,
  className = '',
  contentClassName = '',
  duration = '3.6s',
  trailColor = '#E44765',
  trailSize = 'sm',
}: Props) {
  const style = {
    '--animata-trail-duration': duration,
    '--animata-trail-color': trailColor,
    '--animata-trail-size': String(trailSizeMap[trailSize]) + '%',
  } as CSSProperties

  return <span className={'rex-animata-trail ' + className} style={style}>
    <span className={'rex-animata-trail__content ' + contentClassName}>{children}</span>
  </span>
}
