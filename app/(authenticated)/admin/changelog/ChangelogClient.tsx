'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { ChevronDown } from 'lucide-react'
import { LinkBody } from '@/components/common/LinkBody'

type ChangeType = 'new' | 'improved' | 'fixed' | 'removed'

interface Change {
  type: ChangeType
  text: string
}

interface ChangelogEntry {
  version: string
  date: string
  summary: string
  changes: Change[]
}

const CHANGELOG: ChangelogEntry[] = [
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

// ─── Constants ────────────────────────────────────────────────────────────────

const TYPE_CONFIG: Record<ChangeType, { label: string; color: string }> = {
  new: { label: 'New', color: 'text-emerald-400 border-emerald-400/30 bg-emerald-400/5' },
  improved: { label: 'Improved', color: 'text-sky-400 border-sky-400/30 bg-sky-400/5' },
  fixed: { label: 'Fixed', color: 'text-amber-400 border-amber-400/30 bg-amber-400/5' },
  removed: { label: 'Removed', color: 'text-red-400 border-red-400/30 bg-red-400/5' }
}

// ─── Entry ────────────────────────────────────────────────────────────────────

function ChangelogEntryRow({ entry, index }: { entry: ChangelogEntry; index: number }) {
  const [open, setOpen] = useState(index === 0)

  const counts = entry.changes.reduce<Record<ChangeType, number>>(
    (acc, c) => {
      acc[c.type] = (acc[c.type] ?? 0) + 1
      return acc
    },
    { new: 0, improved: 0, fixed: 0, removed: 0 }
  )

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className="border border-border-dark bg-surface-dark"
    >
      {/* Header */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-black/30 transition-colors text-left group"
      >
        <div className="flex items-center gap-3 min-w-0">
          {/* Version */}
          <span className="text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 border border-primary-dark/40 text-primary-dark bg-primary-dark/5 shrink-0">
            v{entry.version}
          </span>

          {/* Summary */}
          <span className="text-[11px] font-mono text-text-dark truncate">{entry.summary}</span>
        </div>

        <div className="flex items-center gap-3 shrink-0 ml-4">
          {/* Date */}
          <span className="text-[10px] font-mono text-muted-dark tabular-nums hidden 480:block">{entry.date}</span>

          {/* Count pills */}
          <div className="hidden 760:flex items-center gap-1.5">
            {(Object.entries(counts) as [ChangeType, number][])
              .filter(([, count]) => count > 0)
              .map(([type, count]) => (
                <span
                  key={type}
                  className={`text-[9px] font-mono uppercase tracking-widest px-1.5 py-0.5 border ${TYPE_CONFIG[type].color}`}
                >
                  {count} {TYPE_CONFIG[type].label}
                </span>
              ))}
          </div>

          <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
            <ChevronDown className="w-3.5 h-3.5 text-muted-dark group-hover:text-muted-dark transition-colors" />
          </motion.div>
        </div>
      </button>

      {/* Changes */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="border-t border-border-dark divide-y divide-border-dark/40">
              {/* Date on mobile */}
              <div className="px-4 py-2 480:hidden">
                <span className="text-[10px] font-mono text-muted-dark">{entry.date}</span>
              </div>
              {entry.changes.map((change, i) => (
                <div key={i} className="flex items-start gap-3 px-4 py-2.5">
                  <span
                    className={`text-[9px] font-mono uppercase tracking-widest px-1.5 py-0.5 border shrink-0 mt-0.5 ${TYPE_CONFIG[change.type].color}`}
                  >
                    {TYPE_CONFIG[change.type].label}
                  </span>
                  <span className="text-[11px] font-mono text-muted-dark leading-relaxed">{change.text}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// ─── ChangelogClient ──────────────────────────────────────────────────────────

export function ChangelogClient() {
  return (
    <div className="flex flex-col h-screen bg-bg-dark overflow-hidden">
      {/* Header */}
      <div className="bg-black shrink-0 border-b border-border-dark">
        <div className="flex items-center justify-between px-4 py-2.5">
          <div className="flex items-center gap-3">
            <Link
              href="/admin/dashboard"
              className="text-[10px] font-mono uppercase tracking-widest text-muted-dark hover:text-primary-dark transition-colors"
            >
              <LinkBody icon={null} iconAfter spinnerClass="w-3 h-3 ml-2" label="← Dashboard" />
            </Link>
            <div className="w-px h-3 bg-border-dark" aria-hidden="true" />
            <span className="text-[10px] font-mono text-muted-dark uppercase tracking-widest">[ CHANGELOG ]</span>
            <div className="w-px h-3 bg-border-dark" aria-hidden="true" />
            <span className="text-[10px] font-mono text-muted-dark">{CHANGELOG.length} releases</span>
          </div>
        </div>

        {/* Marquee */}
        <div className="border-t border-border-dark/40 bg-white/2 overflow-hidden py-1">
          <motion.div
            animate={{ x: ['0%', '-50%'] }}
            transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
            className="flex whitespace-nowrap"
          >
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <span key={i} className="text-[10px] font-mono text-muted-dark pr-12">
                <span className="text-primary-dark">▸</span> Latest version is always at the top
                <span className="text-muted-dark/30 mx-3">·</span>
                Click any release to expand the full list of changes
                <span className="text-muted-dark/30 mx-3">·</span>
                Contact Sqysh with any questions
                <span className="text-muted-dark/30 mx-3">·</span>
              </span>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Legend */}
      <div className="shrink-0 flex items-center gap-3 px-4 py-2 border-b border-border-dark bg-surface-dark">
        <span className="text-[9px] font-mono uppercase tracking-widest text-muted-dark shrink-0">Key</span>
        {(Object.entries(TYPE_CONFIG) as [ChangeType, (typeof TYPE_CONFIG)[ChangeType]][]).map(([type, { label, color }]) => (
          <span key={type} className={`text-[9px] font-mono uppercase tracking-widest px-1.5 py-0.5 border ${color}`}>
            {label}
          </span>
        ))}
      </div>

      {/* Entries */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 py-6 flex flex-col gap-3">
          {CHANGELOG.map((entry, i) => (
            <ChangelogEntryRow key={entry.version} entry={entry} index={i} />
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="shrink-0 flex items-center justify-between px-4 py-2 border-t border-border-dark bg-surface-dark">
        <Link
          href="/admin/dashboard"
          className="text-[10px] font-mono uppercase tracking-widest text-muted-dark hover:text-primary-dark transition-colors"
        >
          <LinkBody icon={null} iconAfter spinnerClass="w-3 h-3 ml-2" label="← Dashboard" />
        </Link>
        <span className="text-[10px] font-mono uppercase tracking-widest text-muted-dark">Built by Sqysh · sqysh.io</span>
      </div>
    </div>
  )
}
