import { useState, useEffect } from "react";
import GameCard from "./components/GameCard";

const LEVELS = ["All", "Easy", "Medium", "Hard"];

function App() {
    const [games, setGames] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [level, setLevel] = useState("All");

    // Loads the games once, after the first render.
    useEffect(() => {
        fetch("data/games.json")
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Could not load the games list.");
                }
                return response.json();
            })
            .then((data) => setGames(data))
            .catch((error) => setError(error.message))
            .finally(() => setLoading(false));
    }, []);

    // The search works with capital and small letters.
    const shownGames = games.filter((game) =>
        game.title.toLowerCase().includes(search.toLowerCase())
        && (level === "All" || game.level === level)
    );

    return (
        <>
            <div className="tools">
                <label htmlFor="finder-search">Search</label>
                <input
                    type="text"
                    id="finder-search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Game title..."
                />
            </div>

            <div className="chips">
                {LEVELS.map((name) => (
                    <button
                        type="button"
                        key={name}
                        className={level === name ? "chip chip-on" : "chip"}
                        onClick={() => setLevel(name)}
                    >
                        {name}
                    </button>
                ))}
            </div>

            {loading && <p className="message">Loading games...</p>}
            {error && <p className="message error">{error}</p>}

            {!loading && !error && <p id="finder-count">{shownGames.length} of {games.length} games</p>}
            {!loading && !error && shownGames.length === 0 && <p>No games match your search.</p>}

            <div className="grid">
                {shownGames.map((game) => (
                    <GameCard key={game.id} game={game} />
                ))}
            </div>
        </>
    );
}

export default App;
