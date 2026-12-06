'use client'

import { type JSX, type ReactNode, useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { usePathname } from 'next/navigation'

import { cn } from 'tailwind-variants'

import { Button } from '@/components/Button'

export interface MobileNavProps {
  /** The navigation links, rendered on the server. */
  children: ReactNode
  className?: string
}

/**
 * Burger button with a full-screen navigation dialog. The dialog is portalled to `<body>`: inside
 * the header it would inherit the hero's white `--color-foreground` override.
 */
export const MobileNav = ({ children, className }: MobileNavProps): JSX.Element => {
  const pathname = usePathname()
  // the path the menu was opened on: following a link changes the path, which closes it
  const [openedOn, setOpenedOn] = useState<string | null>(null)
  const isOpen = openedOn === pathname

  const dialogId = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const openButtonRef = useRef<HTMLButtonElement>(null)

  const close = () => setOpenedOn(null)

  useEffect(() => {
    const dialog = dialogRef.current

    if (!isOpen || !dialog) return

    const root = document.documentElement
    const previousOverflow = root.style.overflow
    const openButton = openButtonRef.current

    // modal: traps focus, makes the page inert and closes on Escape (`onCancel`)
    dialog.showModal()
    root.style.overflow = 'hidden'

    // the trigger is hidden past the breakpoint, so a dialog left open there couldn't be reopened
    const desktop = window.matchMedia('(min-width: 48rem)')
    const onBreakpoint = () => desktop.matches && setOpenedOn(null)

    desktop.addEventListener('change', onBreakpoint)

    return () => {
      desktop.removeEventListener('change', onBreakpoint)
      root.style.overflow = previousOverflow
      openButton?.focus()
    }
  }, [isOpen])

  return (
    <>
      <Button
        ref={openButtonRef}
        variant="ghost"
        size="icon-lg"
        startIcon="menu"
        aria-label="Open menu"
        aria-expanded={isOpen}
        aria-controls={dialogId}
        className={cn(['text-inherit [&>svg]:size-8', className])}
        onClick={() => setOpenedOn(pathname)}
      />

      {/* only ever opened after hydration, so `document` exists */}
      {isOpen &&
        createPortal(
          <dialog
            ref={dialogRef}
            id={dialogId}
            aria-label="Main navigation"
            className="m-0 size-full max-h-none max-w-none overflow-y-auto bg-background text-foreground backdrop:bg-transparent md:hidden"
            onCancel={(event) => {
              event.preventDefault()
              close()
            }}
          >
            <div className="container mt-4 flex h-16 items-center justify-end">
              <Button
                variant="ghost"
                size="icon-lg"
                startIcon="close"
                aria-label="Close menu"
                className="[&>svg]:size-8"
                onClick={close}
              />
            </div>
            <nav aria-label="Main" className="container py-10">
              {children}
            </nav>
          </dialog>,
          document.body,
        )}
    </>
  )
}
