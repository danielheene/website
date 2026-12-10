import type { DefaultCellComponentProps, Option, SelectFieldClient } from 'payload'

import { isString } from 'lodash-es'

import { SkillTypeBadge } from './SkillTypeBadge'

const labelFor = (options: Option[] | undefined, value: string): string => {
  const option = options?.find((opt) => (isString(opt) ? opt : opt.value) === value)

  if (!option) return value

  return isString(option) ? option : String(option.label)
}

export const Cell = ({ cellData, field }: DefaultCellComponentProps<SelectFieldClient, string>) => {
  if (!cellData) return null

  return <SkillTypeBadge label={labelFor(field.options, cellData)} value={cellData} />
}

export default Cell
