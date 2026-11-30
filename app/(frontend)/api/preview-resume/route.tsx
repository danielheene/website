import { renderToBuffer } from '@react-pdf/renderer'
import type { NextRequest } from 'next/server'

import * as z from 'zod'

import { generateResumeDocumentRedirectURL } from '@/lib/generateResumeDocumentRedirectURL'
import { generateResumeId } from '@/lib/generateResumeId'
import { matchesPreviewSecret } from '@/lib/matchesPreviewSecret'
import { ResumeDocument } from '@/pdf'
import { buildResumeDocumentData } from '@/pdf/lib/buildResumeDocumentData'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const secret = searchParams.get('secret')

  if (!secret || !matchesPreviewSecret(secret)) {
    return new Response('Invalid token', { status: 401 })
  }

  const resumeSlug = await generateResumeId()

  const result = await buildResumeDocumentData({
    isDraftMode: true,
    documentUrl: generateResumeDocumentRedirectURL(resumeSlug),
    creationDate: new Date(),
    locale: 'en',
  })

  if (!result.success) {
    const prettyErrors = z.prettifyError(result.error)

    return new Response(prettyErrors, {
      status: 404,
      headers: {
        'Content-Type': 'text/plain',
      },
    })
  }

  const fileBuffer = await renderToBuffer(<ResumeDocument {...result.data} />)

  const blob = new Blob([Buffer.from(fileBuffer)], {
    type: 'application/pdf',
  })

  return new Response(blob, {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
    },
  })
}
