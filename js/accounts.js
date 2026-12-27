/* Violet Vault accounts
   Front-end only: the accounts are saved in Local Storage.
   An account is a player profile: display name, email, avatar color and password.
   Local Storage must not hold passwords, so the password itself is never saved:
   only a SHA-256 code made from it is saved, and the code is compared at log in. */

const COLORS = [
    { name: "Pink", value: "#ff6fa5" },
    { name: "Blue", value: "#6ee7ff" },
    { name: "Yellow", value: "#ffd166" },
    { name: "Green", value: "#6ee7a0" },
    { name: "Orange", value: "#ffa45c" }
];

function loadUsers() {
    return readData("vv-users", []);
}

function saveUsers(users) {
    writeData("vv-users", users);
}

function findUser(users, email) {
    return users.find(function (user) {
        return user.email === email;
    });
}

// Returns the logged-in account, or null for a guest.
function currentUser() {
    const email = localStorage.getItem("vv-current");
    if (email === null) {
        return null;
    }
    const user = findUser(loadUsers(), email);
    if (user === undefined) {
        localStorage.removeItem("vv-current");
        return null;
    }
    return user;
}

function updateHeader() {
    const user = currentUser();
    if (user === null) {
        $("#user-link").hide();
        $("#guest-links").show();
    } else {
        $("#guest-links").hide();
        $("#user-link").show();
        $("#user-name").text(user.name);
        $("#user-avatar").text("👤");
        $("#user-avatar").css("background-color", user.color);
    }
}

// Remembers the last 5 games the player opened (newest first).
function addRecent(gameId) {
    const user = currentUser();
    if (user === null) {
        return;
    }
    const users = loadUsers();
    const saved = findUser(users, user.email);
    saved.recent = saved.recent.filter(function (id) {
        return id !== gameId;
    });
    saved.recent.splice(0, 0, gameId);
    if (saved.recent.length > 5) {
        saved.recent.pop();
    }
    saveUsers(users);
}

// Turns email + password into a SHA-256 code (64 letters and numbers).
// The same email and password always give the same code, but the code cannot be turned back into the password.
// Not in the course: crypto.subtle, TextEncoder, Uint8Array and toString(16)/padStart (bytes to text).
// The email is added so two players with the same password get different codes.
function hashPassword(email, password) {
    const bytes = new TextEncoder().encode(email + ":" + password);
    return crypto.subtle.digest("SHA-256", bytes).then((buffer) => {
        let code = "";
        for (const byte of new Uint8Array(buffer)) {
            code = code + byte.toString(16).padStart(2, "0");
        }
        return code;
    });
}

// crypto.subtle works only on https or localhost (Live Server).
function canHash() {
    return window.crypto !== undefined && window.crypto.subtle !== undefined;
}

function fillColorSelect(select) {
    for (const color of COLORS) {
        $(select).append(`<option value="${color.value}">${color.name}</option>`);
    }
}

/* ---------- Log in page and Sign up page ----------
   Both pages use this code: login.html has only #login-form, signup.html has only #signup-form. */

function setupLoginPage() {
    fillColorSelect("#signup-color");

    function drawLoginPage() {
        const user = currentUser();
        if (user === null) {
            $("#logged-in").hide();
            $("#login-forms").show();
        } else {
            $("#login-forms").hide();
            $("#logged-in").show();
            $("#logged-in-name").text(user.name);
        }
    }

    $("#signup-form").on("submit", function (event) {
        event.preventDefault();
        const form = this;
        const name = $("#signup-name").val();
        const email = $("#signup-email").val();
        const color = $("#signup-color").val();
        const password = $("#signup-password").val();
        const confirmPassword = $("#signup-confirm").val();

        if (name.length < 3) {
            $("#signup-message").text("Enter a name with at least 3 characters.");
            return;
        }
        if (password.length < 6) {
            $("#signup-message").text("The password needs at least 6 characters.");
            return;
        }
        if (password !== confirmPassword) {
            $("#signup-message").text("The two passwords are not the same.");
            return;
        }
        if (findUser(loadUsers(), email) !== undefined) {
            $("#signup-message").html("An account with this email already exists. <a href=\"login.html\">Log in instead</a>.");
            return;
        }
        if (!canHash()) {
            $("#signup-message").text("Open the site with Live Server to create an account.");
            return;
        }

        hashPassword(email, password).then((code) => {
            const users = loadUsers();
            users.push({
                name: name,
                email: email,
                color: color,
                password: code,
                recent: []
            });
            saveUsers(users);
            localStorage.setItem("vv-current", email);

            form.reset();
            $("#signup-message").text("");
            updateHeader();
            drawLoginPage();
            saveProgress(loadProgress());
            showNotice("Account created. Welcome, " + name + "!");
        });
    });

    $("#login-form").on("submit", function (event) {
        event.preventDefault();
        const form = this;
        const email = $("#login-email").val();
        const password = $("#login-password").val();
        const user = findUser(loadUsers(), email);

        if (user === undefined) {
            $("#login-message").html("No account uses this email. <a href=\"signup.html\">Sign up first</a>.");
            return;
        }
        if (!canHash()) {
            $("#login-message").text("Open the site with Live Server to log in.");
            return;
        }

        // The code of the typed password must be the same as the saved code.
        hashPassword(email, password).then((code) => {
            const users = loadUsers();
            const saved = findUser(users, email);
            let welcome = "Welcome back, " + saved.name + "!";

            if (saved.password === undefined) {
                // Accounts made before passwords existed get the password typed now.
                saved.password = code;
                saveUsers(users);
                welcome = "Your account now uses this password. Welcome back, " + saved.name + "!";
            } else if (saved.password !== code) {
                $("#login-message").text("Wrong password. Try again.");
                $("#login-password").val("");
                return;
            }

            localStorage.setItem("vv-current", email);
            form.reset();
            $("#login-message").text("");
            updateHeader();
            drawLoginPage();
            saveProgress(loadProgress());
            showNotice(welcome);
        });
    });

    $("#logout-button").on("click", function () {
        localStorage.removeItem("vv-current");
        updateHeader();
        drawLoginPage();
        showNotice("You have been logged out.");
    });

    drawLoginPage();
}

/* ---------- Profile page ---------- */

// Shows the profile. Called again after the games list is loaded, for the recent games and points.
function drawProfile() {
    const user = currentUser();
    if (user === null) {
        $("#profile-box").hide();
        $("#guest-box").show();
        return;
    }
    $("#guest-box").hide();
    $("#profile-box").show();

    $("#profile-avatar").text("👤");
    $("#profile-avatar").css("background-color", user.color);
    $("#profile-name").text(user.name);
    $("#profile-email").text(user.email);

    const vp = points(loadProgress());
    $("#profile-points").text(vp + " VP · " + rankFor(vp).name);

    $("#recent").empty();
    if (user.recent.length === 0) {
        $("#recent").html("<li>No games yet. <a href=\"games.html\">Pick one</a>.</li>");
    }
    for (const id of user.recent) {
        const game = findGame(id);
        if (game !== undefined) {
            $("#recent").append(`<li><a href="play.html" id="recent-${game.id}">${game.icon} ${game.title}</a></li>`);
            $("#recent-" + game.id).on("click", function () {
                chooseGame(game.id);
            });
        }
    }

    $("#edit-name").val(user.name);
    $("#edit-color").val(user.color);
}

function setupProfilePage() {
    fillColorSelect("#edit-color");

    $("#edit-form").on("submit", function (event) {
        event.preventDefault();
        const name = $("#edit-name").val();
        if (name.length < 3) {
            $("#edit-message").text("Enter a name with at least 3 characters.");
            return;
        }
        const users = loadUsers();
        const user = findUser(users, currentUser().email);
        user.name = name;
        user.color = $("#edit-color").val();
        saveUsers(users);

        $("#edit-message").text("Saved.");
        updateHeader();
        drawProfile();
    });

    $("#logout-button").on("click", function () {
        localStorage.removeItem("vv-current");
        updateHeader();
        drawProfile();
        showNotice("You have been logged out.");
    });

    // The checkbox in this form is required, so the browser asks the player to confirm.
    $("#delete-form").on("submit", function (event) {
        event.preventDefault();
        const email = currentUser().email;
        const users = loadUsers().filter(function (user) {
            return user.email !== email;
        });
        saveUsers(users);
        localStorage.removeItem("vv-progress-" + email);
        localStorage.removeItem("vv-current");

        this.reset();
        updateHeader();
        drawProfile();
        showNotice("Your account was deleted.");
    });

    drawProfile();
}

/* ---------- Start ---------- */

// Log in and Sign up do not need the games list, so they start right away
// (they also work when the site is opened without Live Server).
// Log in, Sign up and Profile start right away, so they also work when the site
// is opened without Live Server (then the games list cannot be loaded).
$(function () {
    updateHeader();
    const page = $("body").attr("id");
    if (page === "login" || page === "signup") {
        setupLoginPage();
    } else if (page === "profile") {
        setupProfilePage();
    }
});

// Called from app.js after the games list is loaded: the profile can now show games and points.
function startAccountPages() {
    if ($("body").attr("id") === "profile") {
        drawProfile();
    }
}
