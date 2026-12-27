# LoveToRead

Free classic books for young readers: Anansi stories from the Gold Coast, Aesop's fables, poems and adventures, all from [Project Gutenberg](https://www.gutenberg.org).

**Live:** <https://lovetoread.netlify.app>

- **The shelf:** tap a book and it opens, with a drawing that draws itself. Today's book changes every day.
- **Read now** opens the book in the browser; **Save it** keeps it for an e-reader app. **I have read it** puts a gold ribbon on the book.
- **Book quizzes:** 4 or 5 questions on each book, a reason after every answer, and up to three stars. Each quiz has its own link to send to a class (`/#quiz-55`).
- **Guess the book** and **Which book next?**
- Search, and filter by age and kind.
- What a reader has read and won stays on their own device. **Suggest a book** goes to the Netlify dashboard (Forms) and asks for no personal details.
- With less motion chosen on the device, nothing moves. Without the script, every book is still a link.

## Adding or changing a book

1. Find the book on gutenberg.org and note its number (`gutenberg.org/ebooks/NUMBER`).
2. Add it to `books.json` (the first line there explains each part) and its questions to `quiz.json`, the right answer first.
3. Add its drawing to `scripts/sketches.py`, then run `python3 scripts/sketches.py > sketches.json` (needs `pip install svgpathtools`).
4. Run `node scripts/build.mjs`, `node scripts/check.mjs` and `node --test tests/site.test.mjs` (the last needs `playwright`).
5. Commit everything together. Netlify publishes `main` as it is. Never edit `index.html`, `data.js` or `books.css` by hand.

Fonts: Literata and Atkinson Hyperlegible (SIL Open Font License, in `fonts/`). Made by [Felix Freeman Asante](https://ffasante.netlify.app).
