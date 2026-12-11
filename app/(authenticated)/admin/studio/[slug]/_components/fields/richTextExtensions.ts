import Bold from '@tiptap/extension-bold'
import Document from '@tiptap/extension-document'
import Heading from '@tiptap/extension-heading'
import Italic from '@tiptap/extension-italic'
import Link from '@tiptap/extension-link'
import { BulletList, ListItem } from '@tiptap/extension-list'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { UndoRedo } from '@tiptap/extensions'
import { safeHref } from '@/lib/studio/links'

/*
 * What the rich-text editor allows: exactly Studio's rich-text format, so
 * nothing typed or pasted can hold more than Studio stores. Paragraphs,
 * subheadings (level 3 only), bulleted lists that don't nest, bold, italic
 * and safe links. Pasted content outside this is dropped by the editor.
 */
export const RICH_TEXT_EXTENSIONS = [
  Document,
  Paragraph,
  Text,
  Heading.configure({ levels: [3] }),
  BulletList,
  // one paragraph per bullet, and no Tab to indent: Studio's lists don't nest
  ListItem.extend({
    content: 'paragraph',
    addKeyboardShortcuts() {
      return {
        Enter: () => this.editor.commands.splitListItem(this.name),
        'Shift-Tab': () => this.editor.commands.liftListItem(this.name)
      }
    }
  }),
  Bold,
  Italic,
  Link.configure({
    openOnClick: false,
    autolink: false,
    linkOnPaste: false,
    isAllowedUri: (url) => safeHref(url),
    HTMLAttributes: { rel: null, target: null }
  }),
  UndoRedo
]
