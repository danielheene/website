import { fetchSiteSettings } from '@/lib/fetchers'
import { renderTemplateCore } from '@/lib/renderTemplate.core'

/**
 * Renders a meta title through the Site Settings title template. Kept out of
 * the `'use server'` module so field hooks and job handlers, which run without
 * a request session, can call it directly.
 */
export const generateMetaTitleCore = async (title: string) => {
  // uncached on purpose: this runs in Payload field hooks (document save),
  // which may execute outside a Next request context (scripts, jobs queue)
  // where 'use cache' functions like fetchSiteSettingsCached throw
  const {
    general: { titleTemplate },
  } = await fetchSiteSettings()

  if (!titleTemplate) return title

  const { result, error } = await renderTemplateCore({ template: titleTemplate, data: { title } })

  if (error) {
    console.error(error)
  }

  // an unrenderable template falls back to the bare title rather than none
  return result ?? title
}
