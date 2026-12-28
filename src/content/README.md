# Adding to the site

Everything the site says about you lives in this folder. To add something you change a file here, never the design.

| To add | Change |
|---|---|
| A diary entry | a new file in `diary/` |
| A creature | a new file in `bestiary/` |
| A project, or a link to one | `projects.ts` |
| A skill | `skills.ts` |

Everything in this folder is public, on the site and on GitHub. Keep drafts somewhere else.

## A diary entry

Make a file in `diary/`. Its name is up to you: small letters, hyphens and `.md` at the end, such as `why-i-like-pixels.md`.

```
---
title: Why I like pixels
date: 3 January 2027
order: 3
---
The first paragraph.

The second paragraph.
```

The lines between the two `---` are the header. Each holds a field, a colon and a value.

| Field | Needed? | What it does |
|---|---|---|
| `title` | yes | The heading. It may contain colons. |
| `order` | yes | A number. The highest comes first, so give a new entry the next number up. |
| `date` | no | Shown as you write it, such as `3 January 2027`. |
| `emblem` | no | The drawing beside the entry: `scales` or `spider`. There are no others yet, so leave it out until a new one is drawn. |
| `note` | no | A short note in the margin. |
| `surface` | no | `surface: true` also shows the entry on the public page, under "Philosophy & Thoughts". Without it, the entry is only in the diary. |

Below the header, write in Markdown: an empty line between paragraphs, `*italic*`, `**bold**`, `[a link](https://example.com)`.

Keep at least two entries in the diary. With fewer, the site refuses to build.

## A creature

Make a file in `bestiary/` in the same way.

```
---
title: The endless loop
order: 3
habitat: A while statement
caught: 4 January 2027
behavior: Went round and round
remains: One missing line
---
A short story, if there is one.
```

`title` and `order` are needed. Here the lowest `order` comes first, so a new creature with the next number up goes last. `habitat`, `caught`, `behavior` and `remains` can each be left out. They are shown in the order you write them. `date`, `emblem` and `note` work as they do in the diary.

`specimen: true` puts a creature in the display case. One creature has it already, and at least one must, or the site refuses to build. A new creature normally goes without.

## A project

Open `projects.ts` and copy one of the blocks between `{` and `},`. The order in the file is the order on the site.

```ts
{
  slug: "tiny-compiler",
  title: "A tiny compiler",
  summary: "One short sentence for the list.",
  description: "Two or three sentences about what it is and what you did.",
  skills: ["C", "Unit testing"],
  also: ["Algorithms"],
},
```

| Field | Needed? | What it does |
|---|---|---|
| `slug` | yes | The project's name in the web address: small letters and hyphens, different for every project. |
| `title`, `summary`, `description` | yes | The text. |
| `skills` | yes | The main skills, joined on the ring. Spell each exactly as in `families` in `skills.ts`. Name at least two, better three, or there is no shape to draw. |
| `also` | yes | Smaller skills, listed as plain text. Any words. If there are none, write `also: []`. |
| `award` | no | A line above the title, such as `"1st place"`. |
| `featured` | no | `featured: true` for the large ones. Exactly three projects have it, so take it from one before giving it to another. |
| `surface` | no | Other wording for the public page, and the card's place there (`order`, lowest first). Without it, the card uses the text above and goes last. |

The number of projects the site mentions counts itself.

## A link to a project

Add any of these to the project's block:

```ts
code: "https://github.com/cadaverita/tiny-compiler",
demo: "https://example.com/demo",
writeup: "https://example.com/how-i-built-it",
images: ["/projects/tiny-compiler.png"],
```

They show up on the public page as well as in Works. Leave out what does not exist yet. Put pictures in the `public` folder: the file `public/projects/tiny-compiler.png` is written as `/projects/tiny-compiler.png`.

## A skill

`skills.ts` has two places for it.

- **On the ring:** add it at the end of its family's list in `families`, never in the middle, so the other runes keep their shapes. Do this only for a main skill that a project uses.
- **As plain text on About:** add it to `extraSkills`, in the line for its family, or to `otherSkills`. There is no limit here.

The ring holds **28 skills at most**. With more, the runes become too small to tap on a phone, and a test fails to tell you. Some ring skills are used elsewhere on the site, so run the tests after renaming or removing one.

The skills on the public page are a separate list, `surfaceSkills` in `profile.ts`. A skill you add there must also be in `skills.ts`.

## Checking it

```
npm run build
npm test
```

Build first, because some tests read the finished site. If a field is misspelled, an emblem does not exist or a skill is unknown, one of the two stops and says what is wrong. To look at the site while you write, use `npm run dev` and open the address it prints.
