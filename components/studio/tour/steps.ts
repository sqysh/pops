import type { TourStep } from './SqyshTour'

/* What Sqysh says on each Studio screen, and what he points at while he says it. */

const q = (selector: string) => () => document.querySelector(selector)
const withText = (selector: string, text: string) => () =>
  [...document.querySelectorAll(selector)].find((el) => el.textContent?.trim() === text) ?? null

export const PAGES_TOUR: TourStep[] = [
  {
    say: 'Hi, I’m Sqysh! Studio is the new way to edit the website’s pages. Let me show you around. It only takes a minute.'
  },
  {
    target: () => withText('h1', 'STUDIO · PAGES')()?.closest('.flex-col') ?? null,
    say: 'Every page of the website is listed here. Click a page’s name to open it in the editor.'
  },
  {
    target: q('div.group.grid'),
    say: 'Rest your mouse on a page for its shortcuts: Edit, Preview (how it will look, with your latest changes), and View (the live page).'
  },
  {
    target: q('[role="group"][aria-label="Filter"]'),
    say: 'A page is either Published, which visitors see, or a Draft that only you can see. Narrow the list here, or search for a page by name.'
  },
  {
    target: withText('button', '+ Add New Page'),
    say: 'Need a new page, like a special event? Start one here: blank, or as a copy of a page you like. It stays a draft until you publish it.'
  },
  {
    target: q('nav[aria-label="Dashboard sections"] a[href="/admin/studio/menus"]'),
    say: 'The links in the header and footer of every page live in Menus, and the rest of the site’s wording, like the forms’ labels, in Site text just below it. I’ll show you around both.'
  },
  {
    say: 'That’s this screen! Open any page and I’ll walk you through the editor. Click me in the corner any time to see this again.',
    move: 'boop'
  }
]

export const EDITOR_TOUR: TourStep[] = [
  {
    target: q('main iframe'),
    say: 'This is the page, exactly as visitors will see it. Click any part of it to change it.'
  },
  {
    target: q('div.flex.min-h-0.flex-1 > aside'),
    say: 'This panel follows what you’re doing. With nothing selected, it’s the list of blocks: drag one onto the page, or click it to add it. Select a block and its settings appear here: Content for its words and pictures, Layout for how it looks.'
  },
  {
    target: q('button[aria-label="Add a block"]'),
    say: 'Click + any time to get back to the list of blocks.'
  },
  {
    target: q('button[aria-label="Navigator"]'),
    say: 'The Navigator lists the page’s blocks in order. Drag them to rearrange the page, or hide one for a while without deleting it.'
  },
  {
    target: q('button[aria-label="Undo (⌘Z)"]'),
    say: 'Changed your mind? Undo and Redo are right here.'
  },
  {
    target: q('header > div.mx-auto'),
    say: 'Everything saves as you go, so there’s no Save button. Here you can see that it’s saved, and whether the page is a Draft or Published.'
  },
  {
    target: q('[role="radiogroup"][aria-label="Preview width"]'),
    say: 'See how the page looks on a computer, a tablet and a phone.'
  },
  {
    target: q('header a[href^="/api/studio/preview"]'),
    say: 'Preview opens the page in a new tab at its real address, with all your changes. Only you can see it.'
  },
  {
    target: q('header > :last-child'),
    say: 'When it looks right, Publish puts it live for everyone. After that the button says Update whenever you’ve changed something. The arrow beside it opens the live page.'
  },
  {
    target: q('button[aria-label="History"]'),
    say: 'Every time you publish, a copy is kept in History. Open one to look at it, and bring it back if you ever need to.'
  },
  {
    say: 'That’s the editor! Click me in the corner whenever you’d like this tour again. Have fun!',
    move: 'boop'
  }
]

export const MENUS_TOUR: TourStep[] = [
  {
    target: q('[role="tablist"][aria-label="Menu"]'),
    say: 'Here are the website’s two menus: the header across the top of every page, and the footer’s columns of links.'
  },
  {
    target: q('aside[aria-label="Add links"]'),
    say: 'Add one of the site’s pages, or any web address, to the menu from here.'
  },
  {
    target: q('section[aria-label="Header menu"], section[aria-label="Footer links"]'),
    say: 'Drag links to put them in order, or under another link to make a dropdown. Click a link to rename it or change where it goes.'
  },
  {
    target: withText('button', 'Save menu'),
    say: 'Nothing changes on the website until you press Save menu. Earlier versions are kept, so you can always go back.'
  },
  {
    say: 'That’s Menus! Click me in the corner any time to see this again.',
    move: 'boop'
  }
]

export const SITE_TEXT_TOUR: TourStep[] = [
  {
    say: 'Site text holds the wording that isn’t part of a page: the forms’ labels and messages, the Concerts “coming soon” screen, and the header, footer, sign-in and error screens.'
  },
  {
    target: () => withText('h2', 'Wording')()?.parentElement?.parentElement ?? null,
    say: 'Pick one here to see its wording.'
  },
  {
    target: withText('button', 'Save changes'),
    say: 'Change the words, then press Save changes. They show on the website straight away.'
  },
  {
    say: 'That’s Site text! Click me in the corner any time to see this again.',
    move: 'boop'
  }
]
