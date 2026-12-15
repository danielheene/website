import type { CollectionConfig } from 'payload'

import { hoursToSeconds, minutesToMilliseconds } from 'date-fns'

import { AdminGroup, type AdminNavCustom } from '@/types/admin-panel'
import { CollectionSlug } from '@/types/collections'

import { authEmails } from './authEmails'
import { loginAfterCreate } from './hooks/loginAfterCreate'

// The create-first-user view renders every collection field regardless of admin.hidden
// (it calls buildFormState with renderAllFields: true), so hiding fields there requires
// admin.condition instead, keyed off the absence of a logged-in user (create-first-user
// runs with no req.user, unlike a normal authenticated create/edit).
const showUnlessCreatingFirstUser: NonNullable<
  CollectionConfig['fields'][number]['admin']
>['condition'] = (_data, _siblingData, { user }) => Boolean(user)

export const Users: CollectionConfig = {
  slug: CollectionSlug.Users,
  custom: {
    navIcon:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="M5 17.85q1.35-1.325 3.138-2.087T12 15t3.863.763T19 17.85V5H5zm9.475-5.875Q15.5 10.95 15.5 9.5t-1.025-2.475T12 6T9.525 7.025T8.5 9.5t1.025 2.475T12 13t2.475-1.025M3 21V3h18v18zm7.938-10.437Q10.5 10.125 10.5 9.5t.438-1.062T12 8t1.063.438T13.5 9.5t-.437 1.063T12 11t-1.062-.437M6.725 19h10.55q-1.1-.975-2.487-1.487T12 17t-2.812.513T6.725 19"/></svg>',
  } satisfies AdminNavCustom,

  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'updatedAt'],
    group: AdminGroup.Settings,
    pagination: {
      defaultLimit: 25,
      limits: [25, 50, 100],
    },
  },
  fields: [
    {
      type: 'text',
      name: 'name',
      admin: {
        condition: showUnlessCreatingFirstUser,
      },
    },
    {
      type: 'upload',
      name: 'avatar',
      relationTo: [CollectionSlug.MediaImages],
      admin: {
        condition: showUnlessCreatingFirstUser,
      },
    },
    {
      type: 'checkbox',
      name: 'enableOwnTracking',
      label: 'Track my own visits (debug)',
      defaultValue: false,
      saveToJWT: true,
      admin: {
        description:
          "When enabled, your own visits will be tracked in analytics like any other visitor. Off by default so your admin browsing doesn't skew site statistics.",
        condition: showUnlessCreatingFirstUser,
      },
    },
  ],
  hooks: {
    afterChange: [loginAfterCreate],
  },
  auth: {
    tokenExpiration: hoursToSeconds(24 * 14),
    maxLoginAttempts: 5,
    lockTime: minutesToMilliseconds(5),
    ...authEmails,
  },
  timestamps: true,
  versions: false,
}
