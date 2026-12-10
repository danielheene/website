import PreviewButtonClient from './PreviewButton.client'

const PreviewButton = async () => {
  const getPreviewPathBase = async () => {
    'use server'

    return `/api/preview-resume?secret=${encodeURIComponent(process.env.PREVIEW_SECRET ?? '')}`
  }

  return <PreviewButtonClient getPreviewPathBase={getPreviewPathBase} />
}

export default PreviewButton
