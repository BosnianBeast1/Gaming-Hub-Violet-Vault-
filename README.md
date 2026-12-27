# Violet Vault

Violet Vault është një faqe me lojëra falas që hapen drejtpërdrejt brenda saj. Është projekt grupor për lëndën **Programimi në Ueb nga ana e Klientit** (FIEK, Universiteti i Prishtinës).

## Lidhjet e projektit

- Repository: https://github.com/harisKcm/Gaming-Hub-Violet-Vault-
- Tabela Kanban (Violet Vault tasks): https://github.com/users/harisKcm/projects/1
- Historiku i pull requests: https://github.com/harisKcm/Gaming-Hub-Violet-Vault-/pulls?q=is%3Apr

## Faqet

| Faqja | Përshkrimi |
|---|---|
| `index.html` | Faqja kryesore me lojën e veçuar dhe lojërat popullore |
| `games.html` | Të gjitha lojërat me kërkim, renditje, nivele dhe zhanre |
| `finder.html` | Kërkimi i lojërave sipas titullit dhe nivelit (React) |
| `play.html` | Luajtja e lojës, ekrani i plotë, ruajtja e sesionit dhe dërgimi i rezultatit |
| `favorites.html` | Lojërat e preferuara |
| `saved.html` | Sesionet e ruajtura |
| `scores.html` | Renditja e lojtarëve dhe pikët |
| `achievements.html` | Arritjet dhe përparimi |
| `login.html` | Kyçja |
| `signup.html` | Regjistrimi |
| `profile.html` | Profili: ndryshimi i të dhënave dhe fshirja e llogarisë |
| `help.html` | Udhëzimet dhe kontrollat e lojërave |
| `contact.html` | Dërgimi i mesazheve dhe propozimeve |

## Lojërat

React Tetris, Clumsy Bird, Snake, Breakout, Bubble Shooter, Connect Four, Particle Clicker, Minesweeper, Tiny Platformer, Astray, Sudoku, Reversi, Checkers, Solitaire, Battleship, Radius Raid, Chess AI, Nonogram, Mahjong Solitaire dhe Code Breaker.

## Llogaritë dhe pikët

- Lojërat mund të luhen edhe si mysafir.
- Llogaritë ruhen vetëm në shfletues. Fjalëkalimi nuk ruhet, por vetëm kodi SHA-256 i tij.
- Pikët (Vault Points): +50 për çdo arritje, +25 për çdo lojë të re të provuar, +30 për çdo lojë me rezultat të dërguar.
- Rangjet: Rookie (0), Player (100), Challenger (300), Veteran (600), Elite (1000), Legend (1600).

## Validimi i formave

- Emri: 3 deri në 20 karaktere
- Fjalëkalimi në regjistrim: 6 deri në 50 karaktere
- Mesazhi te kontakti: 10 deri në 300 karaktere, me numërues

## Teknologjitë

- **HTML5:** etiketa semantike (`header`, `nav`, `main`, `section`, `footer`), forma dhe tabela
- **CSS3:** `css/styles.css` dhe `css/leaderboard.css`
- **JavaScript dhe jQuery 3.7.1:** logjika e faqes në dosjen `js/`
- **React:** kërkimi i lojërave (projekti `react-finder/`)

## Struktura e projektit

| Dosja | Përmbajtja |
|---|---|
| `css/` | Stilet |
| `js/` | Skriptat JavaScript (`js/react/` për kërkimin me React) |
| `data/` | Të dhënat e lojërave (`games.json`) |
| `games/` | Lojërat |
| `images/` | Imazhet |
| `react-finder/` | Projekti React |

## Si të ekzekutohet

1. Klononi repository-n: `git clone https://github.com/harisKcm/Gaming-Hub-Violet-Vault-.git`
2. Hapeni dosjen në VS Code.
3. Hapeni `index.html` me shtesën **Live Server**.

### Projekti React

Kërkimi i lojërave me React gjendet në dosjen `react-finder/`. Për ta ekzekutuar:
```bash
cd react-finder
npm install
npm run dev
```

## Si të përdoret

1. Hapni **Games**, zgjidhni një lojë dhe shtypni **Play**.
2. Me **⛶ Fullscreen** loja zmadhohet, me **✕ Exit fullscreen** ktheheni.
3. Me **♥** shtoni lojën te **Favorites**.
4. Te lojërat me 💾 shtypni **Save session** dhe vazhdoni më vonë nga **Saved**.
5. Për të dërguar rezultate, krijoni llogari te **Sign up** ose kyçuni te **Log in**.
6. Pas lojës shkruani rezultatin te **Post your score** dhe shikojeni te **Leaderboard**.
7. Te **Contact** (pasi të kyçeni) mund të propozoni një lojë ose të raportoni një problem.
8. Kontrollat e çdo loje gjenden te faqja **Help**.

## Ekipi

| Anëtari | Detyrat |
|---|---|
| Haris Kačamaković (Team Lead) | Baza e projektit, shqyrtimi i pull requests, lojërat e preferuara dhe të ruajtura (`library`) |
| Getoar Mehmeti | Kyçja, regjistrimi dhe profili (`auth`); renditja dhe arritjet (`leaderboard`) |
| Adi Hasangjekaj | Kërkimi me React (`finder`); ndihma dhe kontakti (`info`) |
| Erion Shala | Lojërat (`games`) |

## Menaxhimi i projektit

Detyrat organizohen në tabelën **Violet Vault tasks** (To Do → In Progress → Review → Done). Çdo ndryshim hyn në `main` përmes pull request dhe aprovimit nga Team Lead.

Lojërat u takojnë autorëve të tyre.
