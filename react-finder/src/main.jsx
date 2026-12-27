import { createRoot } from "react-dom/client";
import App from "./App.jsx";

// React puts the App component inside <div id="game-finder"> of finder.html.
createRoot(document.getElementById("game-finder")).render(<App />);
