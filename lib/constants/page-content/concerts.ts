export const pageContent = {
  slug: 'concerts',
  content: [
    {
      id: 'concerts_hero_breadcrumb',
      type: 'text',
      label: 'Hero breadcrumb (current page name)',
      value: 'Concerts',
      section: 'Hero'
    },
    {
      id: 'concerts_hero_home_crumb',
      type: 'text',
      label: 'Breadcrumb: home link text',
      value: 'Home',
      section: 'Hero'
    },
    {
      id: 'concerts_hero_overline',
      type: 'text',
      label: 'Hero small line above the heading',
      value: 'The Pops Orchestra',
      section: 'Hero'
    },
    {
      id: 'concerts_hero_title',
      type: 'text',
      label: 'Hero heading',
      value: '2026–27 Season Concerts',
      section: 'Hero'
    },
    {
      id: 'concerts_hero_description',
      type: 'textarea',
      label: 'Hero description',
      value: 'Join us for an unforgettable season of live orchestral music in Sarasota and Bradenton.',
      section: 'Hero'
    },
    {
      id: 'concerts_intro_heading',
      type: 'text',
      label: 'Ticket options heading (above the concert list)',
      value: 'Enjoy The Pops Your Way!',
      section: 'Ticket Options'
    },
    {
      id: 'concerts_intro_paragraphs',
      type: 'array',
      label: 'Ticket options wording (one paragraph per line)',
      value: [
        "Whether you're joining us for one unforgettable concert or looking forward to a season filled with music, The Pops Orchestra makes it easy to find the ticket option that's right for you.",
        'Come to one concert or bundle your favorites and save! Choose three concerts and save 5%, or choose four concerts and save 10% with a Pops Flex Package.'
      ],
      section: 'Ticket Options'
    },
    {
      id: 'concerts_intro_button',
      type: 'text',
      label: 'Ticket options button text',
      value: 'Learn More Here',
      section: 'Ticket Options'
    },
    {
      id: 'concerts_intro_button_url',
      type: 'text',
      label:
        'Ticket options button link: the public CueBox packages link, starting with https:// (the button is hidden while this is blank)',
      value: 'https://thepopsorchestra.app.getcuebox.com/o/21NL0B8D/season-subscriptions',
      section: 'Ticket Options',
      optional: true,
      url: true
    },
    {
      id: 'concerts_card_eyebrow',
      type: 'text',
      label: 'Concert card small line above the title (season)',
      value: '2026–27 Season',
      section: 'Concert Cards'
    },
    {
      id: 'concerts_performance_single',
      type: 'text',
      label: 'Performances heading when there is one show',
      value: 'Performance',
      section: 'Concert Cards'
    },
    {
      id: 'concerts_performance_plural',
      type: 'text',
      label: 'Performances heading when there are several shows ({count} is the number of shows)',
      value: '{count} Performances',
      section: 'Concert Cards'
    },
    {
      id: 'concerts_instance_tickets_button',
      type: 'text',
      label: 'Tickets link next to each show date',
      value: 'Tickets',
      section: 'Concert Cards'
    },
    {
      id: 'concerts_buy_button',
      type: 'text',
      label: 'Buy tickets button text',
      value: 'Buy Tickets',
      section: 'Concert Cards'
    },
    {
      id: 'concerts_choose_performance',
      type: 'text',
      label: 'Message when several show dates can be bought',
      value: 'Choose a performance above to buy tickets.',
      section: 'Concert Cards'
    },
    {
      id: 'concerts_status_on_sale',
      type: 'text',
      label: 'Status badge: on sale',
      value: 'On Sale',
      section: 'Status Labels'
    },
    {
      id: 'concerts_status_presale',
      type: 'text',
      label: 'Status badge: presale',
      value: 'Presale',
      section: 'Status Labels'
    },
    {
      id: 'concerts_status_not_on_sale',
      type: 'text',
      label: 'Status badge: not on sale yet',
      value: 'Coming Soon',
      section: 'Status Labels'
    },
    {
      id: 'concerts_status_sold_out',
      type: 'text',
      label: 'Status badge: sold out',
      value: 'Sold Out',
      section: 'Status Labels'
    },
    {
      id: 'concerts_sold_out_note',
      type: 'text',
      label: 'Note under a sold out show date while another show of the same concert is still on sale (leave blank to hide)',
      value: 'This performance is sold out. Please join us for our added performance!',
      section: 'Status Labels',
      optional: true
    },
    {
      id: 'concerts_status_canceled',
      type: 'text',
      label: 'Status badge: canceled',
      value: 'Canceled',
      section: 'Status Labels'
    },
    {
      id: 'concerts_empty_heading',
      type: 'text',
      label: 'Heading when there are no concerts',
      value: 'No concerts found',
      section: 'No Concerts'
    },
    {
      id: 'concerts_empty_message',
      type: 'text',
      label: 'Message when there are no concerts',
      value: 'Concerts will appear here once entered in CueBox',
      section: 'No Concerts'
    },
    {
      id: 'concerts_error_heading',
      type: 'text',
      label: 'Heading when the ticketing system cannot be reached',
      value: "We can't load the concerts right now",
      section: 'No Concerts'
    },
    {
      id: 'concerts_error_message',
      type: 'text',
      label: 'Message when the ticketing system cannot be reached ({phone} is the bottom strip phone number)',
      value: 'Please try again in a few minutes, or call our box office at {phone} and we will be happy to help.',
      section: 'No Concerts'
    },
    {
      id: 'concerts_footer_label',
      type: 'text',
      label: 'Bottom strip season line',
      value: 'The Pops Orchestra · 2026–27 Season',
      section: 'Footer'
    },
    {
      id: 'concerts_footer_home',
      type: 'text',
      label: 'Bottom strip Home link text',
      value: 'Home',
      section: 'Footer'
    },
    {
      id: 'concerts_footer_donate',
      type: 'text',
      label: 'Bottom strip Donate link text',
      value: 'Donate',
      section: 'Footer'
    },
    {
      id: 'concerts_footer_phone',
      type: 'text',
      label: 'Bottom strip phone number',
      value: '941-926-7677',
      section: 'Footer'
    },
    {
      id: 'concerts_soon_eyebrow',
      type: 'text',
      label: 'Coming soon page small line above the heading',
      value: 'The Pops Orchestra',
      section: 'Coming Soon Page'
    },
    {
      id: 'concerts_soon_heading',
      type: 'text',
      label: 'Coming soon page heading',
      value: 'Coming Soon',
      section: 'Coming Soon Page'
    },
    {
      id: 'concerts_soon_message',
      type: 'textarea',
      label: 'Coming soon page message',
      value:
        'Our concerts page is on its way. In the meantime, visit our homepage for the latest news and upcoming performances.',
      section: 'Coming Soon Page'
    },
    {
      id: 'concerts_soon_button',
      type: 'text',
      label: 'Coming soon page button text',
      value: 'Back to Home',
      section: 'Coming Soon Page'
    },
    {
      id: 'concerts_sr_buy_tickets',
      type: 'text',
      label: 'Buy tickets button label for screen readers ({name} is the concert)',
      value: 'Buy tickets for {name}',
      section: 'Screen Reader Text'
    },
    {
      id: 'concerts_sr_buy_tickets_showtime',
      type: 'text',
      label: 'Show date tickets link label for screen readers ({name} is the concert, {date} and {time} the show)',
      value: 'Buy tickets for {name} on {date} at {time}',
      section: 'Screen Reader Text'
    },
    {
      id: 'concerts_sr_new_tab',
      type: 'text',
      label: 'Ticket options button note for screen readers',
      value: '(opens in new tab)',
      section: 'Screen Reader Text'
    },
    {
      id: 'concerts_sr_breadcrumb',
      type: 'text',
      label: 'Breadcrumb trail name for screen readers',
      value: 'Breadcrumb',
      section: 'Screen Reader Text'
    }
  ]
}
