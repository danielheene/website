'use client'

import { useState } from 'react'

import { Button } from '@/components/Button'
import { Icon } from '@/components/Icon'
import { UmamiEvent } from '@/lib/umami/events'
import { track } from '@/lib/umami/track'

export function CopyButton({ code, language }: { code: string; language?: string }) {
  const [text, setText] = useState('Copy')

  function updateCopyStatus() {
    if (text === 'Copy') {
      setText(() => 'Copied!')
      setTimeout(() => {
        setText(() => 'Copy')
      }, 1000)
    }
  }

  return (
    <div className="flex justify-end align-middle">
      <Button
        variant="secondary"
        size="sm"
        type="button"
        className="flex gap-1"
        // icon-only: the label names the action, and says when the code was copied
        aria-label={text === 'Copy' ? 'Copy code' : 'Code copied'}
        onClick={async () => {
          await navigator.clipboard.writeText(code)
          updateCopyStatus()
          track(UmamiEvent.CodeCopy, { language: language ?? 'plain' })
        }}
      >
        <Icon name={text === 'Copy' ? 'copy' : 'success'} aria-hidden="true" />
      </Button>
    </div>
  )
}
