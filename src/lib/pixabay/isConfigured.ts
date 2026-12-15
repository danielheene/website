'use server'

/**
 * Whether Pixabay search/import can run, so the admin UI can show the search box or a "not
 * configured" message without the key ever reaching the client.
 */
export const isPixabayConfigured = async (): Promise<boolean> =>
  Boolean(process.env.PIXABAY_API_KEY)
