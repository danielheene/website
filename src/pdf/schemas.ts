import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'

import z from 'zod'

import { isNonNullObject } from '@/lib/isNonNullObject'
import { DocumentSectionType } from '@/pdf/types'

/**
 * Loose structural passthrough for a Lexical `SerializedEditorState` — the
 * `inline` `RichTextField` editor variant, in practice, but this schema only
 * needs to confirm "yes, this looks like a Lexical document" so
 * `SkillEntry`'s `lexicalToJSX(content)` has something real to render.
 */
const serializedEditorStateSchema = z.custom<SerializedEditorState>(
  (value) => isNonNullObject(value) && 'root' in value,
)

export const documentHeaderSchema = z.strictObject({
  portraitUrl: z.url(),
  address: z.object({
    street: z.string(),
    city: z.string(),
  }),
  telephone: z.object({
    label: z.string().min(1),
    href: z.templateLiteral(['tel:', z.e164()]),
  }),
  email: z.object({
    label: z.email(),
    href: z.templateLiteral(['mailto:', z.email()]),
  }),
  website: z.object({
    label: z.hostname().regex(z.regexes.domain),
    href: z.url({
      protocol: /^https?$/,
      hostname: z.regexes.domain,
    }),
  }),
  github: z.object({
    label: z.string(),
    href: z.url({
      protocol: /^https?$/,
      hostname: /^github\.com$/,
    }),
  }),
})

export const introductionSectionSchema = z.strictObject({
  type: z.literal(DocumentSectionType.Introduction),
  data: z.object({
    headline: z.string(),
    content: serializedEditorStateSchema,
  }),
})

export const languageSectionSchema = z.strictObject({
  type: z.literal(DocumentSectionType.Language),
  data: z.strictObject({
    headline: z.string(),
    entries: z.array(serializedEditorStateSchema),
  }),
})

export const skillSectionSchema = z.strictObject({
  type: z.literal(DocumentSectionType.Skill),
  data: z.object({
    headline: z.string(),
    entries: z.array(
      z.object({
        content: serializedEditorStateSchema,
      }),
    ),
  }),
})

export const workExperienceSectionSchema = z.strictObject({
  type: z.literal(DocumentSectionType.WorkExperience),
  data: z.object({
    headline: z.string(),
    entries: z.array(
      z.object({
        title: z.string(),
        interval: z.string(),
        tasks: z.array(
          z.object({
            task: serializedEditorStateSchema,
          }),
        ),
      }),
    ),
  }),
})

export const documentSectionSchema = z.union([
  introductionSectionSchema,
  workExperienceSectionSchema,
  skillSectionSchema,
  languageSectionSchema,
])

export const documentSchema = z.strictObject({
  isDraftMode: z.boolean(),
  locale: z.literal(['en', 'de']).default('en'),
  documentUrl: z.url(),
  document: z.strictObject({
    author: z.string(),
    title: z.string(),
    creationDate: z.date(),
    language: z.literal(['en_EN', 'de_DE']),
  }),
  header: documentHeaderSchema,
  sections: z.array(documentSectionSchema),
})
