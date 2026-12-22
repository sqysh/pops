import type { TourStep } from './SqyshTour'

/* What Sqysh says on each Studio screen, and what he points at while he says it. */

const q = (selector: string) => () => document.querySelector(selector)
const withText = (selector: string, text: string) => () =>
  [...document.querySelectorAll(selector)].find((el) => el.textContent?.trim() === text) ?? null

export const PAGES_TOUR: TourStep[] = [
  {
    say: 'This is Studio, the new way to edit the website’s pages. Let me show you around. It only takes a minute.'
  },
  {
    target: () => withText('h1', 'STUDIO · PAGES')()?.closest('.flex-col') ?? null,
    say: 'Every page of the website is listed here. Click a page’s name to open it in the editor.'
  },
  {
    target: q('nav[aria-label="Studio"]'),
    say: 'Pages is one of three lists. Posts is where news articles are written, and People is the board, the musicians and the staff. I’ll show you around each one the first time you open it.'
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
    say: 'That’s this screen! Open any page and I’ll walk you through the editor. Click me in the corner any time to see this again.',
    move: 'boop'
  }
]

/**
 * What Sqysh tells someone who has already had the tour, once, after a release, greeting them by their first name
 * (none, for an account without one). Give it a new key each time.
 */
export const pagesNews = (firstName: string | null) => ({
  tour: 'news-3.36.0',
  steps: [
    {
      say: `Hi${firstName ? ` ${firstName}` : ''}! A few things moved and a few things are new. Here’s the short version.`,
      move: 'boop'
    },
    {
      say: 'Testimonials live on your pages now. Open any page, add a Testimonials block, and type the quotes right in. They’re no longer in the admin.'
    },
    {
      target: withText('button', '+ Add New Page'),
      say: 'Events don’t have an admin page anymore either. For a new event, start a page here, blank or as a copy of Bubbles Bash.'
    },
    {
      say: 'And each event page can look like its own party: open one and click the palette at the top to pick its color, then try the Event hero’s new backgrounds, like Ceiling lights, Spotlights and Stage curtain.'
    },
    {
      say: 'Venues moved too: open the Venues page here and click the venue list to change a venue’s photo, parking, address or details. The page shows one venue at a time now, with seat maps that match CueBox seat for seat.'
    },
    {
      target: q('nav[aria-label="Studio"]'),
      say: 'News and the team moved in too: Posts and People, right up here beside Pages. Write articles in Posts; add, edit and reorder the board, musicians and staff in People. The News block has two new layouts, List and Magazine.'
    },
    {
      say: 'The camp application’s questions are yours now: on the Camp Application page, select the form and find Questions after the instrument. Add, remove, reorder or reword them, and every application keeps the questions as they were asked.'
    },
    {
      say: 'Sponsors, the photo gallery and the ticket packages live on their pages now too: the Home page’s Sponsor logos block, where each sponsor keeps its level and gift for your records, the Media page’s Photo grid, and the Sundays@Neel page’s Ticket packages. That’s everything! It’s all in the Changelog too.',
      move: 'boop'
    }
  ] satisfies TourStep[]
})

/** Sqysh's introduction to recurring giving on the dashboard, once, greeting the signed-in person by first name. */
export const givingTour = (firstName: string | null): TourStep[] => [
  {
    target: q('#monthly-giving'),
    say: `Hi${firstName ? ` ${firstName}` : ''}! Something new to try: monthly giving. Patrons could give every month, quarter or year, right on the website.`,
    move: 'boop'
  },
  {
    target: q('#monthly-giving input[type="range"]'),
    say: 'Slide these to see what it could add up to. Even 1% of the mailing list giving $15 a month comes to almost $30,000 a year.'
  },
  {
    say: 'To see it on the website, open the Donate page in Studio, add the Giving circles block (it says New), and press Preview. It’s practice mode: test cards only, no real money, and visitors can’t see it yet.',
    move: 'present'
  }
]

export const POSTS_TOUR: TourStep[] = [
  {
    say: 'This is Posts, where the website’s news is written. Let me show you around. It only takes a moment.'
  },
  {
    target: q('[role="group"][aria-label="Filter"]'),
    say: 'Every article is listed here, newest first. A post is Published, which visitors see, or a Draft that only you can see. Narrow the list here, or search by title.'
  },
  {
    target: withText('button', '+ Add New Post'),
    say: 'Start a new article here. Write it with subheadings, lists, bold and links, add a photo and a date, then Save draft or Publish.'
  },
  {
    say: 'Click any title to edit it; changes go live when you press Update. That’s Posts! Click me in the corner any time to see this again.',
    move: 'boop'
  }
]

export const PEOPLE_TOUR: TourStep[] = [
  {
    say: 'This is People: everyone on the Musicians, Board Members and Staff pages. Let me show you around.'
  },
  {
    target: q('[role="group"][aria-label="Filter"]'),
    say: 'Pick a group here. They’re listed in the order the website shows them.'
  },
  {
    target: q('ol'),
    say: 'To change the order, drag someone by their dots, or use their arrows. The new order is saved straight away.'
  },
  {
    target: withText('button', '+ Add Person'),
    say: 'Add someone to the group you’re looking at. Click any name to change their photo, position or bio, or untick Show to take them off the website for a while.'
  },
  {
    say: 'That’s People! Click me in the corner any time to see this again.',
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
    say: 'This panel follows what you’re doing. With nothing selected, it’s the list of blocks: drag one onto the page, or click it to add it. Select a block and its settings appear here: Content for its words and pictures, Layout for how it’s arranged, and Effects for touches like a moving background.'
  },
  {
    target: q('button[aria-label="Add a block"]'),
    say: 'Click + any time to get back to the list of blocks.'
  },
  {
    target: q('button[aria-label="Event color"]'),
    say: 'On an event page, this palette picks the page’s color: every heading, button and border takes it.'
  },
  {
    target: q('button[aria-label="Navigator"]'),
    say: 'The Navigator lists the page’s blocks in order. Drag them to rearrange the page, or hide one for a while without deleting it.'
  },
  {
    target: q('aside[aria-label="Navigator"] [data-site-part="header"]'),
    say: 'The site header and footer are on every page. Click either one, here or on the page, to change its links and wording. Saving them changes every page at once.'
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

export const EDITOR_PHONE_TOUR: TourStep[] = [
  {
    target: q('[data-tour="parts"]'),
    say: 'Here are the parts of the page, top to bottom. Tap one to change its words, photos or links.'
  },
  {
    target: q('[data-tour="publish"]'),
    say: 'Everything saves as you go, but only you can see it. When it looks right, press Publish to put it on the website.'
  },
  {
    target: q('[data-tour="preview"]'),
    say: 'Preview shows the page with your changes, just as visitors will see it.'
  },
  {
    say: 'To add new blocks or move them around, open Studio on a computer, and I’ll show you the rest there. Tap me in the corner any time to see this again.',
    move: 'boop'
  }
]
