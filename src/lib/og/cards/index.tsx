import { OgCard, type OgCardProps, type OgTopic } from './OgCard'

export { OG_ASIDE_WIDTH, OgCard, type OgCardProps, type OgTopic } from './OgCard'

export { OG_FONTS } from './theme'

type CardBase = Omit<OgCardProps, 'aside' | 'eyebrow' | 'topics'>

/** A page: its title, description and hero. The home page shows the owner's name instead. */
export const PageCard = (props: CardBase) => <OgCard {...props} />

/** The blog listing, a page of its own: "Blog" over the site description. */
export const BlogCard = (props: Omit<CardBase, 'title'>) => <OgCard {...props} title="Blog" />

/** A blog post: its topics as badges above the title, the primary one filled. */
export const PostCard = ({ topics, ...props }: CardBase & { topics: OgTopic[] }) => (
  <OgCard {...props} topics={topics} />
)

/** A blog topic: "Blog" above the topic's title. */
export const TopicCard = (props: CardBase) => <OgCard {...props} eyebrow="Blog" />

/** The résumé page: its hero behind, the owner's portrait on the right. */
export const ResumeCard = ({ portrait, ...props }: CardBase & { portrait?: string }) => (
  <OgCard
    {...props}
    aside={
      portrait && (
        // oxlint-disable-next-line nextjs/no-img-element -- Takumi renders plain elements, not next/image
        <img
          alt=""
          src={portrait}
          tw="h-[420px] w-[360px] border-4 border-white object-cover"
          style={{ boxShadow: '0 24px 48px rgba(0, 0, 0, 0.35)' }}
        />
      )
    }
  />
)

/** A résumé document: its first page on the right, tilted like a sheet on a desk. */
export const ResumeDocumentCard = ({ page, ...props }: CardBase & { page?: string }) => (
  <OgCard
    {...props}
    eyebrow="Resume"
    aside={
      page && (
        // oxlint-disable-next-line nextjs/no-img-element -- Takumi renders plain elements, not next/image
        <img
          alt=""
          src={page}
          tw="w-[340px] bg-white object-contain"
          style={{
            aspectRatio: '210 / 297',
            transform: 'rotate(4deg) translateY(40px)',
            boxShadow: '0 32px 64px rgba(0, 0, 0, 0.4)',
          }}
        />
      )
    }
  />
)

/** The checksum validator: a screenshot of it on the right. */
export const ResumeValidateCard = ({ screenshot, ...props }: CardBase & { screenshot: string }) => (
  <OgCard
    {...props}
    eyebrow="Resume"
    aside={
      // oxlint-disable-next-line nextjs/no-img-element -- Takumi renders plain elements, not next/image
      <img
        alt=""
        src={screenshot}
        tw="w-[420px] rounded-xl border-2 border-white object-cover"
        style={{
          aspectRatio: '4 / 5',
          objectPosition: 'top',
          boxShadow: '0 32px 64px rgba(0, 0, 0, 0.4)',
        }}
      />
    }
  />
)
