import type { Access } from 'payload'

/**
 * Signed-in users may act on every document except protected ones. Payload also checks the
 * `delete` access when a document is moved to the trash, so this covers both.
 */
export const authenticatedUnprotected: Access = ({ req: { user } }) => {
  if (!user) return false

  return {
    protected: {
      not_equals: true,
    },
  }
}
