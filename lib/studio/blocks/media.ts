import { defineBlock, isLive, isTyped, liveNote, sourceGroup } from '../define.ts'
import { eyebrow, intro, optionalHeading } from './shared.ts'

/* Photos and video. */

export const video = defineBlock({
  type: 'video',
  name: 'Video',
  blurb: 'YouTube videos as one player, a player with a list, or a grid.',
  variants: [{ key: 'layout', label: 'Layout', options: [['gallery', 'Player and list'], ['single', 'One video'], ['grid', 'Grid']] }],
  fields: [
    eyebrow,
    optionalHeading(),
    intro,
    {
      key: 'videos', kind: 'list', label: 'Videos', itemLabel: 'Video', min: 1, max: 16,
      itemFields: [
        { key: 'url', kind: 'youtube', label: 'YouTube link' },
        { key: 'title', kind: 'text', label: 'Title', max: 80, placeholder: 'Video title' }
      ]
    }
  ]
})

export const photoGrid = defineBlock({
  type: 'photoGrid',
  name: 'Photo grid',
  blurb: 'A gallery of photos with optional captions. Visitors can click to enlarge.',
  live: 'Media gallery',
  variants: [
    { key: 'layout', label: 'Layout', options: [['mosaic', 'Mosaic'], ['four', '4 across'], ['three', '3 across'], ['two', '2 across']] },
    sourceGroup('Media gallery')
  ],
  fields: [
    liveNote('Media gallery', isLive),
    optionalHeading(),
    intro,
    {
      key: 'photos', kind: 'list', label: 'Photos', itemLabel: 'Photo', min: 2, max: 24, library: 'photos', when: isTyped,
      itemFields: [
        { key: 'image', kind: 'image', label: 'Photo' },
        { key: 'caption', kind: 'text', label: 'Caption', max: 90, optional: true, placeholder: 'Caption (optional)' }
      ]
    }
  ]
})
