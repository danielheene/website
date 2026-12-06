'use client'

import React, { useEffect, useState } from 'react'
import { Button, PopupList } from '@payloadcms/ui'

import { BilingualLanguage } from '@/types/bilingualLanguage'

interface PreviewButtonClientProps {
  getPreviewPathBase: () => Promise<string>
}

const PreviewButtonClient = ({ getPreviewPathBase }: PreviewButtonClientProps) => {
  const [previewPathBase, setPreviewPathBase] = useState<string | null>(null)

  useEffect(() => {
    if (previewPathBase === null) {
      void Promise.resolve()
        .then(() => getPreviewPathBase())
        .then(setPreviewPathBase)
    }
  }, [getPreviewPathBase, previewPathBase])

  const handleClick =
    (lang: BilingualLanguage = 'en', close: () => void = () => void 0) =>
    (event: React.MouseEvent<HTMLButtonElement>) => {
      event.preventDefault()
      window.open(`${previewPathBase}&lang=${lang}`, '_blank')
      close()
    }

  if (!previewPathBase) return null

  return (
    <Button
      type="button"
      onClick={handleClick()}
      enableSubMenu
      SubMenuPopupContent={({ close }) => (
        <PopupList.ButtonGroup>
          <PopupList.Button onClick={handleClick('en', close)}>Preview EN</PopupList.Button>
          <PopupList.Button onClick={handleClick('de', close)}>Preview DE</PopupList.Button>
        </PopupList.ButtonGroup>
      )}
    >
      Preview
    </Button>
  )
}

export default PreviewButtonClient
