import type { JSX } from 'react'

import {
  type LiniqoBounds,
  LiniqoIllustration,
  type LiniqoIllustrationProps,
} from './LiniqoIllustration'

// Liniqo "file-upload-dropzone" (liniqo.com), licensed for use in this project, not for redistribution
const ART = `<g fill="none" stroke-linejoin="round" stroke-linecap="round"><path class="s-mute" d="M500,291.4 L35.8,523.5 M964.2,523.5 L500,755.6 M394.5,291.4 L964.2,576.3 M35.8,470.7 L605.5,755.6" stroke-width="2.1" stroke-dasharray="3 9" data-role="decor"/><path class="f-surface-0 s-graphite" d="M140,477.7 L141.7,473.5 L146.6,469.8 L431.4,327.4 L438.7,325 L447.3,324.1 L455.8,325 L463.1,327.4 L853.4,522.6 L858.3,526.2 L860,530.5 L860,549.9 L858.3,554.2 L853.4,557.8 L568.6,700.2 L561.3,702.6 L552.7,703.5 L544.2,702.6 L536.9,700.2 L146.6,505 L141.7,501.4 L140,497.1 Z" stroke-width="2.1"/><path class="s-grid" d="M851.8,530.5 L850.7,533.2 L847.6,535.5 L562.8,677.9 L558.2,679.5 L552.7,680 L547.3,679.5 L542.7,677.9 L152.4,482.8 L149.3,480.5 L148.2,477.7" stroke-width="2.1"/><path class="s-mute" d="M568.6,649.1 L562.9,651.2 L556.3,652.3 L549.2,652.3 L542.6,651.2 L536.9,649.1 L209.9,485.6 L205.8,482.8 L203.6,479.4 L203.6,475.9 L205.8,472.6 L209.9,469.8 L431.4,359 L437.1,356.9 L443.7,355.8 L450.8,355.8 L457.4,356.9 L463.1,359 L790.1,522.5 L794.2,525.3 L796.4,528.7 L796.4,532.2 L794.2,535.5 L790.1,538.4 Z" stroke-width="2.1" stroke-dasharray="3 9"/><path class="s-grid" d="M426.1,540.9 L489.5,509.3 M426.1,519.8 L426.1,540.9 L468.3,540.9" stroke-width="2.1"/><path class="s-grid" d="M194,498.8 L510.5,657" stroke-width="2.1"/><path class="s-mute" d="M489.5,498.8 L489.5,376.1" stroke-width="2.1" stroke-dasharray="3 9"/><path class="f-surface-0 s-accent" d="M369,356.7 L370.2,353.9 L373.4,351.4 L478.9,298.7 L483.8,297 L489.5,296.5 L495.2,297 L500,298.7 L605.5,351.4 L608.8,353.9 L609.9,356.7 L609.9,376.1 L608.8,378.9 L605.5,381.3 L500,434.1 L495.2,435.7 L489.5,436.3 L483.8,435.7 L478.9,434.1 L373.4,381.3 L370.2,378.9 L369,376.1 Z" stroke-width="2.1"/><path class="s-grid" d="M602.4,356.7 L601.9,358.1 L600.2,359.3 L494.7,412.1 L492.3,412.9 L489.5,413.2 L486.6,412.9 L484.2,412.1 L378.7,359.3 L377.1,358.1 L376.5,356.7" stroke-width="2.1"/><path class="s-mute" d="M457.8,330.3 L542.2,372.5" stroke-width="2.1"/><path class="s-mute" d="M431.4,343.4 L494.7,375.1" stroke-width="2.1"/></g>`

// figure and dotted floor grid, plus room for the stroke; the grid is cut at the 1000×1000 canvas
const BOUNDS: LiniqoBounds = [33.8, 289.4, 932.4, 468.2]

export const FileUploadDropzone = ({
  label = 'File upload dropzone',
  ...props
}: LiniqoIllustrationProps): JSX.Element => (
  <LiniqoIllustration art={ART} bounds={BOUNDS} label={label} {...props} />
)
