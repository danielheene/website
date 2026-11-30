import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'

import { matchesPreviewSecret } from '@/lib/matchesPreviewSecret'

/** Rejects anything but a same-site relative path, so `redirect()` can't be turned into an open redirect. */
const isRelativePath = (path: string): boolean => path.startsWith('/') && !path.startsWith('//')

export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url)

  const path = searchParams.get('path')
  const action = searchParams.get('action')

  if (!path || !isRelativePath(path)) {
    return new Response('Missing or invalid path parameter', { status: 400 })
  }

  if (action === 'disable') {
    const draft = await draftMode()
    draft.disable()

    redirect(path)
  }

  const secret = searchParams.get('secret')

  if (!secret || !matchesPreviewSecret(secret)) {
    return new Response('Invalid token', { status: 401 })
  }

  const draft = await draftMode()
  draft.enable()

  redirect(path)
}
