/** What changed in each version, newest first. Add a new entry at the top with each release. */

export type ChangeType = 'new' | 'improved' | 'fixed' | 'removed'

export interface Change {
  type: ChangeType
  text: string
}

export interface ChangelogEntry {
  version: string
  date: string
  summary: string
  changes: Change[]
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    version: '3.37.0',
    date: '2026-12-22',
    summary: 'A dark mode for the admin, and the super user’s screens look like the rest of it, with a new Activity list.',
    changes: [
      {
        type: 'new',
        text: 'Dark mode for the admin: the moon in the top bar turns it on, and the sun turns it back off. It remembers your choice.'
      },
      {
        type: 'new',
        text: 'An Activity list for the super user: who did what and when, from staff signing in, publishing, replying and deleting to every form a visitor sends. Search it, show staff or visitors, and click one for the details.'
      },
      {
        type: 'improved',
        text: 'The Super dashboard and its Logs now look like the rest of the admin: panels, the usual table with search and filters, and a side drawer for each entry.'
      },
      {
        type: 'fixed',
        text: 'The bar under the database connections count shows again, and a deleted camp application is recorded with the student’s name.'
      }
    ]
  },
  {
    version: '3.36.1',
    date: '2026-12-22',
    summary: 'Sqysh’s what’s new mentions the camp application’s questions, and an old settings table goes.',
    changes: [
      {
        type: 'improved',
        text: 'Sqysh’s what’s new in Studio now includes the camp application’s questions, which you write on the Camp Application page.'
      },
      {
        type: 'removed',
        text: 'The old on and off switches from before Studio (for the Concerts page, Subscriptions, camp applications and Bubbles Bash), which nothing used once Publish and Take offline replaced them.'
      }
    ]
  },
  {
    version: '3.36.0',
    date: '2026-12-22',
    summary: 'Recurring giving, in practice mode: a Giving circles block and a Monthly giving panel on the dashboard.',
    changes: [
      {
        type: 'new',
        text: 'A Giving circles block in Studio (under Fundraising): “Join a Giving Circle”, giving levels in four circles, Friends, Patrons, Benefactors and the Maestro’s Circle, each a card with its amount in plain words, what the gift does, and a button that says exactly what it gives, like “Give $50 monthly”. A Monthly, Quarterly and Yearly switch reprices them all, and the donor pays through Stripe’s secure checkout; the gift renews until they stop it. Levels, amounts, circles and highlights are all yours to change. One-time gifts stay with CueBox.'
      },
      {
        type: 'new',
        text: 'The dashboard’s Monthly giving panel shows who gives, at which rank and how often, and what it all adds up to a month and a year, straight from Stripe, and a What if that works out what monthly gifts from the mailing list could bring in.'
      },
      {
        type: 'new',
        text: 'Stripe is in practice mode for now: gifts use test cards and no money moves, and the Giving circles show only to the orchestra, in Studio and Preview, until Stripe is switched to live.'
      },
      {
        type: 'new',
        text: 'It’s marked New wherever it shows: a New · Preview badge on the dashboard panel, New on Giving circles in Studio’s block list, a Preview · not live yet badge on the block itself, and Sqysh shows you around it the first time you open the dashboard.'
      }
    ]
  },
  {
    version: '3.35.0',
    date: '2026-12-22',
    summary: 'The camp application’s questions are yours to change in Studio.',
    changes: [
      {
        type: 'new',
        text: 'On the Camp Application page in Studio, the Form block has Questions after the instrument: add, remove, reorder and reword the questions the form’s last step asks. Each can be a short or long typed answer, pick one from your own choices, a skill level (Beginner, Intermediate, Advanced), or yes or no, and each can be optional or must be answered, with a line under it to explain.'
      },
      {
        type: 'improved',
        text: 'Each camp application keeps the questions as they were asked, with its answers, and shows them that way in Camp Applications, so changing a question later never changes what an earlier family was asked. Applications from before keep their answers too.'
      }
    ]
  },
  {
    version: '3.34.0',
    date: '2026-12-22',
    summary: 'Ticket packages are typed into the Sundays@Neel page in Studio.',
    changes: [
      {
        type: 'new',
        text: 'The Ticket packages block holds its packages: each one’s name, whether it’s on sale (a package not on sale is hidden), a short line under the name, what’s included, its prices by kind of seat, and its CueBox buy link. Packages can be added, put in a different order or removed there. CueBox doesn’t share its packages with other websites yet, so they’re typed in.'
      },
      {
        type: 'improved',
        text: 'A package’s list of what’s included keeps its line breaks.'
      },
      {
        type: 'removed',
        text: 'The admin’s Subscriptions page. Old bookmarks open the Sundays@Neel page in Studio.'
      }
    ]
  },
  {
    version: '3.33.0',
    date: '2026-12-22',
    summary: 'The board, musicians and staff are edited in Studio’s People.',
    changes: [
      {
        type: 'new',
        text: 'People, beside Pages and Posts in Studio, shows the musicians, the board and the staff one group at a time, in the order the website shows them. Drag a name, or use its arrows, to move it, and the new order is saved straight away. Add Person adds someone to the group you’re looking at.'
      },
      {
        type: 'new',
        text: 'The person editor has their first and last name, position, and bio, which can now have paragraphs, subheadings, bulleted lists, bold, italic and links. On the right: whether they show on their group’s page, their group, their photo with its description, a video to play in place of the photo, and Delete. Every profile kept its address, and bios written before look as they did.'
      },
      {
        type: 'new',
        text: 'Admins edit People too, along with Posts: they are the two parts of Studio open to them, under Posts and People in the admin menu.'
      },
      {
        type: 'removed',
        text: 'The admin’s Team page. Old bookmarks open People.'
      }
    ]
  },
  {
    version: '3.32.0',
    date: '2026-12-22',
    summary: 'News is written in Studio’s Posts, and the News block has List and Magazine layouts.',
    changes: [
      {
        type: 'new',
        text: 'Posts, beside Pages in Studio, lists every news article, published or draft, with Add New Post. The post editor has the title, a summary, the article itself with subheadings, bulleted lists, bold, italic and links, the date, a featured photo with its description, and a link to where an article was first published. Publish, Update and Switch to draft work as they do for pages. Every article kept its address.'
      },
      {
        type: 'new',
        text: 'Admins write news in Posts too: it is the one part of Studio open to them, under Posts in the admin menu.'
      },
      {
        type: 'new',
        text: 'The News block has two new layouts: List, one article a row with a small photo, and Magazine, the newest article large above the rest. Featured and Grid are still there.'
      },
      {
        type: 'improved',
        text: 'A news card without a summary shows the start of its article.'
      },
      {
        type: 'removed',
        text: 'The admin’s News page. Old bookmarks open Posts.'
      }
    ]
  },
  {
    version: '3.31.0',
    date: '2026-12-22',
    summary: 'Sponsors and the photo gallery are edited in Studio, on the pages they show on.',
    changes: [
      {
        type: 'new',
        text: 'Sponsors are typed into the Sponsor logos block on the Home page in Studio: each one’s logo, name, website and level, plus their gift, which is kept for your records and never shown on the website. Media sponsors show in their own smaller row. Sponsors can be added, put in a different order or removed there.'
      },
      {
        type: 'new',
        text: 'The photo gallery is the Photo grid block on the Media page in Studio. Add, replace, describe or reorder photos there.'
      },
      {
        type: 'removed',
        text: 'The admin’s Sponsors and Gallery pages, and their counts on the dashboard. Old bookmarks open the Home and Media pages in Studio.'
      }
    ]
  },
  {
    version: '3.30.0',
    date: '2026-12-22',
    summary: 'Venues are edited in Studio, right on the Venues page.',
    changes: [
      {
        type: 'new',
        text: 'Each venue’s name, photo, city, address, accessibility, immersive environment and parking are typed into the Venues block on the Venues page in Studio. Venues can be added, put in a different order or removed there too, and each one picks its seat map. Seat counts still come from the seat maps, so they match CueBox.'
      },
      {
        type: 'removed',
        text: 'The admin’s Venues page. Old bookmarks to it open the Venues page in Studio.'
      }
    ]
  },
  {
    version: '3.29.0',
    date: '2026-12-22',
    summary: 'Event pages can each have their own color and backgrounds, testimonials are typed into pages, and the Venues page shows one venue at a time.',
    changes: [
      {
        type: 'new',
        text: 'Each event page can have its own color: open it in Studio and click the palette at the top. Pick from Gold, Champagne, Silver, Rose gold, Ruby, Emerald, Sapphire and Amethyst, or choose any color you like (a very dark one is lightened a little so text and buttons stay readable). Every heading, button and decoration on the page follows it. Pages without a choice stay Gold.'
      },
      {
        type: 'new',
        text: 'The Event hero has four new backgrounds that need no photo or video, all in the event’s color: Color glow, Spotlights, Ceiling lights and Stage curtain. Video and Photo are still there for your own files.'
      },
      {
        type: 'new',
        text: 'Notes, Sparkles and Particles join Bubbles as moving backgrounds, under Effects on the Event hero, Event details and Ticket prices blocks.'
      },
      {
        type: 'new',
        text: 'Testimonials is now a block you add to any page and type the quotes into, shown one at a time or all together.'
      },
      {
        type: 'removed',
        text: 'The admin’s Events and Testimonials pages. Events are made as pages in Studio (Add New Page, blank or as a copy of Bubbles Bash), and testimonials are typed into the Testimonials block. Old bookmarks to either go to Studio.'
      },
      {
        type: 'improved',
        text: 'The Venues page shows one venue at a time, with a tab for each: its seat map across the page, then its photo and details. Every seat map was rebuilt to look and work the same, and checked seat for seat against CueBox.'
      },
      {
        type: 'improved',
        text: 'More of the public website works with a keyboard and a screen reader, and text that was hard to read now has stronger contrast.'
      },
      {
        type: 'new',
        text: 'Sqysh tells you what’s new the next time you open Studio.'
      }
    ]
  },
  {
    version: '3.28.0',
    date: '2026-12-19',
    summary: 'Studio: every page of the website is now built and edited like WordPress and Elementor, and the header, footer and forms are edited right where they show.',
    changes: [
      {
        type: 'new',
        text: 'Studio, under Studio in the admin, is where every page of the website is now edited. Drag blocks onto the page, click any part of it to change it, and see it exactly as visitors will, at computer, tablet and phone widths. Changes save as you go into a draft only you can see, until you press Publish. Studio is open to super users for now.'
      },
      {
        type: 'new',
        text: 'Studio’s Pages list shows every page, Published or Draft. Add New Page starts a page from scratch or as a copy of another, and pages you no longer need go to the Trash, where they can be brought back.'
      },
      {
        type: 'new',
        text: 'Publish puts a page live, and Update puts later changes live. Every publish is kept in History, so an earlier version can be looked at and brought back. Pages that come and go, such as Bubbles Bash, Concerts and Camp Application, can be taken offline and published again later.'
      },
      {
        type: 'new',
        text: 'Blocks such as Concerts, Ticket packages, Venues, the team, Gallery, News, Sponsors, Testimonials and Events show what is in the admin (and CueBox for concerts), so the pages stay up to date by themselves.'
      },
      {
        type: 'new',
        text: 'The site header and footer are edited from any page in Studio: select them in the Navigator, or click them on the page, to change their links and wording. They are on every page, so saving changes all of them at once, and earlier versions of the menus are kept.'
      },
      {
        type: 'new',
        text: 'The contact, newsletter and camp application forms’ labels and messages are edited on the form itself, and the Concerts “coming soon” screen on the Concerts page. A field left blank keeps the usual wording.'
      },
      {
        type: 'new',
        text: 'Sqysh shows you around each Studio screen the first time you open it. Click him in the corner any time to see the tour again.'
      },
      {
        type: 'improved',
        text: 'Changes made in the admin, such as a new concert, team member or news article, now show on the public site straight away.'
      },
      {
        type: 'improved',
        text: 'Camp Application now comes and goes like Bubbles Bash. While it is offline, its address shows “page not found” and its menu link is hidden. Concerts shows its “coming soon” screen while it is offline.'
      },
      {
        type: 'improved',
        text: 'On screens a little narrower than a laptop’s, the header menu no longer cuts off the Donate button or makes the page scroll sideways. The full menu shows from 1315px wide, and narrower screens use the menu button.'
      },
      {
        type: 'improved',
        text: 'The home page’s main picture shows sooner on phones: it now loads at the size a phone draws it, and pictures further down the page no longer hold it up.'
      },
      {
        type: 'improved',
        text: 'The error screen shown when something goes wrong now works even when the database can’t be reached.'
      },
      {
        type: 'improved',
        text: 'The Changelog now looks like the admin’s other lists, with search and New, Improved, Fixed and Removed filters.'
      },
      {
        type: 'improved',
        text: 'The /sqysh page has the new Sqysh, and links to Sqysh now go to sqysh.com.'
      },
      {
        type: 'fixed',
        text: 'Typing in an admin drawer no longer moves the cursor out of the field after the first letter.'
      },
      {
        type: 'fixed',
        text: 'The cookie banner no longer blocks clicks on the page beside it.'
      },
      {
        type: 'fixed',
        text: 'Scrolling an admin list no longer shows a black band below the admin.'
      },
      {
        type: 'removed',
        text: 'The Settings page is gone. Its switches for Concerts, Bubbles Bash and camp applications are replaced by Publish and Take offline in Studio.'
      },
      {
        type: 'removed',
        text: 'Page Content is gone. Its wording is now edited where it shows: on the pages, the forms, and the site header and footer in Studio. Old Page Content links open Studio.'
      }
    ]
  },
  {
    version: '3.27.1',
    date: '2026-12-10',
    summary: 'The links on a news article now lead back to the news list.',
    changes: [
      {
        type: 'fixed',
        text: 'The "Back to News" and "All News" links on a news article went to the home page. They now open the news list.'
      }
    ]
  },
  {
    version: '3.27.0',
    date: '2026-12-10',
    summary: 'The sponsor logos on the home page now scroll in two lanes.',
    changes: [
      {
        type: 'improved',
        text: 'The sponsor strip on the home page is now two lanes moving in opposite directions: season, concert and guest artist sponsors on larger tiles, and media sponsors on smaller ones below. On very wide screens the logos now always reach both edges. The pause button still stops them.'
      }
    ]
  },
  {
    version: '3.26.1',
    date: '2026-12-10',
    summary: 'Pages no longer jump when you are signed in, and the home page video fills the screen again and starts on the picture shown before it.',
    changes: [
      {
        type: 'improved',
        text: 'The staff bar across the top of the public pages is gone, so pages no longer shift down a moment after they load when you are signed in. The Dashboard link is now an icon in the main header, beside the pause button. It spins while the dashboard loads, so you can tell it is working.'
      },
      {
        type: 'improved',
        text: 'The picture shown before the home page video starts is now the video’s first frame, so the video takes over without the picture jumping.'
      },
      {
        type: 'fixed',
        text: 'Since December 1 the home page video only covered the top part of the hero on tall screens, with the still picture showing underneath, and sat slightly off-centre on wide ones. It fills the whole hero again on every screen.'
      }
    ]
  },
  {
    version: '3.26.0',
    date: '2026-12-10',
    summary: 'A security tune-up, junk messages kept out of the inbox, cleaner sign-in pages, and better search listings.',
    changes: [
      {
        type: 'fixed',
        text: 'The photos and videos the site uses can no longer be listed, replaced or deleted by anyone outside the admin. Uploads work as before, and each upload gets its own name so a new file never replaces an old one by accident.'
      },
      {
        type: 'improved',
        text: 'The website software and its building blocks are updated to versions that close known security problems.'
      },
      {
        type: 'fixed',
        text: 'Names and messages typed into the public forms can no longer add links or buttons to the emails the orchestra sends, including replies to inquiries.'
      },
      {
        type: 'improved',
        text: 'Junk messages from the contact form, such as sales pitches and gibberish from automated programs, no longer email info@, appear in Questions or count on the dashboard. They are kept, so a real message caught by mistake can still be found. Questions about tickets, transfers and seats always come through.'
      },
      {
        type: 'improved',
        text: 'One person can send the contact, camp application and newsletter forms at most 5 times an hour, so a single source can no longer flood them or use up the room meant for everyone else.'
      },
      {
        type: 'fixed',
        text: 'Staff, musician and board member profiles that are not published no longer show on the public site, including in the previous and next links.'
      },
      {
        type: 'improved',
        text: 'Signing in with Google now requires an email address Google has confirmed. Everyone was signed out once and needs to sign in again.'
      },
      {
        type: 'fixed',
        text: 'The sign-in and sign-in problem pages no longer flash the word "Loading…" before they appear. The unused "Text shown while the page loads" wording is gone from both in Page Content.'
      },
      {
        type: 'removed',
        text: 'The dashboard no longer lists flagged messages, since there is nothing to do with them.'
      },
      {
        type: 'improved',
        text: 'Search engines now see one name everywhere, The Pops Orchestra of Bradenton and Sarasota, and the home page title and description fit in a search result. Sundays@Neel performances can appear as event listings, and Dr. Robyn Bell, the venues and news articles are described to search engines in more detail.'
      },
      {
        type: 'improved',
        text: 'Entries on the Logs page are easier to read, laid out field by field.'
      }
    ]
  },
  {
    version: '3.25.0',
    date: '2026-12-03',
    summary: 'The Bubbles Bash sponsorship and underwriting boxes are now clickable.',
    changes: [
      {
        type: 'new',
        text: 'Each sponsorship and underwriting box on the Bubbles Bash page now opens the Bubbles Bash page on the ticketing site, so sponsors and underwriters can sign up without looking for the Get Tickets button. Boxes that are still available say "Become a Sponsor" or "Become an Underwriter". The link and that wording can be changed under Bubbles Bash in Page Content.'
      }
    ]
  },
  {
    version: '3.24.1',
    date: '2026-12-01',
    summary: 'The staff bar at the top of the public site is now readable by screen readers.',
    changes: [
      {
        type: 'fixed',
        text: 'When you are signed in, the bar at the top of the public pages is now labelled as the staff toolbar, and its Dashboard link keeps its name for screen readers on phones, where only the icon shows.'
      }
    ]
  },
  {
    version: '3.24.0',
    date: '2026-12-01',
    summary: 'The home page shows up faster, especially on phones, and the Bubbles Bash page is far lighter to load.',
    changes: [
      {
        type: 'fixed',
        text: 'The home page hero used to stay invisible until the page scripts had finished loading. It now appears right away, and the headline and buttons still fade in.'
      },
      {
        type: 'improved',
        text: 'The hero photo loads first and is much smaller, and the background video only starts once the rest of the page is ready. It does not load at all for visitors who have paused animations.'
      },
      {
        type: 'improved',
        text: 'The Bubbles Bash background video is about a tenth of its old size (3 MB instead of 30 MB), so the page loads much faster on phones. It looks the same.'
      },
      {
        type: 'improved',
        text: "Photos, videos and audio stay in the visitor's browser for a week, and the floating particles stop animating while they are scrolled out of view."
      },
      {
        type: 'fixed',
        text: 'The Learn More button on the Bubbles Bash home section now names the event for search engines and screen readers, and two footer links read more clearly to screen readers.'
      }
    ]
  },
  {
    version: '3.23.0',
    date: '2026-12-01',
    summary:
      'The public site is now much easier to use with a keyboard or a screen reader, and anyone can stop the moving videos and animations.',
    changes: [
      {
        type: 'new',
        text: 'A "Skip to main content" link is the first stop when tabbing through any page, so keyboard users can jump past the menu.'
      },
      {
        type: 'new',
        text: 'A pause button in the top bar stops the moving videos, the sponsor scroller, the floating particles and the shimmering headings, and the choice is remembered. The site also starts still for visitors whose device is set to reduce motion. Bubbles Bash uses the same button.'
      },
      {
        type: 'fixed',
        text: 'The slide-out menu now works properly with a keyboard: its links cannot be reached while it is closed, opening it moves focus inside, Tab stays inside it, Escape closes it, and focus goes back to the menu button.'
      },
      {
        type: 'fixed',
        text: 'Small gray text, the footer credit and form hints were too faint to read comfortably. They are now clearer, and the red button hover is darker so white text stays readable.'
      },
      {
        type: 'fixed',
        text: 'Every page now has a main content area and tidier headings, the team and news cards are proper links, and the sponsor scroller no longer traps keyboard users on hidden links.'
      },
      {
        type: 'improved',
        text: 'The Accessibility Statement defaults now describe what the site really does. The saved wording on the live site still describes an accessibility widget that is not installed, so please update it under Accessibility in Page Content.'
      }
    ]
  },
  {
    version: '3.22.0',
    date: '2026-12-01',
    summary:
      'The Concerts page keeps working when the ticketing system is down, the contact forms are better protected, search engines can read the site properly, and the Bubbles Bash page and menus are easier to use.',
    changes: [
      {
        type: 'fixed',
        text: 'If the ticketing system (CueBox) is slow or down, the Concerts page now says so and gives the box office number instead of showing an error page. Ticket information is also kept for a minute so the page loads faster, and a sold out show date shows within a minute.'
      },
      {
        type: 'new',
        text: 'A sold out show date now says so and invites people to the added performance while another show of the same concert is still on sale. The wording can be edited under Concerts in Page Content.'
      },
      {
        type: 'improved',
        text: 'The contact, newsletter and camp forms now turn away automated submissions more reliably, and the contact and camp forms pause if far too many arrive in an hour. The messages people see can be edited under Form Messages.'
      },
      {
        type: 'improved',
        text: 'Every page now has its own title and description for search results and shared links, the sitemap lists the real pages (news articles, musicians, staff and board pages too), and the old sitemap full of broken addresses is gone. The footer link to a missing Support page now goes to Donate.'
      },
      {
        type: 'new',
        text: 'Search engines can now see the orchestra details and every concert date, plus the Bubbles Bash date and venue.'
      },
      {
        type: 'new',
        text: 'The Bubbles Bash page has a menu that stays at the top while you scroll, big Get Tickets and Become a Sponsor buttons, and a Pause Animation button for the moving video and bubbles. It starts paused for visitors whose device is set to reduce motion.'
      },
      {
        type: 'improved',
        text: 'The slide-out menu now shows every link on one screen without scrolling, and its section headings no longer turn red. Only the page you are on does.'
      },
      {
        type: 'improved',
        text: 'Links and buttons that take a moment now show a spinner while the next page loads. Musician, staff, board and news cards are now proper links.'
      }
    ]
  },
  {
    version: '3.21.0',
    date: '2026-12-01',
    summary:
      'Bubbles Bash now lists its sponsorship and underwriting opportunities, ticket options are explained on the Concerts page, and the Subscriptions page is retired.',
    changes: [
      {
        type: 'new',
        text: 'The Bubbles Bash page has a "Make a Splash. Make a Difference!" section under the tickets, with the three sponsorship levels and the four underwriting opportunities, their prices and what each includes.'
      },
      {
        type: 'new',
        text: 'Each sponsorship and underwriting opportunity has a sponsor credit line in Page Content. Type "Generously Sponsored by" and a name when one is taken and it appears on the card. Leave it blank while it is still available.'
      },
      {
        type: 'new',
        text: 'The Concerts page opens with "Enjoy The Pops Your Way!", which explains single tickets and the Pops Flex Package savings, with a button to the packages on the ticketing site. The wording and the link can be edited under Concerts in Page Content.'
      },
      {
        type: 'removed',
        text: 'The public Subscriptions page and its menu link are gone. Anyone following an old link to it lands on the Concerts page. The Sundays@Neel packages are still managed under Subscriptions in the dashboard and still show on the Sundays@Neel page.'
      },
      {
        type: 'removed',
        text: 'On the homepage, the "See Season Subscription Options" button, the Hocus Pocus Pops II and Born in the U.S.A. graphics, and the "Mark Your Calendar" on-sale dates have been removed.'
      }
    ]
  },
  {
    version: '3.20.0',
    date: '2026-11-21',
    summary: 'Bubbles Bash 2027 now shows up across the site whenever it is switched on, so visitors can find it.',
    changes: [
      {
        type: 'new',
        text: 'A Bubbles Bash section sits right under the homepage hero with the event name, date, a short description and a Learn More button that opens the event page.'
      },
      {
        type: 'new',
        text: 'A gold Bubbles Bash link appears in the main menu on computers and in the menu on phones, and in the footer under the season links.'
      },
      {
        type: 'improved',
        text: 'All three spots follow the Bubbles Bash switch in Settings. Turn it off and they disappear without leaving a gap, and turning it on or off updates the public site right away with no update needed.'
      },
      {
        type: 'improved',
        text: 'The event name and date come from the Bubbles Bash page content, so they only need to be edited once. The short description, small label above the title and button wording can be edited under Bubbles Bash in Page Content.'
      }
    ]
  },
  {
    version: '3.19.0',
    date: '2026-10-19',
    summary: 'Sundays@Neel now carries the subscription packages, the new series wording, and the box office details.',
    changes: [
      {
        type: 'new',
        text: 'The two show and three show subscription packages are on the Sundays@Neel page, each with its per show price and what it saves against a single ticket. Both buttons go straight to that package on the ticketing site.'
      },
      {
        type: 'new',
        text: 'The box office phone number and ticketing email sit below the packages, so anyone who would rather not book online can call or write without hunting for the number. On a phone the number dials with one tap.'
      },
      {
        type: 'improved',
        text: 'The wording at the top of Sundays@Neel now explains that The Pops is not performing in this series, and gives the time and venue. The Neel address links straight to directions.'
      },
      {
        type: 'improved',
        text: 'The series is called Sundays@Neel everywhere on the site. The web address has not changed, so links already sent out still work.'
      },
      {
        type: 'fixed',
        text: 'On smaller phones the top of every page heading was being cut off above the screen. It now sits correctly under the menu bar at every size, with more of the page visible before you scroll.'
      }
    ]
  },
  {
    version: '3.18.0',
    date: '2026-09-24',
    summary: 'The admin area has been rebuilt: lighter, larger, and organised around what needs your attention.',
    changes: [
      {
        type: 'improved',
        text: 'Every admin page(almost — working on it :)) has been redesigned in a light theme with larger, higher contrast text. Nothing is smaller than it needs to be, and the same colours now mean the same thing on every page.'
      },
      {
        type: 'new',
        text: 'A menu now runs down the left of every admin page, so you can move between sections without going back to the dashboard first. It collapses to a narrow strip of icons if you want more room, and highlights the section you are in.'
      },
      {
        type: 'new',
        text: 'The dashboard opens with anything that needs you: unanswered inquiries, new camp applications, and concerts with a problem, each linking straight to the fix. When there is nothing outstanding it says so. Below that it shows the next performance on sale, how much of the season is live on the website, and your mailing list, sponsor, and gallery totals.'
      },
      {
        type: 'new',
        text: 'Concerts now have a page of their own, listing every concert with all of its performances, the venue, ticket status, and whether patrons can see and book each date.'
      },
      {
        type: 'new',
        text: 'A Sundays at Neel page on the public site, which picks up the Sunday performances at Neel Performing Arts Center automatically. Nothing to keep in step by hand.'
      },
      {
        type: 'improved',
        text: 'Inquiries can now be deleted outright, with a confirmation step first. The old junk-mail handling has been removed, so a message is either answered or waiting for a reply.'
      },
      {
        type: 'improved',
        text: 'Adding an image now shows a large preview so you can tell at a glance that it is the right one, responds when you drag a file over it, and tells you if a file is too big before you try to save.'
      },
      {
        type: 'improved',
        text: 'When something is missing from a form, the message now appears next to the field it belongs to rather than at the bottom of the page, and clears as soon as you start fixing it.'
      },
      {
        type: 'improved',
        text: 'Links and buttons show a spinner while a page is loading, so it is clear the click registered.'
      },
      {
        type: 'fixed',
        text: 'Clicking a role on the users page opened the edit panel at the same time. It now does one or the other. A failed role change also reported nothing at all, and now says what went wrong.'
      },
      {
        type: 'fixed',
        text: 'Removing an image from an article did not actually remove it once saved. It does now.'
      },
      {
        type: 'fixed',
        text: 'If an image upload failed partway, the panel stayed stuck with no way out except reloading. It now explains the problem and lets you try again.'
      },
      {
        type: 'fixed',
        text: 'Dates and times across the admin now always show in Sarasota time, matching what CueBox displays.'
      }
    ]
  },
  {
    version: '3.17.0',
    date: '2026-09-09',
    summary:
      'Individual performances are now handled properly on the concerts page, and the dashboard has been rebuilt around them.',
    changes: [
      {
        type: 'fixed',
        text: 'Individual performances marked as not visible in CueBox no longer show on the concerts page. Previously this only worked at the concert level, so a single hidden date could still appear under a concert that was public.'
      },
      {
        type: 'improved',
        text: 'Each performance now links straight to its own ticket page, so patrons no longer have to pick the date again after leaving the site.'
      },
      {
        type: 'improved',
        text: 'Canceled and sold out performances are now marked individually, rather than every date under a concert sharing one status.'
      },
      {
        type: 'improved',
        text: 'The dashboard has been redesigned in a light theme with larger, higher contrast text throughout.'
      },
      {
        type: 'new',
        text: 'The dashboard now lists every concert with all of its performances visible at once, showing the venue, ticket status, and whether each one is live on the website. It also flags concerts that need attention, such as a concert with no performances scheduled, or one that is live on the website with no bookable dates.'
      },
      {
        type: 'removed',
        text: 'The inquiries and camp application panels have been taken off the dashboard so the concerts view can use the full page.'
      }
    ]
  },
  {
    version: '3.16.0',
    date: '2026-09-06',
    summary: 'Seating charts are here, starting with Parrish High School.',
    changes: [
      {
        type: 'new',
        text: 'A seating chart for Parrish High School showing every seat in the house, colour coded by pricing level so patrons can see at a glance where the general, premium, and ultra seats are.'
      },
      {
        type: 'new',
        text: 'Point at any seat to see its row, seat number, and pricing level. Seat numbers match what is printed on the tickets.'
      },
      {
        type: 'new',
        text: 'A running count of how many seats fall into each pricing level, shown beneath the chart.'
      }
    ]
  },
  {
    version: '3.15.2',
    date: '2026-08-13',
    summary: 'Concerts you are still building in CueBox now stay off the public site until you mark them visible.',
    changes: [
      {
        type: 'fixed',
        text: 'Concerts marked as not visible in CueBox no longer appear on the concerts page. Shows built ahead of an announcement now stay hidden until they are ready to go public.'
      }
    ]
  },
  {
    version: '3.15.1',
    date: 'August 11, 2026',
    summary: 'Clicking a concert from the homepage now jumps straight to that concert on the Concerts page.',
    changes: [
      {
        type: 'improved',
        text: 'The concerts button on the homepage now takes you straight to the concerts page instead of scrolling further down the homepage.'
      },
      {
        type: 'new',
        text: 'Selecting a concert on the homepage now opens the Concerts page and scrolls directly to that concert.'
      },
      {
        type: 'new',
        text: 'A redesigned compact page header that sits flush against the top of the screen and includes the breadcrumb trail showing where you are on the site.'
      },
      {
        type: 'removed',
        text: 'The previous page header and the standalone breadcrumb bar, both replaced by the new page CompactPageHero.'
      }
    ]
  },
  {
    version: '3.15.0',
    date: 'August 10, 2026',
    summary: 'Replaced the homepage image slideshow with a full-screen background video of the orchestra.',
    changes: [
      {
        type: 'new',
        text: 'The homepage header now plays a background video of the orchestra behind the title and buttons, replacing the rotating photos.'
      },
      {
        type: 'improved',
        text: 'The video is muted and loops automatically, and a still image shows first so the page never appears blank while it loads.'
      },
      {
        type: 'improved',
        text: 'Visitors who prefer reduced motion see a still image instead of the moving video.'
      }
    ]
  },
  {
    version: '3.14.0',
    date: 'July 30, 2026',
    summary:
      'Added Meta (Facebook) Pixel tracking with a cookie consent banner, and updated the Privacy Policy to reflect the analytics and advertising tools the site uses.',
    changes: [
      {
        type: 'new',
        text: 'Added the Meta Pixel so concert activity can be measured and promoted through Facebook and Instagram advertising.'
      },
      {
        type: 'new',
        text: 'Added a cookie consent banner. Analytics and advertising tools only run after a visitor accepts; if they decline, the tools stay off.'
      },
      {
        type: 'improved',
        text: 'Updated the Privacy Policy to name the analytics and advertising tools we use (Google Analytics and the Meta Pixel), what they share, and how visitors can opt out.'
      }
    ]
  },
  {
    version: '3.13.0',
    date: 'July 22, 2026',
    summary:
      'Added Flex Package pricing to the Subscriptions page and set the page to update on its own when single-ticket sales open on August 3.',
    changes: [
      {
        type: 'new',
        text: 'The Three Show Flex and Four Show Flex packages now show their seating prices (General, Premium, Ultra) and discount right on the Subscriptions page.'
      },
      {
        type: 'improved',
        text: 'Flex packages show an "Available August 3" note until single-ticket sales open, then switch to a Purchase button automatically on August 3 — no change needed on the day.'
      },
      {
        type: 'improved',
        text: 'On August 3, Flex Packages move above Season Subscriptions on the page automatically.'
      }
    ]
  },
  {
    version: '3.12.2',
    date: 'July 22, 2026',
    summary: 'Added Musician Chair Sponsorship as a sixth box on the Sponsorship Opportunities page.',
    changes: [
      {
        type: 'new',
        text: 'Added a Musician Chair Sponsorship box to the sponsorship tiers, priced $250 to $10,000, with an editable description and Print recognition only (no online recognition or tickets).'
      },
      {
        type: 'improved',
        text: 'The Musician Chair Sponsorship box shows its title without a tier number, setting it apart from the numbered tiers.'
      }
    ]
  },
  {
    version: '3.12.1',
    date: 'July 21, 2026',
    summary:
      'Renamed the "Connect With Us" page to "Subscribe" everywhere on the site, including the web address, navigation, footer, and the Page Content editor.',
    changes: [
      {
        type: 'improved',
        text: 'The "Connect With Us" page is now called "Subscribe," and its web address changed from /connect-with-us to /subscribe.'
      },
      {
        type: 'improved',
        text: 'The header navigation link reads "Subscribe to Our Newsletter" so it is not confused with season subscriptions.'
      },
      {
        type: 'improved',
        text: 'Updated the name and links in the footer and sitemap to match.'
      },
      {
        type: 'improved',
        text: 'The page is listed as "Subscribe" in the Page Content editor.'
      },
      {
        type: 'fixed',
        text: 'The old /connect-with-us address now forwards to /subscribe, so any existing links still work.'
      }
    ]
  },
  {
    version: '3.12.0',
    date: 'July 20, 2026',
    summary:
      'Reworked the Sponsorship Opportunities page so every tier has the same set of benefit fields, added a Chair Sponsors section, reorganized the Support navigation, and brought breadcrumbs and page headers into line across the whole site.',
    changes: [
      {
        type: 'improved',
        text: 'Every sponsorship tier now has the same fields — a description plus four lines each for Print, Online Recognition, and Tickets — so all levels can be filled out consistently.'
      },
      {
        type: 'new',
        text: 'Added a Chair Sponsors section below the sponsorship tiers, with its own heading and a button linking to the Chair Sponsorships page.'
      },
      {
        type: 'removed',
        text: 'Removed the "Email & Advertising" and "Additional Options" categories from the sponsorship tiers.'
      },
      {
        type: 'improved',
        text: 'Sponsorship tier descriptions now display as full paragraphs instead of small print, making them easier to read.'
      },
      {
        type: 'improved',
        text: 'The Support link in the main navigation is now a dropdown with its own set of links, making support options easier to find.'
      },
      {
        type: 'removed',
        text: 'Removed the support links from the "More" dropdown now that they live under Support.'
      },
      {
        type: 'improved',
        text: 'Breadcrumb navigation now appears on every page, so it is always clear where you are on the site.'
      },
      {
        type: 'improved',
        text: 'Page headers across the site now use consistent colors and text sizes for a more unified look.'
      }
    ]
  },
  {
    version: '3.11.0',
    date: 'June 26, 2026',
    summary:
      'Season packages can now carry full details — a tagline, a description, and pricing tiers — all editable from the dashboard and shown on the public Subscriptions page.',
    changes: [
      {
        type: 'new',
        text: 'Added a tagline to each subscription — a short line under the package name, like "4 shows per subscription."'
      },
      {
        type: 'new',
        text: "Added a description field where you can paste the full package details: what's included, the show list, and the season blurb."
      },
      {
        type: 'new',
        text: 'Added pricing tiers — list each seat level and price (e.g. General $130, Premium $180, Ultra $230) and they display as cards on the public page.'
      },
      {
        type: 'improved',
        text: 'The public Season Packages page now shows each package\'s tagline, "From" price, pricing tiers, and full description.'
      },
      {
        type: 'improved',
        text: 'Pricing is now its own set of fields rather than part of the description, so prices display in a clean, consistent layout.'
      }
    ]
  },
  {
    version: '3.10.0',
    date: 'June 25, 2026',
    summary:
      'Added a full subscriptions management system so season packages and flex passes can be created and edited directly from the dashboard, plus a second call-to-action on the homepage hero and a reorganized dashboard layout.',
    changes: [
      {
        type: 'new',
        text: 'Subscriptions admin page — create, edit, and delete season subscriptions and flex passes from a full-bleed table with search, type filters, and a slide-in editor.'
      },
      {
        type: 'new',
        text: 'Each subscription has a visibility toggle and an On Sale / Coming Soon status — only packages set to both Visible and On Sale appear on the public Season Packages page.'
      },
      {
        type: 'new',
        text: 'Added a "See Season Subscription Options" button to the homepage hero, next to "See Concerts," linking to the subscriptions page.'
      },
      {
        type: 'improved',
        text: 'Subscriptions are now managed on the site instead of being hard-coded — changes go live without a developer deploy.'
      },
      {
        type: 'improved',
        text: 'Reorganized the dashboard with a left navigation rail for faster access to each section.'
      },
      {
        type: 'improved',
        text: 'The public Season Packages page now pulls subscriptions live from the database rather than a fixed list.'
      }
    ]
  },
  {
    version: '3.9.2',
    date: 'May 21, 2026',
    summary: 'Reply message character limit increased and counter added.',
    changes: [
      {
        type: 'fixed',
        text: 'Reply message column increased from VarChar(500) to VarChar(2000) — replies longer than 500 characters were silently failing with a Prisma error'
      },
      {
        type: 'improved',
        text: 'Character counter added to the reply textarea in the question drawer — turns amber when approaching the limit so admins know before hitting send'
      }
    ]
  },
  {
    version: '3.9.1',
    date: 'May 21, 2026',
    summary: 'Footer content fully dynamic and editable from the page content editor.',
    changes: [
      {
        type: 'improved',
        text: 'All footer text is now fully dynamic — contact info, social links, quick links, tagline, and section headings are all pulled from the database and editable directly from the Page Content Editor in the admin dashboard under the footer page'
      }
    ]
  },
  {
    version: '3.9.0',
    date: 'May 20, 2026',
    summary: 'Hidden Gems removed, team member image fix, and sponsors now clickable.',
    changes: [
      { type: 'removed', text: 'Hidden Gems page removed from the public site and navigation' },
      {
        type: 'removed',
        text: 'Tockify calendar script removed — Lighthouse Best Practices score jumped from 78 to 100, site now scores 100 on Accessibility, Best Practices, and SEO'
      },
      {
        type: 'fixed',
        text: 'Team member card images now fill the full container height correctly — switched to fill prop with proper sizes attribute for responsive performance'
      },
      { type: 'improved', text: "Sponsor logos are now clickable and link to the sponsor's website" },
      {
        type: 'new',
        text: 'PageHero — reusable centered hero component with eyebrow, heading, blaze divider lines, subheading, and FloatingParticles animation. Used across Student Performers, About, Contact, and other public pages for consistent hero styling'
      },
      {
        type: 'improved',
        text: 'PageHero is fully mobile responsive down to 320px — font sizes, padding, divider line lengths, and subheading max-width all scale progressively'
      },
      {
        type: 'improved',
        text: 'Footer fully mobile responsive down to 320px — link columns stack to single column, logo scales down, newsletter button goes full width'
      },
      {
        type: 'new',
        text: "Admin bar — thin black bar at the top of all public pages for signed-in admin. Shows the user's name, role badge, and a Dashboard link. Automatically adjusts the home hero margin to account for the bar height"
      },
      {
        type: 'improved',
        text: 'SessionProvider moved from the authenticated /v2 layout up to the root layout — enables useSession across all public pages including the admin bar and home hero without requiring a separate provider'
      }
    ]
  },
  {
    version: '3.8.0',
    date: 'May 13, 2026',
    summary: 'Donate page intro section, fund card images, and legacy giving.',
    changes: [
      {
        type: 'new',
        text: 'Donate page intro section — two-column layout with Ways to Give and Legacy Giving, geometric SVG grid/diagonal background texture, vertical divider between columns'
      },
      {
        type: 'new',
        text: 'Legacy Giving fund card — replaces Other Ways to Give, links to Melissa Warthen via mailto, includes planned giving options list and contact note'
      },
      {
        type: 'improved',
        text: 'Fund cards now include an image at the top — aspect-[3/2] crop, hover zoom, gradient fade into card body, colored accent bar overlaid on image'
      }
    ]
  },
  {
    version: '3.7.0',
    date: 'May 11, 2026',
    summary: 'Camp applications, junk message detection, settings page, and donations page.',
    changes: [
      // Questions / Inquiries
      {
        type: 'new',
        text: 'Automatic junk detection on incoming questions — messages are scanned on submission and flagged orange if suspicious'
      },
      {
        type: 'new',
        text: 'Two-tier junk system: auto-flagged and admin-confirmed — flagged messages stay in the main list, confirmed junk moves to the junk panel below'
      },
      {
        type: 'new',
        text: 'Junk panel — collapsible expandable section at the bottom of the questions table showing all confirmed junk, matching the CueBox API panel pattern'
      },
      {
        type: 'new',
        text: 'Mark as Junk button in the question drawer — moves message out of the main list into the junk panel'
      },
      {
        type: 'new',
        text: 'Mark as Responded button — mark a question as done without sending a reply through the system, useful for phone or outside-email replies'
      },
      {
        type: 'new',
        text: 'Note shown in drawer when admin responded outside the system (hasResponded true but no replyMessage stored)'
      },
      { type: 'new', text: 'Questions table now shows Flagged and Junk filter pills alongside Pending and Responded' },
      {
        type: 'new',
        text: 'InquiriesCard on dashboard now shows a Flagged count badge and orange stat column when a possible junk message is detected'
      },
      {
        type: 'new',
        text: 'Color-coded marquee strip on questions page explaining Pending, Responded, Flagged, and Junk statuses'
      },
      { type: 'improved', text: 'Question drawer label dynamically shows PENDING, RESPONDED, FLAGGED, or JUNK' },
      {
        type: 'improved',
        text: 'Flagged rows have orange left border and tint; junk rows have red left border and tint'
      },
      { type: 'improved', text: 'Reply form hidden on confirmed junk messages — no point replying to them' },
      {
        type: 'removed',
        text: 'Delete button removed from question drawer — questions are now triaged via the junk controls or responded to, not deleted'
      },

      // Camp Applications
      {
        type: 'new',
        text: 'isNew flag on camp applications — new submissions show a sky blue badge and highlighted row, clears automatically when admin opens the application'
      },
      {
        type: 'new',
        text: 'Acknowledge on click — isNew clears immediately via local state when row is clicked, no refresh needed'
      },
      {
        type: 'new',
        text: 'Duplicate detection — applications matching the same first name, last name, and phone number are automatically flagged with an orange Duplicate badge'
      },
      { type: 'new', text: 'Camp decision buttons in the application drawer — Admit, Deny, or reset to Pending' },
      { type: 'new', text: 'campStatus (ADMITTED / DENIED / PENDING) shown as a badge in each application row' },
      { type: 'new', text: 'Settings link added to the camp applications header (top right)' },
      {
        type: 'improved',
        text: 'Camp application detail drawer now shows all model fields: strings, brassAndPercussion, woodwinds, musicTeacher, referralSource, and consent badge'
      },
      { type: 'improved', text: 'All text in the camp application drawer brightened for readability' },
      {
        type: 'improved',
        text: 'Year pills in the camp applications header now always show the full unfiltered counts even when searching'
      },
      { type: 'fixed', text: 'Phone number search now works correctly — optional chaining added to Student relation' },
      {
        type: 'fixed',
        text: 'Search now runs directly on applications array instead of through useTableFilter, fixing the grouped layout search issue'
      },

      // Concerts & Public Pages
      {
        type: 'new',
        text: 'Concerts page redesigned — square images, fixed-width image column, status badge overlaid on image, editorial typography'
      },
      {
        type: 'new',
        text: 'Hero section added to concerts page with nikki-fire.webp background, FloatingParticles animation, and gradient fade'
      },
      {
        type: 'new',
        text: 'Animated particle overlay on the donate page hero — warm amber/orange bokeh particles drifting upward matching the concert photography'
      },
      {
        type: 'new',
        text: 'Public marquee component (PublicMarquee) — reusable scrolling strip for public-facing pages'
      },
      { type: 'new', text: 'Public marquees added to /donate, /concerts, and /subscriptions pages' },
      { type: 'new', text: 'Thin footer added to concerts and subscriptions pages' },
      {
        type: 'new',
        text: 'Subscriptions page rebuilt as a public-facing page with hero, contact block, and footer matching the concerts page aesthetic'
      },
      {
        type: 'improved',
        text: 'Donate page cards redesigned — colored top accent bars, larger font-changa headlines, solid CTA buttons per fund, hover lift, scroll reveal animations, sixth card for Other Ways to Give'
      },
      { type: 'improved', text: 'Donate button in public nav updated to solid bg-blaze with white text' },
      { type: 'improved', text: 'Hero background image now uses CSS background-image for better focal point control' }
    ]
  }
]
