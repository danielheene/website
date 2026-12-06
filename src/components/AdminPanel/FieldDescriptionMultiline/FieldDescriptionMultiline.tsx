import { FieldDescriptionServerComponent, FieldDescriptionServerProps } from 'payload'

import dedent from 'dedent'
import { get, isString } from 'lodash-es'
import { cn } from 'tailwind-variants'

export const FieldDescriptionMultiline: FieldDescriptionServerComponent = async ({
  field,
  className,
}: FieldDescriptionServerProps) => {
  const description = get(field, 'admin.description')

  return isString(description) ? (
    <div className={cn('field-description block whitespace-pre-line', className)}>
      {dedent.withOptions({
        alignValues: true,
        escapeSpecialCharacters: true,
      })(description)}
    </div>
  ) : null
}
