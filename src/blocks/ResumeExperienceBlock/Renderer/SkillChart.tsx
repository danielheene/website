'use client'

import { memo, useEffect, useMemo, useState } from 'react'

import { cn } from 'tailwind-variants'
import { useIntersectionObserver } from 'usehooks-ts'

import { Button } from '@/components/Button'
import { ButtonGroup, ButtonGroupSeparator } from '@/components/ButtonGroup'
import { Headline } from '@/components/Headline'
import { Icon } from '@/components/Icon'
import { translate } from '@/lib/i18n'
import type { ResumeSkillTagData, SkillType } from '@/types/payload'
import { SKILL_TYPE } from '@/types/select-options'

export type SkillChartTag = Pick<ResumeSkillTagData, 'id' | 'title' | 'slug' | 'interval' | 'type'>

interface SkillChartProps {
  skillTags: SkillChartTag[]
  className?: string
  maxSkillsToShow?: number
}

type SkillGroup = {
  type: SkillType
  skills: SkillChartTag[]
}

// `inverse` frames its button in dark gray, made for light backgrounds; on the blue panel the
// pager reads as one white control
const PAGER_BUTTON_BORDER =
  '[--button-border-color:var(--color-white)] hover:[--button-border-color:var(--color-white)]'

const formatYears = (months: number): string =>
  `${(Math.round((months / 12) * 10) / 10).toFixed(1)} years`

/** One group per skill type that has tags, in `SKILL_TYPE` order, each holding its longest-used tags. */
const groupBySkillType = (skillTags: SkillChartTag[], maxSkillsToShow: number): SkillGroup[] =>
  Object.values(SKILL_TYPE)
    .map((type) => ({
      type,
      skills: skillTags
        .filter((tag) => tag.type === type && (tag.interval ?? 0) > 0)
        .toSorted((a, b) => (b.interval ?? 0) - (a.interval ?? 0))
        .slice(0, maxSkillsToShow),
    }))
    .filter(({ skills }) => skills.length > 0)

interface SkillBarsProps {
  skills: SkillChartTag[]
  rows: number
  revealed: boolean
}

/**
 * Keyed by skill type, so switching groups remounts it and the bars grow in again. The bars
 * reveal one after another: `stage` counts the revealed bars, and each label's fade-in ending
 * reveals the next bar.
 */
const SkillBars = ({ skills, rows, revealed }: SkillBarsProps) => {
  const longest = skills.reduce((max, { interval }) => Math.max(max, interval ?? 0), 0)
  const [stage, setStage] = useState(0)

  // starts the chain a frame after mounting, so the first bar transitions from zero width
  useEffect(() => {
    if (!revealed) return

    const frame = requestAnimationFrame(() => {
      // reduced motion: every bar at once, since no transition ends to advance the chain
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

      setStage((current) => Math.max(current, reduced ? skills.length : 1))
    })

    return () => cancelAnimationFrame(frame)
  }, [revealed, skills.length])

  const advanceFrom = (index: number) =>
    setStage((current) => (current === index + 1 ? current + 1 : current))

  return (
    <ol className="flex w-full flex-col gap-2 border-l-4 border-white py-4">
      {skills.map(({ id, title, interval }, index) => {
        const width = `${Math.round(((interval ?? 0) / longest) * 100)}%`
        const shown = stage > index

        return (
          <li key={id} className="relative block h-10">
            <div
              aria-hidden="true"
              className={cn(
                'absolute inset-y-0 left-0 bg-white',
                'transition-[width] delay-100 duration-150 ease-in-out motion-reduce:transition-none',
              )}
              style={{ width: shown ? width : '0' }}
            />
            <div
              className={cn(
                'absolute inset-0 px-6',
                'flex flex-row items-center justify-between gap-4',
                'bg-clip-text font-mono font-medium text-transparent',
                'transition-opacity delay-300 duration-150 ease-in-out motion-reduce:transition-none',
                shown ? 'opacity-100' : 'opacity-0',
              )}
              style={{
                // the text sits over the bar: primary where the bar is, white past its end
                backgroundImage: `linear-gradient(to right, var(--color-primary), var(--color-primary) ${width}, var(--color-white) ${width}, var(--color-white))`,
              }}
              onTransitionEnd={() => advanceFrom(index)}
            >
              <span className="truncate uppercase">{title}</span>
              <span className="whitespace-nowrap">{formatYears(interval ?? 0)}</span>
            </div>
          </li>
        )
      })}
      {/* empty rows keep the chart's height when a group has fewer skills */}
      {Array.from({ length: rows - skills.length }, (_, index) => (
        <li key={`empty-${index}`} aria-hidden="true" className="h-10" />
      ))}
    </ol>
  )
}

/**
 * The longest-used skill tags of one skill type as horizontal bars, with prev/next buttons
 * cycling through the types. Bars grow in once the chart scrolls into view, and again per type.
 */
export const SkillChart = memo(function SkillChart({
  skillTags,
  className,
  maxSkillsToShow = 5,
}: SkillChartProps) {
  const [ref, revealed] = useIntersectionObserver({
    freezeOnceVisible: true,
    threshold: 0.5,
    rootMargin: '0px 0px -25% 0px',
  })

  const groups = useMemo(
    () => groupBySkillType(skillTags, maxSkillsToShow),
    [skillTags, maxSkillsToShow],
  )

  const [groupIndex, setGroupIndex] = useState(0)

  if (groups.length === 0) return null

  // the tags can change under a kept index (draft preview), so clamp instead of trusting it
  const current = groups[Math.min(groupIndex, groups.length - 1)]
  const label = translate('en', `skill.type.${current.type}`)

  const move = (direction: 1 | -1) =>
    setGroupIndex((index) => (index + direction + groups.length) % groups.length)

  return (
    <div
      ref={ref}
      className={cn([
        'flex flex-col gap-4 opacity-0 transition-opacity duration-150',
        revealed && 'opacity-100',
        className,
      ])}
    >
      <div className="flex flex-row items-center justify-between gap-4">
        <Headline className="m-0 uppercase" aria-live="polite">
          {label}
        </Headline>
        {groups.length > 1 && (
          <ButtonGroup>
            <Button
              variant="inverse"
              className={PAGER_BUTTON_BORDER}
              type="button"
              size="icon-xs"
              aria-label="Previous skill type"
              onClick={() => move(-1)}
            >
              <Icon name="arrow-left" />
            </Button>
            <ButtonGroupSeparator className="bg-primary/20" />
            <Button
              variant="inverse"
              className={PAGER_BUTTON_BORDER}
              type="button"
              size="icon-xs"
              aria-label="Next skill type"
              onClick={() => move(1)}
            >
              <Icon name="arrow-right" />
            </Button>
          </ButtonGroup>
        )}
      </div>
      <SkillBars
        key={current.type}
        skills={current.skills}
        rows={maxSkillsToShow}
        revealed={revealed}
      />
    </div>
  )
})
