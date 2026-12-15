import type { ArticleSidebarSection } from '@/components/ArticleSidebar'
import { LinkList } from '@/components/ArticleSidebar/LinkList'
import { fetchNavMenusBySlugPattern } from '@/lib/fetchers/fetchNavMenusBySlugPattern'
import { isDraftMode } from '@/lib/isDraftMode'
import { isNonNullObject } from '@/lib/isNonNullObject'
import type { SidebarLinksBlock, SidebarNavMenuBlock } from '@/types/payload'

export type SidebarBlock = SidebarLinksBlock | SidebarNavMenuBlock

/**
 * Loads a menu block's menu on its own, cached under the `nav-menus` tag, so editing the menu
 * updates every document showing it; the document only stores which menu to show.
 */
const navMenuSection = async (
  block: SidebarNavMenuBlock,
  currentHref: string | undefined,
): Promise<ArticleSidebarSection | null> => {
  if (!isNonNullObject(block.menu) || !block.menu.slug) return null

  const [menu] =
    (await fetchNavMenusBySlugPattern({
      slugPattern: block.menu.slug,
      draft: await isDraftMode(),
    })) ?? []

  // an unpublished menu, or one without entries, leaves no empty heading behind
  if (!menu?.entries?.length) return null

  return {
    title: block.title || menu.title,
    children: (
      <nav aria-label={block.title || menu.title}>
        <LinkList
          links={menu.entries.map(({ id, ...link }) => ({ id, link }))}
          currentHref={currentHref}
        />
      </nav>
    ),
  }
}

/** The sidebar sections of a document's `sidebar` blocks, in their order; empty ones are left out. */
export const resolveSidebarSections = async (
  blocks: SidebarBlock[] | null | undefined,
  currentHref?: string,
): Promise<ArticleSidebarSection[]> => {
  const sections = await Promise.all(
    (blocks ?? []).map(async (block) => {
      if (block.blockType === 'SidebarNavMenuBlock') return navMenuSection(block, currentHref)

      if (!block.links?.length) return null

      return {
        title: block.title,
        children: <LinkList links={block.links} currentHref={currentHref} />,
      }
    }),
  )

  return sections.filter((section): section is ArticleSidebarSection => !!section)
}
