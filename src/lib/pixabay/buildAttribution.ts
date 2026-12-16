import { AttributionLicense } from '@/fields/Attribution/licenses'
import type { AttributionValue } from '@/lib/attribution'

/** Pixabay asks API users to show where its images and videos are from. */
export const buildPixabayAttribution = ({ user, userId }: { user: string; userId: number }) =>
  ({
    authorName: user,
    authorURL: `https://pixabay.com/users/${encodeURIComponent(user)}-${userId}/`,
    studioName: 'Pixabay',
    studioURL: 'https://pixabay.com/',
    license: AttributionLicense.Pixabay,
  }) satisfies AttributionValue
