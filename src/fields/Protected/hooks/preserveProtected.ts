import type { FieldHook, TypeWithID } from 'payload'

/**
 * Makes `protected` one-way: a document can be created protected or become protected, but a
 * protected document stays protected. The field `access` rules only filter the REST/GraphQL
 * surface and the Local API bypasses them, so the guarantee has to live in this hook.
 *
 * Clearing the flag takes a direct database write. Pages and menus disable duplication, so a
 * create never copies the flag from a protected document.
 */
export const preserveProtected: FieldHook<TypeWithID, boolean> = ({
  operation,
  previousValue,
  value,
}) => {
  if (operation === 'update' && previousValue === true) return true

  return value === true
}
