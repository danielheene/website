/** Open Graph image route; Payload already owns `/api/og` for the admin. */
export const OG_IMAGE_PATH = '/api/og-image'

// Background when neither the document nor Site Settings has one: the email dither, cropped to size.
export const OG_BACKGROUND_FALLBACK_PATH = '/og-background-fallback.webp'

// The validator's card shows this screenshot of it (captured from its Storybook story).
export const OG_RESUME_VALIDATOR_SCREENSHOT_PATH = '/og/resume-validator.webp'

export const OG_SIZE = {
  width: 1200,
  height: 630,
}

// JPEG keeps photo backgrounds around 150 KB; PNG ran to about 1 MB, more than
// some link previews accept.
export const OG_CONTENT_TYPE = 'image/jpeg'
