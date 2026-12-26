// One game, shown with the same card style as the rest of Violet Vault.
function GameCard({ game }) {
    return (
        <article className="card">
            <div className="tile">{game.icon}</div>
            <div className="card-body">
                <h3>{game.title}</h3>
                <p className="tag">
                    {game.genre} <span className={"badge " + game.level}>{game.level}</span>
                </p>
                <p>{game.desc}</p>
                <p className="muted">
                    <small>{game.saves ? "💾 Continues where you left off" : "🔄 Starts a new round each time"}</small>
                </p>
                <a className="btn" href="play.html" onClick={() => localStorage.setItem("vv-game", game.id)}>
                    Play {game.title}
                </a>
            </div>
        </article>
    );
}

export default GameCard;
