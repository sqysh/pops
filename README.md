<p align="center">
  <a href="https://sqysh.com?utm_source=github&utm_medium=referral&utm_campaign=pops">
    <img src="public/sqysh-animated-purple.gif" alt="Sqysh" width="120" />
  </a>
</p>

# The Pops Orchestra

Website and internal management platform for **The Pops Orchestra of Bradenton and Sarasota**.

> Built and maintained by [Sqysh](https://sqysh.com?utm_source=github&utm_medium=referral&utm_campaign=pops).

---

## Local development

There is one database, and it is the live one: `npm run dev` reads and writes real data. Opening
pages writes error logs and form submissions, and anything saved in the admin is saved for real, so
test form submissions and admin edits with that in mind. `scripts/guard-dev-db.js` prints a reminder
whenever the dev server starts against a database that is not on this computer.

To work against a copy instead, point `DATABASE_URL` and `DIRECT_URL` in `.env.local` at a local
Postgres (Next loads `.env.local` over `.env`, and it is never committed), then create the tables with
`npx prisma db push` and add the default wording with `npm run seed:page-content`.

---

## Notice

**This is proprietary software.**

The source is visible for reference only. It is _not_ open source, _not_ licensed for
reuse, and _not_ intended to be cloned, forked, or adapted in whole or in part.

> No permission is granted to copy, modify, distribute, or use this code or any portion
> of it. All rights reserved.

No issue tracker, no contribution process, no support for third-party use.

Copyright © 2026 Sqysh. All rights reserved.

---

## Contact

[greg@sqysh.com](mailto:greg@sqysh.com)
