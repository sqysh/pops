# Studio prototype

The Phase 1 browser prototype of Studio, the block page builder that replaces Admin > Page Content.
It is the reference design for the blocks, the editor and the artistic touches. Nothing here ships
with the site.

- `app.jsx`: the whole prototype (block registry, editor, sample data), written as plain JSX for React 18 from a CDN
- `template.html`: page shell and all styles, including the site theme tokens
- `build.mjs`: compiles `app.jsx` with the repo's TypeScript and writes `block-editor.html`

## Build and open

```sh
node docs/page-builder-prototype/build.mjs
ffmpeg -i public/videos/bubbles.mp4 -t 12 -an -vf "crop=1440:810,scale=1280:720,fps=24" \
  -c:v libx264 -crf 30 -pix_fmt yuv420p -movflags +faststart docs/page-builder-prototype/media/bubbles.mp4
open docs/page-builder-prototype/block-editor.html
```

The ffmpeg step is only needed for the Event hero's background video; everything else works without it.
`block-editor.html` and `media/bubbles.mp4` are build output and are not committed.

The published version lives at https://claude.ai/artifact/1e5vu6TfCsMjRXE6Gd99Jk
