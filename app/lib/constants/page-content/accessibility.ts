export const pageContent = {
  slug: 'accessibility',
  content: [
    {
      id: 'accessibility_heading',
      type: 'text',
      label: 'Page heading',
      value: 'The Pops Orchestra Accessibility Statement',
      section: 'Introduction'
    },
    {
      id: 'accessibility_updated',
      type: 'text',
      label: 'Updated date line',
      value: 'Updated: December 2026.',
      section: 'Introduction'
    },
    {
      id: 'accessibility_intro',
      type: 'textarea',
      label: 'Intro paragraph',
      value:
        "Accessibility is a priority for us. The Pops Orchestra strives to ensure that its services are accessible to people with disabilities. We've invested significantly in resources to help make our website easier to use and more accessible — because we believe everyone has the right to live with dignity, equality, comfort, and independence.",
      section: 'Introduction'
    },
    {
      id: 'accessibility_site_heading',
      type: 'text',
      label: 'Website section heading',
      value: 'Accessibility on ThePopsOrchestra.org',
      section: 'On Our Website'
    },
    {
      id: 'accessibility_site_body',
      type: 'textarea',
      label: 'Website section text',
      value:
        'We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.2 Level AA. Our pages use real headings and page landmarks, every form field has a label, text is kept readable against its background, and the whole site works with a keyboard alone. We check it with automated accessibility testing and by using it with only a keyboard.',
      section: 'On Our Website'
    },
    {
      id: 'accessibility_menu_heading',
      type: 'text',
      label: 'Accessibility menu heading',
      value: 'Using the site with a keyboard',
      section: 'Accessibility Menu'
    },
    {
      id: 'accessibility_menu_body',
      type: 'textarea',
      label: 'Accessibility menu text ({key} marks where the key name is shown)',
      value:
        'Press {key} to move through each page. The first stop on every page is a "Skip to main content" link that jumps past the menu. In the slide-out menu, press Escape to close it. To stop the moving videos and animations, use the pause button in the top bar; the site also follows your device\'s reduce motion setting.',
      section: 'Accessibility Menu'
    },
    {
      id: 'accessibility_menu_key',
      type: 'text',
      label: 'Key name shown in the accessibility menu text',
      value: 'Tab',
      section: 'Accessibility Menu'
    },
    {
      id: 'accessibility_disclaimer_heading',
      type: 'text',
      label: 'Disclaimer heading',
      value: 'Disclaimer',
      section: 'Disclaimer'
    },
    {
      id: 'accessibility_disclaimer_body',
      type: 'textarea',
      label: 'Disclaimer text',
      value:
        "We're always working to improve the accessibility of our site. We believe it's our collective responsibility to provide seamless, accessible experiences to everyone.",
      section: 'Disclaimer'
    },
    {
      id: 'accessibility_disclaimer_items',
      type: 'array',
      label: 'Disclaimer bullet points (one per line)',
      value: [
        'We test ThePopsOrchestra.org with automated accessibility tools and by hand, using a keyboard.',
        'Some content may not yet meet every guideline, such as videos from other sites and older PDF documents. We are working to improve them.',
        "Ticket purchases and donations are completed on our ticketing partner's website, CueBox, which has its own accessibility."
      ],
      section: 'Disclaimer'
    },
    { id: 'accessibility_help_heading', type: 'text', label: 'Help heading', value: 'Here For You', section: 'Help' },
    {
      id: 'accessibility_help_body',
      type: 'textarea',
      label: 'Help text',
      value:
        'If you have difficulty using any part of our site, tell us the page and what happened, and we will help you directly or give you the information another way. Please contact us during business hours.',
      section: 'Help'
    },
    { id: 'accessibility_contact_heading', type: 'text', label: 'Contact heading', value: 'Contact Us', section: 'Contact' },
    { id: 'accessibility_contact_email_label', type: 'text', label: 'Email label', value: 'Email:', section: 'Contact' },
    {
      id: 'accessibility_contact_email',
      type: 'text',
      label: 'Email address shown',
      value: 'info@thepopsorchestra.org',
      section: 'Contact'
    },
    { id: 'accessibility_contact_phone_label', type: 'text', label: 'Phone label', value: 'Phone:', section: 'Contact' },
    {
      id: 'accessibility_contact_phone',
      type: 'text',
      label: 'Phone number shown',
      value: '+1-941-926-7677',
      section: 'Contact'
    },
    {
      id: 'accessibility_sr_disclaimer_list',
      type: 'text',
      label: 'Disclaimer bullet list label',
      value: 'Accessibility disclaimer details',
      section: 'Screen Reader Text'
    },
    {
      id: 'accessibility_sr_phone_link',
      type: 'text',
      label: 'Phone link label',
      value: 'Call us at 1-941-926-7677',
      section: 'Screen Reader Text'
    }
  ]
}
