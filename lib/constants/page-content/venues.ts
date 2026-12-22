export const pageContent = {
  slug: 'venues',
  content: [
    { id: 'venues_hero_home_crumb', type: 'text', label: 'Breadcrumb home link text', section: 'Hero', value: 'Home' },
    { id: 'venues_hero_breadcrumb', type: 'text', label: 'Breadcrumb page name', section: 'Hero', value: 'Venues' },
    {
      id: 'venues_hero_eyebrow',
      type: 'text',
      label: 'Hero small line above the heading',
      section: 'Hero',
      value: 'The Pops Orchestra'
    },
    { id: 'venues_hero_heading', type: 'text', label: 'Hero heading', section: 'Hero', value: 'Venues' },
    {
      id: 'venues_hero_description',
      type: 'textarea',
      label: 'Hero text under the heading',
      section: 'Hero',
      value:
        'Where the music happens. Get directions, parking, and seating details for each of the venues hosting our 2026–27 season.',
      optional: true
    },
    {
      id: 'venues_capacity',
      type: 'text',
      label: 'Seat count over the venue photo ({capacity} is the number of seats)',
      section: 'Venue Details',
      value: '{capacity} seats'
    },
    {
      id: 'venues_detail_accessibility',
      type: 'text',
      label: 'Accessibility label',
      section: 'Venue Details',
      value: 'Accessibility'
    },
    {
      id: 'venues_detail_immersive',
      type: 'text',
      label: 'Immersive environment label',
      section: 'Venue Details',
      value: 'Immersive Environment'
    },
    { id: 'venues_detail_parking', type: 'text', label: 'Parking label', section: 'Venue Details', value: 'Parking' },
    { id: 'venues_detail_address', type: 'text', label: 'Address label', section: 'Venue Details', value: 'Address' },
    {
      id: 'venues_seating_heading',
      type: 'text',
      label: 'Seating chart heading',
      section: 'Seating Chart',
      value: 'Seating Chart'
    },
    {
      id: 'venues_riverview_floor',
      type: 'text',
      label: 'Riverview: first floor map heading',
      section: 'Seating Chart',
      value: 'First Floor'
    },
    {
      id: 'venues_riverview_balcony',
      type: 'text',
      label: 'Riverview: balcony map heading',
      section: 'Seating Chart',
      value: 'Balcony'
    },
    { id: 'venues_neel_first', type: 'text', label: 'Neel: first map heading', section: 'Seating Chart', value: 'First Half' },
    { id: 'venues_neel_second', type: 'text', label: 'Neel: second map heading', section: 'Seating Chart', value: 'Second Half' },
    {
      id: 'venues_opera_mezz',
      type: 'text',
      label: 'Opera House: mezzanine map heading',
      section: 'Seating Chart',
      value: 'Mezzanine & Balcony'
    },
    {
      id: 'venues_opera_main',
      type: 'text',
      label: 'Opera House: main floor map heading',
      section: 'Seating Chart',
      value: 'Main Floor'
    },
    { id: 'venues_parrish_main', type: 'text', label: 'Parrish: map heading', section: 'Seating Chart', value: 'Main Floor' },
    {
      id: 'venues_seat_info_empty',
      type: 'text',
      label: 'Hint under each map',
      section: 'Seating Chart',
      value: 'Tap a seat to see details'
    },
    {
      id: 'venues_seat_list_summary',
      type: 'text',
      label: 'Button under a map that opens the seats as a text list',
      section: 'Seating Chart',
      value: 'List the seats as text'
    },
    {
      id: 'venues_seat_list_row',
      type: 'text',
      label: 'Seat list: start of each row ({row} is the row letter)',
      section: 'Seating Chart',
      value: 'Row {row}:'
    },
    {
      id: 'venues_seat_list_seats',
      type: 'text',
      label: 'Seat list: seats at one price ({seats} are the seat numbers, {level} the pricing level)',
      section: 'Seating Chart',
      value: 'seats {seats}, {level}'
    },
    {
      id: 'venues_floor_label',
      type: 'text',
      label: 'Venue tabs: name for the floor buttons, for screen readers',
      section: 'Seating Chart',
      value: 'Floor'
    },
    { id: 'venues_seatmap_stage', type: 'text', label: 'Map: the stage', section: 'Seat Maps', value: 'Stage' },
    {
      id: 'venues_seatmap_tier_general',
      type: 'text',
      label: 'Map key: general pricing',
      section: 'Seat Maps',
      value: 'General pricing'
    },
    {
      id: 'venues_seatmap_tier_premium',
      type: 'text',
      label: 'Map key: premium pricing',
      section: 'Seat Maps',
      value: 'Premium pricing'
    },
    {
      id: 'venues_seatmap_tier_ultra',
      type: 'text',
      label: 'Map key: ultra pricing',
      section: 'Seat Maps',
      value: 'Ultra pricing'
    },
    {
      id: 'venues_seatmap_tier_wheelchair',
      type: 'text',
      label: 'Map key: accessible seating',
      section: 'Seat Maps',
      value: 'Accessible seating'
    },
    {
      id: 'venues_seatmap_tooltip',
      type: 'text',
      label: 'Seat pop-up ({row} and {seat} are filled in)',
      section: 'Seat Maps',
      value: 'Row {row} · Seat {seat}'
    },
    {
      id: 'venues_seatmap_box',
      type: 'text',
      label: 'Box name on the map, in the seat pop-up and the seat list ({box} is the box number)',
      section: 'Seat Maps',
      value: 'Box {box}'
    },
    {
      id: 'venues_image_alt',
      type: 'text',
      label: 'Venue photo description ({name} is the venue name)',
      section: 'Image Descriptions',
      value: '{name} performance hall'
    },
    {
      id: 'venues_sr_breadcrumb',
      type: 'text',
      label: 'Breadcrumb trail label',
      section: 'Screen Reader Text',
      value: 'Breadcrumb'
    },
    { id: 'venues_sr_list', type: 'text', label: 'Venue list label', section: 'Screen Reader Text', value: 'Performance venues' }
  ]
}
