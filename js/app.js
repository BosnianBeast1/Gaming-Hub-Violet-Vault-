/* Violet Vault - main script
   Games data, Local Storage, menu, achievements and the pages:
   Home, Games, Play, Saved, Achievements and Contact. */

const LEVELS = ["Easy", "Medium", "Hard"];

// The games list is in data/games.json (each game folder in games/ keeps its LICENSE).
// It is loaded with fetch when the page opens, see "Start" at the end of this file.
// saves: true means the game saves itself in this browser, so it continues where you left off.
let GAMES = [];

/* ---------- Local Storage ---------- */

// Reads an Array or Object saved as JSON. Returns emptyValue when nothing is saved.
function readData(key, emptyValue) {
    const saved = localStorage.getItem(key);
    if (saved === null) {
        return emptyValue;
    }
    return JSON.parse(saved);
}

function writeData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

/* ---------- Games ---------- */

function findGame(id) {
    return GAMES.find(function (game) {
        return game.id === id;
    });
}

// The game chosen with a "Play" link is saved in Local Storage before play.html opens.
function chooseGame(id) {
    localStorage.setItem("vv-game", id);
}

function currentGame() {
    const game = findGame(localStorage.getItem("vv-game"));
    if (game === undefined) {
        return GAMES[0];
    }
    return game;
}

// Counts how many different values a field has, for example how many genres.
function countDifferent(list, field) {
    const seen = [];
    for (const item of list) {
        if (!seen.includes(item[field])) {
            seen.push(item[field]);
        }
    }
    return seen.length;
}

// Sorts a list by a field without changing the original list.
// highestFirst = true: Z to A or biggest number first.
function sortList(list, field, highestFirst) {
    const rest = list.slice(0, list.length);
    const sorted = [];
    while (rest.length > 0) {
        let best = 0;
        for (let i = 1; i < rest.length; i++) {
            if (highestFirst && rest[i][field] > rest[best][field]) {
                best = i;
            }
            if (!highestFirst && rest[i][field] < rest[best][field]) {
                best = i;
            }
        }
        sorted.push(rest[best]);
        rest.splice(best, 1);
    }
    return sorted;
}

/* ---------- Progress (one per account, or one for guests) ---------- */

function progressKey() {
    const user = currentUser();
    if (user === null) {
        return "vv-progress-guest";
    }
    return "vv-progress-" + user.email;
}

function newProgress() {
    return {
        plays: 0,
        played: [],
        favs: [],
        sessions: [],
        scores: [],
        unlocked: [],
        visitedScores: false,
        sentMessage: false
    };
}

function loadProgress() {
    return readData(progressKey(), newProgress());
}

function triedGames(progress) {
    const list = [];
    for (const id of progress.played) {
        const game = findGame(id);
        if (game !== undefined) {
            list.push(game);
        }
    }
    return list;
}

/* ---------- Achievements ---------- */

// How many games have this value in this field, for example countIn("level", "Hard").
function countIn(field, value) {
    return GAMES.filter((game) => game[field] === value).length;
}

// The goals use GAMES, so the list is made after the games are loaded.
let ACHIEVEMENTS = [];

function makeAchievements() {
    return [
    { id: "first", icon: "🎮", title: "Press Start", desc: "Start your first game.", goal: 1, type: "plays" },
    { id: "warmup", icon: "🔥", title: "Warming Up", desc: "Start 10 games.", goal: 10, type: "plays" },
    { id: "regular", icon: "🔁", title: "Regular", desc: "Start 25 games.", goal: 25, type: "plays" },
    { id: "marathon", icon: "🏃", title: "Marathon", desc: "Start 50 games.", goal: 50, type: "plays" },
    { id: "explorer", icon: "🧭", title: "Explorer", desc: "Try 5 different games.", goal: 5, type: "tried" },
    { id: "curious", icon: "🔍", title: "Curious", desc: "Try 10 different games.", goal: 10, type: "tried" },
    { id: "collector", icon: "📚", title: "Collector", desc: "Try 15 different games.", goal: 15, type: "tried" },
    { id: "vault", icon: "🗝️", title: "Vault Master", desc: "Try every game in the vault.", goal: GAMES.length, type: "tried" },
    { id: "genres", icon: "🎨", title: "Genre Hopper", desc: "Play a game from every genre.", goal: countDifferent(GAMES, "genre"), type: "genres" },
    { id: "levels", icon: "📈", title: "Level Climber", desc: "Play an Easy, a Medium and a Hard game.", goal: LEVELS.length, type: "levels" },
    { id: "easy", icon: "🌱", title: "Easy Going", desc: "Try every Easy game.", goal: countIn("level", "Easy"), type: "level", level: "Easy" },
    { id: "medium", icon: "⚖️", title: "Middle Ground", desc: "Try every Medium game.", goal: countIn("level", "Medium"), type: "level", level: "Medium" },
    { id: "hard", icon: "💀", title: "No Fear", desc: "Try every Hard game.", goal: countIn("level", "Hard"), type: "level", level: "Hard" },
    { id: "puzzles", icon: "🧠", title: "Puzzle Lover", desc: "Try 5 Puzzle games.", goal: 5, type: "genre", genre: "Puzzle" },
    { id: "board", icon: "♟️", title: "Board Master", desc: "Try every Board game.", goal: countIn("genre", "Board"), type: "genre", genre: "Board" },
    { id: "arcade", icon: "🕹️", title: "Arcade Kid", desc: "Try every Arcade game.", goal: countIn("genre", "Arcade"), type: "genre", genre: "Arcade" },
    { id: "fan", icon: "💜", title: "Fan Club", desc: "Add 3 games to your favorites.", goal: 3, type: "favs" },
    { id: "bigfan", icon: "💖", title: "Big Fan", desc: "Add 10 games to your favorites.", goal: 10, type: "favs" },
    { id: "saver", icon: "💾", title: "Bookmark", desc: "Save a game session.", goal: 1, type: "sessions" },
    { id: "timekeeper", icon: "🗂️", title: "Time Keeper", desc: "Save sessions in 5 different games.", goal: 5, type: "sessions" },
    { id: "scorer", icon: "🏁", title: "On the Board", desc: "Post your first score.", goal: 1, type: "scores" },
    { id: "allround", icon: "🏆", title: "All-Rounder", desc: "Post scores in 3 different games.", goal: 3, type: "scores" },
    { id: "hunter", icon: "🎯", title: "Score Hunter", desc: "Post scores in 10 different games.", goal: 10, type: "scores" },
    { id: "highscore", icon: "💯", title: "High Roller", desc: "Post a score of 10,000 or more.", goal: 10000, type: "best" },
    { id: "challenger", icon: "⭐", title: "Rising Star", desc: "Reach the Challenger rank (300 VP).", goal: 300, type: "points" },
    { id: "big", icon: "🖥️", title: "Big Screen", desc: "Play a game in fullscreen.", goal: 1, type: "flag", flag: "usedFullscreen" },
    { id: "searcher", icon: "🔎", title: "Searcher", desc: "Search for a game by its title.", goal: 1, type: "flag", flag: "usedSearch" },
    { id: "scout", icon: "📊", title: "Scout", desc: "Check the leaderboard.", goal: 1, type: "flag", flag: "visitedScores" },
    { id: "hello", icon: "✉️", title: "Say Hi", desc: "Send us a message.", goal: 1, type: "flag", flag: "sentMessage" },
    { id: "member", icon: "🪪", title: "Member", desc: "Create an account or log in.", goal: 1, type: "member" }
    ];
}

function achievementValue(achievement, progress) {
    const type = achievement.type;
    if (type === "plays") {
        return progress.plays;
    } else if (type === "tried") {
        return triedGames(progress).length;
    } else if (type === "genres") {
        return countDifferent(triedGames(progress), "genre");
    } else if (type === "levels") {
        return countDifferent(triedGames(progress), "level");
    } else if (type === "level") {
        return triedGames(progress).filter((game) => game.level === achievement.level).length;
    } else if (type === "genre") {
        return triedGames(progress).filter((game) => game.genre === achievement.genre).length;
    } else if (type === "favs") {
        return progress.favs.length;
    } else if (type === "sessions") {
        return progress.sessions.length;
    } else if (type === "scores") {
        return progress.scores.length;
    } else if (type === "best") {
        let best = 0;
        for (const entry of progress.scores) {
            if (entry.score > best) {
                best = entry.score;
            }
        }
        return best;
    } else if (type === "points") {
        return points(progress);
    } else if (type === "flag") {
        return progress[achievement.flag] === true ? 1 : 0;
    } else if (type === "member") {
        return currentUser() !== null ? 1 : 0;
    }
    return 0;
}

// Saves the progress and shows a notice for every new achievement.
function saveProgress(progress) {
    let unlockedText = "";
    for (const achievement of ACHIEVEMENTS) {
        const done = achievementValue(achievement, progress) >= achievement.goal;
        if (done && !progress.unlocked.includes(achievement.id)) {
            progress.unlocked.push(achievement.id);
            if (unlockedText !== "") {
                unlockedText = unlockedText + ", ";
            }
            unlockedText = unlockedText + achievement.icon + " " + achievement.title;
        }
    }
    writeData(progressKey(), progress);
    if (unlockedText !== "") {
        showNotice("Achievement unlocked: " + unlockedText);
    }
}

/* ---------- Notice box (bottom right) ---------- */

function showNotice(text) {
    $("#notice-text").text(text);
    $("#notice").fadeIn(300);
}

/* ---------- Game cards ---------- */

// prefix keeps the ids unique when the same game is shown twice on one page.
function gameCard(game, prefix) {
    let favClass = "fav";
    if (loadProgress().favs.includes(game.id)) {
        favClass = "fav fav-on";
    }
    return `
        <article class="card">
            <div class="tile">${game.icon}</div>
            <button type="button" class="${favClass}" id="${prefix}-fav-${game.id}">♥</button>
            <div class="card-body">
                <h3>${game.title}</h3>
                <p class="tag">${game.genre} <span class="badge ${game.level}">${game.level}</span></p>
                <p>${game.desc}</p>
                <p class="muted"><small>${game.saves ? "💾 Continues where you left off" : "🔄 Starts a new round each time"}</small></p>
                <a class="btn" href="play.html" id="${prefix}-play-${game.id}">Play ${game.title}</a>
            </div>
        </article>`;
}

function showGames(list, container, prefix) {
    $(container).empty();
    for (const game of list) {
        $(container).append(gameCard(game, prefix));
        $("#" + prefix + "-play-" + game.id).on("click", function () {
            chooseGame(game.id);
        });
        $("#" + prefix + "-fav-" + game.id).on("click", function () {
            toggleFavorite(game);
            $(this).toggleClass("fav-on");
        });
    }
}

function toggleFavorite(game) {
    const progress = loadProgress();
    if (progress.favs.includes(game.id)) {
        progress.favs = progress.favs.filter(function (id) {
            return id !== game.id;
        });
        showNotice(game.title + " removed from favorites.");
    } else {
        progress.favs.push(game.id);
        showNotice("♥ " + game.title + " added to favorites.");
    }
    saveProgress(progress);
}

/* ---------- Home ---------- */

function setupHomePage() {
    const featured = GAMES.find(function (game) {
        return game.featured === true;
    });
    $("#featured-icon").text(featured.icon);
    $("#featured-name").text(featured.title);
    $("#featured-desc").text(featured.desc);
    $("#featured-link").on("click", function () {
        chooseGame(featured.id);
    });

    $("#stat-games").text(GAMES.length);
    $("#stat-genres").text(countDifferent(GAMES, "genre"));
    $("#stat-levels").text(LEVELS.length);

    showGames(GAMES.slice(0, 3), "#popular", "popular");
    $("#popular").hide();
    $("#popular").fadeIn(600);
}

/* ---------- Games ---------- */

function setupGamesPage() {
    let genre = "All";

    const genres = ["All"];
    for (const game of GAMES) {
        if (!genres.includes(game.genre)) {
            genres.push(game.genre);
        }
    }

    for (const name of genres) {
        $("#genres").append(`<button type="button" class="chip" id="genre-${name}">${name}</button>`);
        $("#genre-" + name).on("click", function () {
            genre = name;
            $("#genres .chip").removeClass("chip-on");
            $(this).addClass("chip-on");
            drawGames();
        });
    }
    $("#genre-All").addClass("chip-on");

    function drawGames() {
        const level = $("#level").val();
        const sort = $("#sort").val();
        const search = $("#search").val().toLowerCase();

        let list = GAMES.filter(function (game) {
            return (genre === "All" || game.genre === genre) && (level === "All" || game.level === level)
                && game.title.toLowerCase().includes(search);
        });

        if (sort === "za") {
            list = sortList(list, "title", true);
        } else {
            list = sortList(list, "title", false);
        }

        $("#game-list").empty();
        if (list.length === 0) {
            $("#game-list").append("<p>No games match. Try another name, genre or level.</p>");
        } else if (sort === "level") {
            for (const levelName of LEVELS) {
                const inLevel = list.filter(function (game) {
                    return game.level === levelName;
                });
                if (inLevel.length > 0) {
                    $("#game-list").append(`<h2><span class="badge ${levelName}">${levelName}</span> ${inLevel.length} games</h2>`);
                    $("#game-list").append(`<div class="grid" id="group-${levelName}"></div>`);
                    showGames(inLevel, "#group-" + levelName, "games");
                }
            }
        } else {
            $("#game-list").append(`<div class="grid" id="group-all"></div>`);
            showGames(list, "#group-all", "games");
        }

        $("#count").text(list.length + " of " + GAMES.length + " games");
    }

    $("#level").on("change", drawGames);
    $("#sort").on("change", drawGames);
    $("#search").on("input", function () {
        drawGames();
        const progress = loadProgress();
        if (progress.usedSearch !== true && $("#search").val() !== "") {
            progress.usedSearch = true;
            saveProgress(progress);
        }
    });
    drawGames();
}

/* ---------- Play ---------- */

function setupPlayPage() {
    const game = currentGame();

    $("#game-title").text(game.title);
    $("#game-credit").text(game.credit);
    $("#game-level").text(game.level);
    $("#game-level").addClass(game.level);
    $("#game-frame").attr("src", game.url);

    $("#reload").on("click", function () {
        $("#game-frame").attr("src", game.url);
    });

    if (game.saves) {
        $("#save-info").text("💾 This game saves itself in this browser. Save the session and open it from Saved to continue where you left off.");
    } else {
        $("#save-info").text("🔄 This game has no save of its own, so a saved session starts a new round.");
    }

    // Fullscreen: the class stage-full makes the game cover the whole window.
    $("#fullscreen").on("click", function () {
        $("#stage").addClass("stage-full");
        $("#exit-full").show();
        const progress = loadProgress();
        progress.usedFullscreen = true;
        saveProgress(progress);
    });
    $("#exit-full").on("click", function () {
        $("#stage").removeClass("stage-full");
        $("#exit-full").hide();
    });

    if (loadProgress().favs.includes(game.id)) {
        $("#fav-button").addClass("btn-on");
    }
    $("#fav-button").on("click", function () {
        toggleFavorite(game);
        $("#fav-button").toggleClass("btn-on");
    });

    $("#save-session").on("click", function () {
        if (game.saves) {
            showNotice("Session saved. Open it from Saved to continue where you left off.");
        } else {
            showNotice("Session saved. This game starts a new round when you open it again.");
        }
        const progress = loadProgress();
        progress.sessions = progress.sessions.filter(function (id) {
            return id !== game.id;
        });
        progress.sessions.splice(0, 0, game.id);
        saveProgress(progress);
    });

    const others = GAMES.filter(function (other) {
        return other.id !== game.id;
    });
    for (const other of others) {
        $("#more").append(`<a class="chip" href="play.html" id="more-${other.id}">${other.icon} ${other.title}</a>`);
        $("#more-" + other.id).on("click", function () {
            chooseGame(other.id);
        });
    }

    // Count this visit as a play.
    const progress = loadProgress();
    progress.plays++;
    if (!progress.played.includes(game.id)) {
        progress.played.push(game.id);
    }
    saveProgress(progress);
    addRecent(game.id);
}

/* ---------- Favorites ---------- */

function setupFavoritesPage() {
    function drawFavorites() {
        const progress = loadProgress();

        const favorites = [];
        for (const id of progress.favs) {
            const game = findGame(id);
            if (game !== undefined) {
                favorites.push(game);
            }
        }
        $("#fav-count").text("(" + favorites.length + ")");
        if (favorites.length === 0) {
            $("#saved-favorites").html("<p class=\"muted\">No favorites yet. Press ♥ on any game to add it here.</p>");
        } else {
            showGames(favorites, "#saved-favorites", "saved");
            for (const game of favorites) {
                $("#saved-fav-" + game.id).on("click", drawFavorites);
            }
        }
    }

    drawFavorites();
}

/* ---------- Saved sessions ---------- */

function setupSavedPage() {
    function drawSaved() {
        const progress = loadProgress();

        $("#saved-sessions").empty();
        let count = 0;
        for (const id of progress.sessions) {
            const game = findGame(id);
            if (game !== undefined) {
                count++;
                $("#saved-sessions").append(`
                    <article class="card">
                        <div class="tile">${game.icon}</div>
                        <div class="card-body">
                            <h3>${game.title}</h3>
                            <p class="tag">${game.genre} <span class="badge ${game.level}">${game.level}</span></p>
                            <p class="muted"><small>${game.saves ? "💾 Picks up where you left off" : "🔄 This game starts a new round"}</small></p>
                            <a class="btn" href="play.html" id="session-play-${game.id}">${game.saves ? "Continue" : "Play"} ${game.title}</a>
                            <button type="button" class="btn ghost" id="session-remove-${game.id}">Remove</button>
                        </div>
                    </article>`);
                $("#session-play-" + game.id).on("click", function () {
                    chooseGame(game.id);
                });
                $("#session-remove-" + game.id).on("click", function () {
                    const saved = loadProgress();
                    saved.sessions = saved.sessions.filter(function (sessionId) {
                        return sessionId !== game.id;
                    });
                    saveProgress(saved);
                    showNotice("Session removed.");
                    drawSaved();
                });
            }
        }
        $("#session-count").text("(" + count + ")");
        if (count === 0) {
            $("#saved-sessions").html("<p class=\"muted\">No saved sessions yet. Press \"Save session\" while you play.</p>");
        }
    }

    drawSaved();
}

/* ---------- Achievements ---------- */

function setupAchievementsPage() {
    let show = "all";

    function drawAchievements() {
        const progress = loadProgress();
        saveProgress(progress);

        $("#ach-done").text(progress.unlocked.length + "/" + ACHIEVEMENTS.length);
        $("#ach-tried").text(triedGames(progress).length + "/" + GAMES.length);
        $("#ach-plays").text(progress.plays);
        $("#ach-bar").css("width", (progress.unlocked.length / ACHIEVEMENTS.length * 100) + "%");

        $("#ach-list").empty();
        for (const achievement of ACHIEVEMENTS) {
            const done = progress.unlocked.includes(achievement.id);
            if (show === "all" || (show === "done" && done) || (show === "locked" && !done)) {
                let value = achievementValue(achievement, progress);
                if (value > achievement.goal) {
                    value = achievement.goal;
                }
                let state = "ach locked";
                let status = value + " / " + achievement.goal;
                if (done) {
                    state = "ach done";
                    status = "Unlocked";
                }
                $("#ach-list").append(`
                    <article class="${state}">
                        <div class="icon">${achievement.icon}</div>
                        <div class="ach-body">
                            <h3>${achievement.title}</h3>
                            <p>${achievement.desc}</p>
                            <div class="bar"><div class="bar-fill" style="width: ${value / achievement.goal * 100}%"></div></div>
                            <small>${status}</small>
                        </div>
                    </article>`);
            }
        }
        if ($("#ach-list").html() === "") {
            $("#ach-list").html("<p>Nothing here yet. Go play something!</p>");
        }
    }

    $("#filters .chip").on("click", function () {
        show = $(this).val();
        $("#filters .chip").removeClass("chip-on");
        $(this).addClass("chip-on");
        drawAchievements();
    });

    $("#reset-form").on("submit", function (event) {
        event.preventDefault();
        localStorage.removeItem(progressKey());
        this.reset();
        showNotice("Your progress was reset.");
        drawAchievements();
    });

    drawAchievements();
}

/* ---------- Contact ---------- */

function setupContactPage() {
    const user = currentUser();

    // Only logged-in players can send messages, so every message has an owner.
    if (user === null) {
        $("#contact-form").hide();
        $("#contact-guest").show();
    } else {
        $("#contact-guest").hide();
        $("#contact-form").show();
        $("#contact-name").text(user.name);
        $("#contact-email").text(user.email);
    }

    // true when the logged-in player wrote this message.
    function isMine(item) {
        return user !== null && item.owner === user.email;
    }

    // Shows every saved message. textContent keeps typed text as plain text (no HTML).
    function drawMessages() {
        const messages = readData("vv-messages", []);
        $("#message-count").text("(" + messages.length + ")");
        $("#message-list").empty();
        if (messages.length === 0) {
            $("#message-list").html("<p class=\"muted\">No messages yet.</p>");
        }
        let mine = 0;
        for (let i = messages.length - 1; i >= 0; i--) {
            const item = messages[i];
            const box = document.createElement("article");
            box.classList.add("panel");
            const title = document.createElement("h3");
            title.textContent = item.subject;
            const from = document.createElement("p");
            from.classList.add("muted");
            from.textContent = "From " + item.name + " (" + item.email + ")" + (isMine(item) ? " · You" : "");
            const text = document.createElement("p");
            text.textContent = item.message;
            box.appendChild(title);
            box.appendChild(from);
            box.appendChild(text);

            // The Delete button is shown only to the player who wrote the message.
            if (isMine(item)) {
                mine++;
                const remove = document.createElement("button");
                remove.type = "button";
                remove.textContent = "Delete";
                remove.classList.add("btn");
                remove.classList.add("ghost");
                // i is the position of this message in the saved array.
                remove.addEventListener("click", function () {
                    const saved = readData("vv-messages", []);
                    if (isMine(saved[i])) {
                        saved.splice(i, 1);
                        writeData("vv-messages", saved);
                        showNotice("Message deleted.");
                    }
                    drawMessages();
                });
                box.appendChild(remove);
            }
            document.querySelector("#message-list").appendChild(box);
        }
        if (mine > 0) {
            $("#delete-all").show();
        } else {
            $("#delete-all").hide();
        }
    }

    // Keeps the messages of other players and removes only mine.
    $("#delete-all").on("click", function () {
        const others = readData("vv-messages", []).filter((item) => !isMine(item));
        writeData("vv-messages", others);
        showNotice("All your messages were deleted.");
        drawMessages();
    });

    $("#message").on("input", function () {
        $("#counter").text($("#message").val().length + "/300");
    });

    $("#contact-form").on("submit", function (event) {
        event.preventDefault();

        const subject = $("#subject").val();
        const message = $("#message").val();

        if (subject === "" || message === "") {
            $("#form-message").text("Please fill in all fields.");
            $("#form-message").addClass("error");
            return;
        }
        if (message.length < 10) {
            $("#form-message").text("The message needs at least 10 characters.");
            $("#form-message").addClass("error");
            return;
        }

        // Every message is saved as an object inside one array.
        // owner is the email of the account that wrote it.
        const messages = readData("vv-messages", []);
        messages.push({
            name: user.name,
            email: user.email,
            subject: subject,
            message: message,
            owner: user.email
        });
        writeData("vv-messages", messages);
        console.log("Saved messages:", messages);
        drawMessages();

        $("#form-message").text("Thanks, " + user.name + "! Your message was sent.");
        $("#form-message").removeClass("error");
        this.reset();
        $("#counter").text("0/300");

        const progress = loadProgress();
        progress.sentMessage = true;
        saveProgress(progress);
    });

    drawMessages();
}

/* ---------- Start ---------- */

$(function () {
    // Menu (3-line button and sliding drawer)
    $("#menu-button").on("click", function () {
        $("#nav").toggleClass("menu-open");
        $("#overlay").toggleClass("overlay-show");
    });
    $("#menu-close, #overlay, #nav a").on("click", function () {
        $("#nav").removeClass("menu-open");
        $("#overlay").removeClass("overlay-show");
    });

    $("#notice-close").on("click", function () {
        $("#notice").fadeOut(300);
    });

    // The pages need the games list, so everything starts after it is loaded.
    fetch("data/games.json")
        .then((response) => {
            if (!response.ok) {
                throw new Error("Could not load the games list.");
            }
            return response.json();
        })
        .then((data) => {
            GAMES = data;
            ACHIEVEMENTS = makeAchievements();
            startPage();
            startAccountPages();
            startScoringPages();
        })
        .catch((error) => {
            console.log(error);
            $("#loading").text("Could not load the games. Open the site with Live Server and try again.");
            $("#loading").addClass("error");
        })
        .finally(() => {
            if (GAMES.length > 0) {
                $("#loading").hide();
            }
        });
});

function startPage() {
    const page = $("body").attr("id");
    if (page === "home") {
        setupHomePage();
    } else if (page === "games") {
        setupGamesPage();
    } else if (page === "play") {
        setupPlayPage();
    } else if (page === "favorites") {
        setupFavoritesPage();
    } else if (page === "saved") {
        setupSavedPage();
    } else if (page === "achievements") {
        setupAchievementsPage();
    } else if (page === "contact") {
        setupContactPage();
    }
}
