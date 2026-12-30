# THINGS IN THE STREET (read after GAME.md)
13 kinds, dealt by the seed of the round, so everybody finds the same ones in the same places. They are there alone, together and against each other. What a thing is good for follows from what it is: it hides somebody, finds somebody, slows somebody down, or gives somebody away.

| Thing | What happens |
|---|---|
| **Fruit stall** | tip it over: 60 pieces roll over the pavement and off the kerb, and whoever runs through them slips |
| **Three cups** | follow the pea and choose: it costs 10 and pays 25, outside Against it is free and pays 10. Alone, the dealer points to where the target went |
| **Dog** | takes up the trail of whoever passed and runs it, sniffing, to its end; outside Against he smells the target from 170 m and runs the first 95 m. A runner who feeds it buys half a minute |
| **Column** | a hitman puts up the picture. Passers by point at whoever looks like it. The runner tears it off |
| **Seed** | throw it and pigeons come down. They fly up at whoever runs or draws, for everybody to see |
| **Umbrellas** | now and then it rains and most people open one. A runner without one stands out |
| **Music** | dance along among the dancers. When it stops, stand still. The hitman can stop it |
| **Hydrant** | open it: the water pushes people over the pavement |
| **Balloon** | a big goldfish, carried up and down the avenue by four people. A fifth rope is free |
| **Wardrobe** | two movers carry it from door to door. Climb in and be carried past, or open it |
| **Toy car** | drive it from where you stand; it marks the one you look for. It has a battery |
| **Cradle** | call the window cleaner down, ride up, look over the street |
| **Scooter** | faster than running, over kerbs, not through walls |

## Modules
- `index.js` `Things`: deals, draws and hears everything. `put`, `inside`, `line`, `dash` fill the instanced piles, `do(thing, what, ...numbers)` makes something happen for everybody. `Spring` and `Rope` move what is loose.
- `standing.js` what has a place, `going.js` what travels, `models.js` the shapes.

## A new kind
A class with `type`, `name`, `deal(q, D)`, `use(o, at, run, t)`, `happen(o, who, what, a, T)`, `update(t, dt)`, and where needed `after(t, dt)` for what somebody holds, or `move`, `view`, `riding` and `off` for what somebody rides. Add it to `STANDING` or `GOING`.
- Where it is follows from (t, seed); what somebody did travels as an event with its time. Only what is steered sends numbers, in `g.y`.
- Hands and feet go to the thing, never the thing to the clip: `w.grasp = (t, G, o) => ...` gives the palms and soles a place in the street.
- A kind that fails is switched off by itself; the round goes on.
