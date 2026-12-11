import type { TaskHandler } from 'payload'

import { renderTemplateCore } from '@/lib/renderTemplate.core'
import { TaskSlug } from '@/types/jobs-queue'

const run: TaskHandler<TaskSlug['GenerateResumeDocumentTitle']> = async ({
  input,
  req: { payload },
}) => {
  const { documentTitleTemplate, customId } = input

  payload.logger.info('Generating document title')

  const { result, error } = await renderTemplateCore({
    template: documentTitleTemplate,
    data: {
      customId,
    },
    locale: 'en',
  })

  if (result === null) {
    throw new Error(error)
  }

  payload.logger.info(`Successfully generated document title: ${result}`)

  return {
    output: {
      documentTitle: result,
    },
  }
}

export const handler = run
