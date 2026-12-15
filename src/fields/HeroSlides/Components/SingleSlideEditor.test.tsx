// @vitest-environment jsdom
import * as React from 'react'
import type { ArrayFieldClientProps } from 'payload'

import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { SingleSlideEditor } from './SingleSlideEditor'

type Row = {
  id: string
}

type FieldStateStub = Record<
  string,
  {
    value?: unknown
  }
>

const fieldProps = {
  field: {
    name: 'slides',
  },
  path: 'hero.slides',
  schemaPath: 'hero.slides',
} as unknown as ArrayFieldClientProps

// Mutable state mutated in place per test — the established pattern for
// this field's tests (see `SlideThumb.test.tsx`/`FilmstripEditor.test.tsx`),
// since `vi.mock`'s hoisted factory closes over the reference once.
let rows: Row[] = []
const formFields: FieldStateStub = {}

const setFormFields = (next: FieldStateStub) => {
  for (const key of Object.keys(formFields)) delete formFields[key]
  Object.assign(formFields, next)
}

const addFieldRowMock = vi.fn()
const replaceFieldRowMock = vi.fn()
const removeFieldRowMock = vi.fn()
const moveFieldRowMock = vi.fn()
const setBackgroundProcessingMock = vi.fn()

vi.mock('@payloadcms/ui', () => ({
  useField: () => ({
    path: 'hero.slides',
    rows,
  }),
  useForm: () => ({
    addFieldRow: addFieldRowMock,
    moveFieldRow: moveFieldRowMock,
    removeFieldRow: removeFieldRowMock,
    replaceFieldRow: replaceFieldRowMock,
    setBackgroundProcessing: setBackgroundProcessingMock,
  }),
  useFormFields: (selector: (args: [FieldStateStub]) => unknown) => selector([formFields]),
  toast: {
    error: vi.fn(),
  },
}))

vi.mock('@/lib/uploadHeroSlideMedia', () => ({
  uploadHeroSlideMedia: vi.fn(),
}))

vi.mock('@/lib/unsplash/importPhoto', () => ({
  importPhoto: vi.fn(),
}))

vi.mock('@/lib/pixabay/import', () => ({
  importPixabayImage: vi.fn(),
  importPixabayVideo: vi.fn(),
}))

// `next/image` rewrites `src` through its optimizer; the stubs expose exactly
// what the preview hands each media component.
vi.mock('@/components/ImageMedia', () => ({
  ImageMedia: ({
    url,
    blurDataURL,
    alt = '',
    'data-testid': testId,
  }: {
    url: string
    blurDataURL?: string
    alt?: string
    'data-testid'?: string
  }) => (
    // oxlint-disable-next-line nextjs/no-img-element -- test stub
    <img alt={alt} data-blur={blurDataURL} data-testid={testId} src={url} />
  ),
}))

vi.mock('@/components/VideoMedia', () => ({
  VideoMedia: ({
    url,
    thumbnailURL,
    blurDataURL,
  }: {
    url: string
    thumbnailURL?: string
    blurDataURL?: string
  }) => <video data-blur={blurDataURL} data-testid="video-media" poster={thumbnailURL} src={url} />,
}))

vi.mock('@/components/Icon', () => ({
  Icon: ({ name }: { name: string }) => <span data-testid={`icon-${name}`} />,
}))

vi.mock('next/dynamic', () => ({
  default: (
    loader: () => Promise<{
      default: React.ComponentType<Record<string, unknown>>
    }>,
  ) => {
    return function DynamicMock(props: Record<string, unknown>) {
      const [Component, setComponent] = React.useState<React.ComponentType<
        Record<string, unknown>
      > | null>(null)

      React.useEffect(() => {
        let cancelled = false
        void loader().then((mod) => {
          if (!cancelled) setComponent(() => mod.default)
        })

        return () => {
          cancelled = true
        }
      }, [])

      return Component ? <Component {...props} /> : null
    }
  },
}))

vi.mock('./AddSlideMenu', () => ({
  AddSlideMenu: ({
    menuId,
    onSelectImage,
    renderTrigger,
  }: {
    menuId: string
    onSelectImage: (doc: { id: string }) => void
    renderTrigger?: React.ReactNode
  }) => (
    <div data-testid={`add-slide-menu-${menuId}`}>
      {renderTrigger}
      <button
        onClick={() =>
          onSelectImage({
            id: 'img-1',
          })
        }
        type="button"
      >
        {`Select Image (${menuId})`}
      </button>
    </div>
  ),
}))

describe('SingleSlideEditor', () => {
  beforeEach(() => {
    rows = []
    setFormFields({})
    addFieldRowMock.mockClear()
    replaceFieldRowMock.mockClear()
    removeFieldRowMock.mockClear()
    moveFieldRowMock.mockClear()
    setBackgroundProcessingMock.mockClear()
  })

  it('shows a select button (not plain empty text) when there is no slide yet', () => {
    render(<SingleSlideEditor {...fieldProps} />)

    expect(screen.getByText('Select Hero BG')).toBeInTheDocument()
    expect(screen.getByTestId('add-slide-menu-hero.slides-add')).toBeInTheDocument()
    expect(screen.queryByText('No hero slide yet')).not.toBeInTheDocument()
    expect(screen.queryByText('Empty')).not.toBeInTheDocument()
  })

  it('never renders prev/next/dots — this variant is always exactly one slide', () => {
    rows = [
      {
        id: 'row-0',
      },
    ]
    setFormFields({
      'hero.slides.0.slideType': {
        value: 'image',
      },
      'hero.slides.0.media': {
        value: {
          relationTo: 'images',
          value: {
            url: 'https://example.com/a.webp',
          },
        },
      },
    })

    render(<SingleSlideEditor {...fieldProps} />)

    expect(screen.queryByLabelText('Previous slide')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Next slide')).not.toBeInTheDocument()
    expect(screen.queryByLabelText(/Go to slide/)).not.toBeInTheDocument()
  })

  it('shows the slide preview, and Remove/Replace, once a slide exists', () => {
    rows = [
      {
        id: 'row-0',
      },
    ]
    setFormFields({
      'hero.slides.0.slideType': {
        value: 'image',
      },
      'hero.slides.0.media': {
        value: {
          relationTo: 'images',
          value: {
            url: 'https://example.com/a.webp',
          },
        },
      },
    })

    const { container } = render(<SingleSlideEditor {...fieldProps} />)

    expect(container.querySelector('img')).toHaveAttribute('src', 'https://example.com/a.webp')

    const removeButton = screen.getByLabelText('Remove slide')
    const replaceButton = screen.getByLabelText('Replace slide')
    expect(removeButton).toBeInTheDocument()
    expect(replaceButton).toBeInTheDocument()

    // Hover-only toolbar — hidden at rest, matching `SlideThumb`'s convention.
    const toolbar = removeButton.closest('.group-hover\\:opacity-100')
    expect(toolbar).toHaveClass('opacity-0')

    // No add menu once the one allowed slide is already filled.
    expect(screen.queryByTestId('add-slide-menu-hero.slides-add')).not.toBeInTheDocument()
  })

  it('inserts the first row (at index 0) via addFieldRow when the add menu selects an image', () => {
    render(<SingleSlideEditor {...fieldProps} />)

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Select Image (hero.slides-add)',
      }),
    )

    expect(addFieldRowMock).toHaveBeenCalledWith(
      expect.objectContaining({
        path: 'hero.slides',
        schemaPath: 'hero.slides',
        rowIndex: 0,
        subFieldState: expect.objectContaining({
          media: expect.objectContaining({
            value: {
              relationTo: 'images',
              value: 'img-1',
            },
          }),
        }),
      }),
    )
  })

  it('replaces row 0 via replaceFieldRow when the replace menu selects an image', () => {
    rows = [
      {
        id: 'row-0',
      },
    ]
    setFormFields({
      'hero.slides.0.slideType': {
        value: 'image',
      },
    })

    render(<SingleSlideEditor {...fieldProps} />)

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Select Image (hero.slides-replace)',
      }),
    )

    expect(replaceFieldRowMock).toHaveBeenCalledWith(
      expect.objectContaining({
        path: 'hero.slides',
        schemaPath: 'hero.slides',
        rowIndex: 0,
        subFieldState: expect.objectContaining({
          media: expect.objectContaining({
            value: {
              relationTo: 'images',
              value: 'img-1',
            },
          }),
        }),
      }),
    )
  })

  it('removes row 0 via removeFieldRow when Remove is clicked', () => {
    rows = [
      {
        id: 'row-0',
      },
    ]
    setFormFields({
      'hero.slides.0.slideType': {
        value: 'image',
      },
    })

    render(<SingleSlideEditor {...fieldProps} />)

    fireEvent.click(screen.getByLabelText('Remove slide'))

    expect(removeFieldRowMock).toHaveBeenCalledWith({
      path: 'hero.slides',
      rowIndex: 0,
    })
  })
})
