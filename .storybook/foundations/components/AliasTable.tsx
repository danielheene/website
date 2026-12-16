import type { FunctionComponent } from 'react'

import { ResetWrapper } from 'storybook/internal/components'

import { Icon } from '@/components/Icon'

/** One row per house alias: the icon, the alias to use and the Iconify name it stands for. */
export const AliasTable: FunctionComponent<{ aliases: Record<string, string> }> = ({ aliases }) => (
  <ResetWrapper>
    <table className="sb-unstyled my-6 w-full border-collapse text-sm text-foreground">
      <thead>
        <tr className="border-b border-border text-left font-mono text-xs text-muted-foreground uppercase">
          <th scope="col" className="w-16 py-2 pr-4 font-semibold">
            Icon
          </th>
          <th scope="col" className="py-2 pr-4 font-semibold">
            Alias
          </th>
          <th scope="col" className="py-2 font-semibold">
            Iconify name
          </th>
        </tr>
      </thead>
      <tbody>
        {Object.entries(aliases).map(([alias, iconifyName]) => (
          <tr key={alias} className="border-b border-border last:border-0">
            <td className="py-2 pr-4">
              <button
                type="button"
                aria-label={`Copy alias "${alias}" to clipboard`}
                className="flex size-9 items-center justify-center rounded-md border border-border bg-card text-xl"
                onClick={() => void navigator.clipboard.writeText(alias)}
              >
                <Icon name={iconifyName} aria-hidden="true" />
              </button>
            </td>
            <td className="py-2 pr-4 font-mono font-semibold">{alias}</td>
            <td className="py-2 font-mono text-muted-foreground">{iconifyName}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </ResetWrapper>
)
