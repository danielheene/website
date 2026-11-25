import * as migration_00000001_initialize_basic_site from './00000001_initialize_basic_site'
import * as migration_00000002_rename_page_content_to_rich_text from './00000002_rename_page_content_to_rich_text'

export const migrations = [
  {
    up: migration_00000001_initialize_basic_site.up,
    down: migration_00000001_initialize_basic_site.down,
    name: '00000001_initialize_basic_site',
  },
  {
    up: migration_00000002_rename_page_content_to_rich_text.up,
    down: migration_00000002_rename_page_content_to_rich_text.down,
    name: '00000002_rename_page_content_to_rich_text',
  },
]
