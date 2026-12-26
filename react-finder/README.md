# Game Finder (React)

The React part of Violet Vault, made with Vite like in Java 12.

- `src/App.jsx` loads `data/games.json` with `fetch` (inside `useEffect`), keeps the search text and level in `useState`, and filters the games.
- `src/components/GameCard.jsx` shows one game, with the data sent through props.

The site page `finder.html` uses the built file `js/react/finder.js`, so the site works without running anything here.

To change the React code:

```
cd react-finder
npm install
npm run dev     (open the address it shows, e.g. http://localhost:5173/)
npm run build   (writes the new js/react/finder.js)
```
