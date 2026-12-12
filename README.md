# LoveToRead

Free classic books for young readers: Anansi stories from the Gold Coast, Aesop's fables, poems and adventures, all from [Project Gutenberg](https://www.gutenberg.org).

**Live:** <https://lovetoread.netlify.app>

- Search, and filter by age (6 to 9, 9 to 12, 12 and up) and kind of book.
- **Read now** opens the book in the browser; **Download (EPUB)** saves it for an e-reader app.
- **I have read it** fills the reader's shelf, kept on their own device only.
- **Suggest a book** sends a suggestion to the Netlify dashboard (Forms), asking for no personal details.

## Adding or changing a book

1. Find the book on gutenberg.org and note its number (`gutenberg.org/ebooks/NUMBER`).
2. Add it to `books.json` (title, author, number, age, kind, a colour and a short reason to read it, in your own words).
3. Run `node scripts/build.mjs` then `node scripts/check.mjs`, and commit `books.json` and `index.html` together. Netlify publishes `main` as it is.

Fonts: Literata and Atkinson Hyperlegible (SIL Open Font License, in `fonts/`). Made by [Felix Freeman Asante](https://ffasante.netlify.app).
