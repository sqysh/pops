# Studio Core Lab

A test bench for Studio's core (`app/lib/studio`). It runs the real code in the browser so you can
see what it does:

- **Blocks**: every block's layouts and fields, with limits, what publishing requires, and when a field appears
- **Save and publish**: edit a page document and watch `parseDocument`, `publishProblems` and
  `readDocument` rerun as you type, with one-click scenarios and **Check all scenarios**
- **Page color**: `accentColors` and the contrast it guarantees

```sh
npm run studio:lab
```

That compiles the current `app/lib/studio/*.ts` files (only import paths change), copies the
installed zod next to them, and serves the lab at http://127.0.0.1:4321. Rerun it after changing
the core. `out/` is build output and is not committed.

The lab is only for reviewing and testing; nothing in it ships with the site. The same rules run
headlessly with `npm run check:studio`.
