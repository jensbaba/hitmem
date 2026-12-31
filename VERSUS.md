# AGAINST EACH OTHER (read after GAME.md)
2 to 4 players in the same street, some hunt, some run. Same look, same people, same rules for words and colours as the rest of the game. `play.js` hands the whole frame to `src/versus/rival.js` while it is on; alone and together are untouched.

## The three rounds
The line-up decides which one it is. Everybody may ask for a side; `deal()` in rules.js keeps to it where it can and otherwise takes turns.

| Who | Round | The hitman | The runner |
|---|---|---|---|
| as many runners as hitmen, or more (1 v 1, 1 v 2, 1 v 3, 2 v 2) | **Find** | has a picture, and 3 wrong people void the contract | has at least 11 others who look nearly the same, does errands among the crowd, then gets out |
| more hitmen than runners (2 v 1, 3 v 1) | **Hunt** | sees now and then where the runner is | runs, drives, hides, until a cab comes |
| only hitmen | **Ring** | has the picture of the next one, while somebody has theirs | |

Numbers per line-up: `terms()`. Points: `points()`. After a round everybody is back in the line-up with half the money left and 5 for every point, to spend on clothes. In the line-up an arrow can be held, the arrow keys work, gloves and pistols are looked at in your own hands, and what was only tried on goes back when you start.

**Whoever has the gun hunts.** In Find and Hunt a runner who comes up behind a hitman can take the gun off his hip (`steal`, numbers in `GUN`). From then on the two have changed sides: the thief hunts, the other one runs. The errands stay done, the billboards show who is hunted now, and people who look like him turn up. The new hitman has to wait 5 seconds and nobody can take it back for 12. In the hand the gun is safe, but then people step aside and everybody sees who you are. The hitman's own word counts (`grabbed`), so two hands never get the same gun; every message carries the sides and how often they changed (`w[5]` in the deal), so nobody misses it. When the last runner falls, everybody sees it in one shot (`finale`).

A lookalike is never a copy (`alike.js`): body, face and cut stay, and one thing to see from across the street is different (legs, bag, shade of the top, hat colour) and one up close (shoes, hair a shade on, glasses, scarf). Four are made per runner and round, hats and faces vary them further, and it all follows from the look and the deal, so nothing extra is sent. Only the runner matches the picture exactly.

## In the street
- **Street sale**: magazines, firecrackers, vest, new clothes, new picture. Also hats, glasses, gloves and pistol colours; those stay yours (`wear.js`, kept in the browser).
- **Wardrobe**: seven pages with a sign each: Person, Body, Face, Hair, Top, Legs, Extras. A page shows one thing at a time: its parts as words (with the colour they have now), the name of what is on between two arrows, and under it everything there is to choose from. Extras can be bought and is tried on first; Body to Legs change whoever stands there, somebody from the street as well as somebody of your own (`own.js`), and cost nothing. Turning a page changes nobody. For somebody from the street the first choice of every part is "Original", an arrow back undoes everything, and what you changed is kept for the next time you choose them. The start screen opens it for Alone too, with the light of the day on the first page. Q or Tab turns the page, W S the part, A D the choice, R makes somebody new, dragging beside the page turns you round, the glass brings you closer or further away.
- **Being noticed** (runner, `snitch.js`, numbers in `SNITCH`): running, pushing, stealing and missing a moment fill the bar, but only while passers-by nearby can see you. Full bar: one of them takes out a phone and is marked. That takes five seconds. Get out of sight or far away, or go up and pay, and nothing is said. Otherwise "Someone snitched on you", and the hitmen hear roughly where you were last seen. Then the street leaves you alone for 30 s, 10 s longer every time, and whoever has called once does not call again in this round. Somebody who knows your picture from a column calls by the same rules. Nobody there: nobody calls.
- **Moments**: the screens show the street and everybody looks up, films, claps, waves or takes a photo. Whoever does not, stands out.
- **Show the picture** (hitman): people point where somebody with that face went, if he came past.
- **Phone**: the hitman buys a tip, the runner sends them the wrong way. **Screens**: a street camera on every billboard, or all of them dark. **Lookout**: asked by one side, paid to keep quiet by the other.
- **Manhole** to another manhole, **dumpster** to hide in, **steam** to vanish in, **coffee** to walk faster, **envelopes**, **wallets**, the hitman's own **magazine**.
- **Statue**: stand on an empty plinth and you are bronze. Half of the statues are real ones. Those nod for a coin, so nod too.
- **Down** is not out while a partner can help you up. All cars can be taken, as everywhere.

- The 13 things of THINGS.md.

## Modules
- `rules.js` all numbers, the deal, event codes. No three.js.
- `rival.js` the round: phases line, play, over; what the hand can do (`seek`, `use`); shots; what is said and heard; marks on the glass.
- `foe.js` `Body`: a player as somebody in the crowd. `folk.js` the crowd takes part, `alike.js` the lookalikes. `spots.js` things in the street, dealt by the seed. `screens.js` the camera on the billboards. `shop.js`, `wear.js`, `lineup.js` (also where friends gather for a round together), `board.js` the glass.
- `../menu.js` the start screen. `../mesh.js` playing without a server of our own.

## Over the line
Every message carries `g.q = { n: name, a: [side asked, ready, look, hat, face, points, wins], b: [hits left, noticed, errands, pose, since, flags, points, look, hat, face, wrong, hits, help], d: { t, m, f, w } }`. A look is a number in `KINDS()` or the word of somebody of your own. `d` is the deal: when, which round, how it ended, who is who. Whoever has been here longest deals and decides when it is over; when they leave, the next one does. Things that happen go as `[n, 'vs', code, time, ...numbers]` in `g.e` and are repeated for 6 s, so a lost message loses nothing.
A shot counts when it hit on the screen of whoever fired it. Somebody who joins during a round watches and plays in the next one.

`net.js` asks the server the page came from (`server.mjs`). Is there none, as on plain web space, then `mesh.js` connects the players directly; they find each other by the party code over public brokers, sealed with a key that follows from the code. A link `?against=CODE` or `?together=CODE` opens with that code. To try it on one computer without the brokers: any MQTT broker with WebSocket, and `?broker=ws://localhost:1884` (only honoured on localhost).
