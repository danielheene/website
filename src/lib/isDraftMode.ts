import { draftMode } from 'next/headers'

/**
 * Whether the current request runs in draft mode. Readable inside `'use cache'`, where Next skips
 * storing results in draft mode; outside a request (scripts, the jobs worker) it is `false`.
 */
export const isDraftMode = async (): Promise<boolean> => {
  try {
    const { isEnabled } = await draftMode()

    return isEnabled
  } catch {
    return false
  }
}
