import { UIFieldServerComponent, UIFieldServerProps } from 'payload'

import { get, isString } from 'lodash-es'

import { FieldComponentClient } from './FieldComponent.client'

interface FieldComponentProps extends UIFieldServerProps {
  fieldToUse?: string
  name?: string
}

export const FieldComponent: UIFieldServerComponent = async ({
  clientField,
  data,
  fieldToUse,
}: FieldComponentProps) => {
  const value: unknown = fieldToUse ? get(data, fieldToUse) : undefined
  const adjustedValue = isString(value) ? value : ''

  return (
    <FieldComponentClient
      field={clientField}
      initialValue={adjustedValue}
      path={fieldToUse ?? ''}
    />
  )
}

export default FieldComponent
