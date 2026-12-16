import * as migration_00000001_pages from './00000001_pages'
import * as migration_00000002_nav_menus from './00000002_nav_menus'
import * as migration_00000003_settings_globals from './00000003_settings_globals'
import * as migration_00000004_resume_skill_tags from './00000004_resume_skill_tags'
import * as migration_00000005_resume_skills from './00000005_resume_skills'
import * as migration_00000006_resume_jobs from './00000006_resume_jobs'
import * as migration_00000007_resume_projects from './00000007_resume_projects'
import * as migration_00000008_resume_customers from './00000008_resume_customers'
import * as migration_00000009_blog_topics from './00000009_blog_topics'
import * as migration_00000010_bilingual_about_me_caption from './00000010_bilingual_about_me_caption'
import * as migration_00000011_flatten_site_settings from './00000011_flatten_site_settings'
import * as migration_00000012_sidebar_blocks from './00000012_sidebar_blocks'

export const migrations = [
  { ...migration_00000001_pages, name: '00000001_pages' },
  { ...migration_00000002_nav_menus, name: '00000002_nav_menus' },
  { ...migration_00000003_settings_globals, name: '00000003_settings_globals' },
  { ...migration_00000004_resume_skill_tags, name: '00000004_resume_skill_tags' },
  { ...migration_00000005_resume_skills, name: '00000005_resume_skills' },
  { ...migration_00000006_resume_jobs, name: '00000006_resume_jobs' },
  { ...migration_00000007_resume_projects, name: '00000007_resume_projects' },
  { ...migration_00000008_resume_customers, name: '00000008_resume_customers' },
  { ...migration_00000009_blog_topics, name: '00000009_blog_topics' },
  {
    ...migration_00000010_bilingual_about_me_caption,
    name: '00000010_bilingual_about_me_caption',
  },
  { ...migration_00000011_flatten_site_settings, name: '00000011_flatten_site_settings' },
  { ...migration_00000012_sidebar_blocks, name: '00000012_sidebar_blocks' },
]
