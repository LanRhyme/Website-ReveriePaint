# Contributing to the Documentation

The official ReveriePaint documentation is completely open source, so any artist, developer or enthusiastic user can help correct mistakes and add content, with no barrier to entry at all

## Option 1: submit a PR in the browser in 3 steps (recommended)

No Git install and no Node.js development environment needed; you can contribute straight from the web page:

1. **Jump to the source page**: on any documentation page, tap the **Edit this page on GitHub** button in the bottom card or in the right-hand sidebar
2. **Edit the content online**: on the GitHub page that opens, tap the pencil icon (Edit this file) at the top right, edit the Markdown text directly and use the Preview tab to compare the result as you go
3. **Propose the change and open a PR**: write a short change note at the bottom of the page (for example "fix the wording of the Lasso shortcut"), tap **Propose changes**, then tap **Create pull request** to submit; once the maintainers have reviewed it, they merge it and it goes live in one step

## Option 2: edit online with VS Code for the Web

If you need to change several files at once, or make a larger round of formatting adjustments:

- On any documentation page, tap **Open in Web IDE**, or simply press the period key (`.`) on the GitHub repository page
- A full GitHub VS Code for the Web instance starts in your browser right away
- Edit `docs/guide/*.md` in the file tree on the left, then commit the changes in the Source Control panel

## Option 3: local development with live preview

If you prefer to work from a local editor, run the following commands to clone the docs and start the hot-reload server:

```bash
git clone https://github.com/LanRhyme/Website-ReveriePaint.git
cd Website-ReveriePaint
npm install
npm run dev:docs
```

Once the local server is running, visit `http://localhost:5174/docs/` in a browser to preview your changes in real time

## Documentation writing and formatting conventions

To keep the manual professional and clean to read, please observe the following rules when you submit changes:

- **Sentence breaks and punctuation**: never use full-width periods in body paragraphs or list items; use natural line breaks, commas, semicolons or separate list items instead
- **Emoji restriction**: emoji are not allowed in body text or headings; keep the minimal technical-manual style
- **Image standards**: when adding a screenshot of a feature, prefer a clean WebP file placed in the `docs/public/docs/` directory
- **Terminology**: for tool names and menu items, follow the wording already used inside the official app (both the Chinese and the English strings)
