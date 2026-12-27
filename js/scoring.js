/* Violet Vault scoring and leaderboard
   - Vault Points (VP) are earned automatically from activity.
   - Game scores are typed in by the player, because the games cannot send scores to our site.
   The boards show the accounts saved in this browser plus some demo players. */

const POINTS_PER_ACHIEVEMENT = 50;
const POINTS_PER_GAME = 25;
const POINTS_PER_SCORE = 30;

const RANKS = [
    { name: "Rookie", at: 0 },
    { name: "Player", at: 100 },
    { name: "Challenger", at: 300 },
    { name: "Veteran", at: 600 },
    { name: "Elite", at: 1000 },
    { name: "Legend", at: 1600 }
];

// What the number means for each game. Games not listed use "Score".
const UNITS = {
    astray: "Level reached",
    chess: "Wins",
    checkers: "Wins",
    reversi: "Wins",
    "connect-four": "Wins",
    sudoku: "Puzzles solved",
    nonogram: "Puzzles solved",
    "code-breaker": "Codes cracked",
    "particle-clicker": "Data collected",
    clumsybird: "Pipes passed",
    snake: "Length",
    minesweeper: "Games won",
    platformer: "Gold collected"
};

// Placeholder players so the boards are not empty.
const DEMO_PLAYERS = [
    { name: "Arta", points: 720 },
    { name: "Dren", points: 540 },
    { name: "Leart", points: 410 },
    { name: "Era", points: 330 },
    { name: "Blerta", points: 260 }
];

const DEMO_SCORES = [
    { player: "Arta", game: "snake", score: 48 },
    { player: "Dren", game: "breakout", score: 15230 },
    { player: "Blerta", game: "clumsybird", score: 48 },
    { player: "Leart", game: "minesweeper", score: 12 },
    { player: "Era", game: "tetris", score: 31200 },
    { player: "Dren", game: "radiusraid", score: 7400 },
    { player: "Arta", game: "breakout", score: 18900 },
    { player: "Leart", game: "snake", score: 35 },
    { player: "Era", game: "chess", score: 3 },
    { player: "Blerta", game: "solitaire", score: 4200 },
    { player: "Dren", game: "particle-clicker", score: 52000 }
];

function unitFor(game) {
    if (UNITS[game.id] === undefined) {
        return "Score";
    }
    return UNITS[game.id];
}

function points(progress) {
    return progress.unlocked.length * POINTS_PER_ACHIEVEMENT
        + triedGames(progress).length * POINTS_PER_GAME
        + progress.scores.length * POINTS_PER_SCORE;
}

function rankFor(vp) {
    let current = RANKS[0];
    for (const rank of RANKS) {
        if (vp >= rank.at) {
            current = rank;
        }
    }
    return current;
}

function nextRank(vp) {
    return RANKS.find(function (rank) {
        return rank.at > vp;
    });
}

function bestScore(progress, gameId) {
    return progress.scores.find(function (entry) {
        return entry.game === gameId;
    });
}

// Every account saved in this browser, with its progress.
function allPlayers() {
    const me = currentUser();
    const players = [];
    for (const user of loadUsers()) {
        const isMe = me !== null && me.email === user.email;
        let progress = readData("vv-progress-" + user.email, newProgress());
        if (isMe) {
            progress = loadProgress();
        }
        players.push({ name: user.name, progress: progress, me: isMe });
    }
    return players;
}

function overallRows() {
    const rows = [];
    for (const demo of DEMO_PLAYERS) {
        rows.push({ name: demo.name, points: demo.points, demo: true, me: false });
    }
    for (const player of allPlayers()) {
        rows.push({ name: player.name, points: points(player.progress), demo: false, me: player.me });
    }
    return sortList(rows, "points", true);
}

function gameRows(gameId) {
    const rows = [];
    for (const demo of DEMO_SCORES) {
        if (demo.game === gameId) {
            rows.push({ name: demo.player, score: demo.score, demo: true, me: false });
        }
    }
    for (const player of allPlayers()) {
        const best = bestScore(player.progress, gameId);
        if (best !== undefined) {
            rows.push({ name: player.name, score: best.score, demo: false, me: player.me });
        }
    }
    return sortList(rows, "score", true);
}

// Position of the logged-in player in a list of rows (1 = first), or 0.
function myPosition(rows) {
    for (let i = 0; i < rows.length; i++) {
        if (rows[i].me) {
            return i + 1;
        }
    }
    return 0;
}

function medal(index) {
    if (index === 0) {
        return "🥇";
    } else if (index === 1) {
        return "🥈";
    } else if (index === 2) {
        return "🥉";
    }
    return index + 1;
}

/* ---------- Play page: "Post your score" ---------- */

function setupScorePanel() {
    const game = currentGame();
    $("#score-label").text(unitFor(game));

    $("#see-board").on("click", function () {
        localStorage.setItem("vv-board-game", game.id);
    });

    function drawPanel() {
        if (currentUser() === null) {
            $("#score-form").hide();
            $("#score-guest").show();
            return;
        }
        $("#score-guest").hide();
        $("#score-form").show();

        const best = bestScore(loadProgress(), game.id);
        if (best === undefined) {
            $("#score-best").text(game.title + " cannot send scores to us, so type your result in when you finish. No score posted yet.");
        } else {
            const position = myPosition(gameRows(game.id));
            $("#score-best").text(game.title + " cannot send scores to us, so type your result in when you finish. Your best: " + best.score + " (rank #" + position + ").");
        }
    }

    // The input has type="number", min, max and required, so the browser checks it before submit.
    $("#score-form").on("submit", function (event) {
        event.preventDefault();
        // .val() gives text ("100"), and text compares letter by letter ("100" < "60"), so it becomes a number first.
        const score = Number($("#score-input").val());

        const progress = loadProgress();
        const best = bestScore(progress, game.id);
        let message = "";
        if (best === undefined) {
            progress.scores.push({ game: game.id, score: score });
            message = "New personal best: " + score + ".";
        } else if (score > best.score) {
            best.score = score;
            message = "New personal best: " + score + ".";
        } else {
            message = "Saved, but your best is still higher.";
        }
        saveProgress(progress);

        const position = myPosition(gameRows(game.id));
        $("#score-message").text(message + " You are #" + position + " on this board.");
        this.reset();
        drawPanel();
    });

    drawPanel();
}

/* ---------- Leaderboard page ---------- */

// Adds one table row. Names typed by players are added with textContent, never as HTML.
function addRow(cells, isMe) {
    const row = document.createElement("tr");
    if (isMe) {
        row.classList.add("me");
    }
    for (const text of cells) {
        const cell = document.createElement("td");
        cell.textContent = text;
        row.appendChild(cell);
    }
    document.querySelector("#board-rows").appendChild(row);
}

function playerLabel(row) {
    if (row.me) {
        return row.name + " (You)";
    } else if (row.demo) {
        return row.name + " (Demo)";
    }
    return row.name;
}

function setupScoresPage() {
    const progress = loadProgress();
    progress.visitedScores = true;
    saveProgress(progress);

    let view = "overall";

    for (const game of GAMES) {
        $("#board-game").append(`<option value="${game.id}">${game.title}</option>`);
    }

    // A "See leaderboard" link on the Play page opens the board of that game.
    const chosen = localStorage.getItem("vv-board-game");
    if (chosen !== null && findGame(chosen) !== undefined) {
        view = "game";
        $("#board-game").val(chosen);
        localStorage.removeItem("vv-board-game");
    }

    function drawStanding() {
        if (currentUser() === null) {
            $("#standing-user").hide();
            $("#standing-guest").show();
            return;
        }
        $("#standing-guest").hide();
        $("#standing-user").show();

        const vp = points(loadProgress());
        const rank = rankFor(vp);
        const next = nextRank(vp);
        $("#my-points").text(vp + " VP");
        $("#my-rank").text(rank.name + ", #" + myPosition(overallRows()) + " overall");
        if (next === undefined) {
            $("#rank-bar").css("width", "100%");
            $("#rank-next").text("Top rank reached");
        } else {
            $("#rank-bar").css("width", ((vp - rank.at) / (next.at - rank.at) * 100) + "%");
            $("#rank-next").text((next.at - vp) + " VP to " + next.name);
        }
    }

    function drawBoard() {
        drawStanding();
        $("#board-rows").empty();
        $("#tabs .chip").removeClass("chip-on");

        if (view === "overall") {
            $("#tab-overall").addClass("chip-on");
            $("#game-bar").hide();
            $("#board-title").text("Overall ranking by Vault Points");
            $("#board-head").html("<tr><th>Rank</th><th>Player</th><th>Title</th><th>Vault Points</th></tr>");

            const rows = overallRows();
            for (let i = 0; i < rows.length; i++) {
                addRow([medal(i), playerLabel(rows[i]), rankFor(rows[i].points).name, rows[i].points], rows[i].me);
            }
            $("#board-summary").text(rows.length + " players.");
        } else {
            $("#tab-game").addClass("chip-on");
            $("#game-bar").show();
            const game = findGame($("#board-game").val());
            $("#board-title").text("Best " + unitFor(game) + " per player: " + game.title);
            $("#board-head").html(`<tr><th>Rank</th><th>Player</th><th>${unitFor(game)}</th></tr>`);

            const rows = gameRows(game.id);
            for (let i = 0; i < rows.length; i++) {
                addRow([medal(i), playerLabel(rows[i]), rows[i].score], rows[i].me);
            }
            if (rows.length === 0) {
                $("#board-summary").text("No scores yet. Play " + game.title + " and post the first one.");
            } else {
                $("#board-summary").text(rows.length + " players, top result " + rows[0].score + ".");
            }
        }
    }

    $("#tab-overall").on("click", function () {
        view = "overall";
        drawBoard();
    });
    $("#tab-game").on("click", function () {
        view = "game";
        drawBoard();
    });
    $("#board-game").on("change", drawBoard);

    drawBoard();
}

/* ---------- Start ---------- */

// Called from app.js after the games list is loaded.
function startScoringPages() {
    const page = $("body").attr("id");
    if (page === "play") {
        setupScorePanel();
    } else if (page === "scores") {
        setupScoresPage();
    }
}
