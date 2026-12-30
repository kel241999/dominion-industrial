# DOMINION: Industrial
[Play the official build](https://kel241999.github.io/dominion-industrial/)

Lead one of twenty countries from January 1850 into the atomic age. Every new world is invented: its map, countries, rulers, flags and cities. The real powers of 1850 are there too, as an option, for a history save. What happens next is up to you. Amounts, army strengths and vote counts are game values.

The clock runs day by day and does not stop for a story. If you play well, you do well.

Plain scripts, no build step. Serve the folder with `python3 -m http.server`. One autosave and four save slots per browser, plus JSON export. Saves from the first and second editions still load.

## What is in it
- **Invented worlds** (`world.js`). Twenty countries with their own names, rulers, flags, money and starting strength, on one of nine kinds of map. No real events, no scripted decline.
- **Affairs of state** (`affairs.js`). Decisions that come from how your country is doing. They wait in the post, and leaving one alone is an answer too.
- **The interface** (`ui.js`, `ui.css`). A slim bar on top, the clock at your thumb, six doors along the bottom, tabs behind each. Works at 360 pixels, sideways and on a desktop.
- **Marching** (`dispatch.js`). Armies use real roads, cannot cross neutral ground, and sail only from a coast. A land march is a land battle.
- **A living 3D atlas** (`atlas3.js`). Relief, seasons, surf, woods, towns that grow, railways with trains, shipping, chimneys, regiments in national dress. Six layers: powers, relief, resources, electricity, strategy, unrest. Devices without WebGL 2 get the printed map (`terrain.js`).
- **Battles** (`front.js` rules, `front3.js` picture, `arms3.js` models, `battle.js` screen). Muskets and smoke in 1850, trenches in 1916, armor and air power in 1944, ships from frigates to carriers. Shells throw earth and leave craters, houses burn and collapse, vehicles come apart. Tap a unit, then the ground or an enemy. Units you leave alone are led by their officers. You can command the defense when you are invaded.
- **Weapons and branches.** After 1900, modern artillery, armored vehicles and tanks appear only once researched and paid for. Twelve branches of service, each from its founding date.
- **Unions** (`century.js`). Five trades organize, make demands, strike, and can force a law with a general strike. They move votes in every chamber.
- **Taxes and banks.** Income and business tax reach the floor in the year each country first put them to law, and can still be voted down. Ten millionaires can found a central bank, twenty-five a reserve system. Panics arrive in 1857, 1873, 1893, 1907 and 1929.
- **Electricity.** Coal, river, oil, turbine and atomic stations, placed on the map.
- **Slavery and its end.** Where it was legal in 1850 it earns money, has a market, and has a cost in resistance, escapes, parted families and war. Free birth law, compensation, immediate act, decree or war proclamation, followed by Reconstruction.
- **A day clock** (`clock.js`). Real calendar, leap years and weekdays. Pay and research arrive daily, couriers and armies land on the day they are due, works finish on their date. Five speeds, one day, or one month at a time.
- **History as an offer** (`course.js`). Three settings: as it happened, suggested, or unwritten. Every letter can be answered with history's choice, another, or your own way. Change the form of government, rename the country, set your own ambitions. In the suggested and unwritten worlds great wars, panics and revolutions come from the state of the world, not from a date.
- **A century of turning points, in the history mode** (`annals.js`, `works.js`). Eighty researched events for all twenty powers, thirty-two inventions, fifteen great works that stand on the 3D map, fourteen laws, and what was on at the theater that year.
- **Orbit** (`orbit.js`, `orbitview.js`). DOMINION's orbit desks set back to the age of brass: a globe wrapped in your atlas with weather and lamplit cities, the Moon in its true phase for the date, an orrery whose planets stand where they really stood, and the Milky Way once a mirror is big enough to see it. Build observatories and be first to find what was up there. Then six rocket steps, from a sum on paper to people on the Moon, which take research teams, scientists and allied research partners. Being first pays in pride and money.
- **A front door** (`ui.js`, `menu.js`). Title over the living atlas, a new world with the country you pick on the map behind it, save slots, an almanac, medals, past governments, a ledger that charts the century, and settings for picture, sound, play and comfort.
- **Ten chapters, in the history mode** (`story.js`). Letters arrive, each with a choice. Leave them and the cabinet decides for you.
- **Rivals that think.** They weigh odds before a war, pick reachable targets, sue for peace, form pacts against the strongest power, trade, build what they lack and send you offers and ultimatums.

## Fact and invention
The people who write to you are fictional. Laws, inventions, disasters and their dates are real unless the game says "scenario date", which marks a tax year for which no record was found. Real people are described, never quoted. Each almanac entry has a source link where one was found. Seven have none and rest on general knowledge: the Dust Bowl, the Great Migration, the famine of 1932, the Rif, Greenwood, Mahad and the Habsburg manifesto of 1918. More than a third of the entries still have a detail that was not checked against a second source. The dates for the British, French and Prussian (German) company taxes come from general knowledge, not a checked source. The atlas, the wars between powers and the outcome of every vote are invented.

Reading: [Napoleonic wars](https://history.state.gov/milestones/1801-1829/napoleonic-wars) · [Haiti](https://history.state.gov/countries/haiti) · [Transatlantic slave trade](https://heritagecollections.parliament.uk/stories/the-transatlantic-slave-trade/) · [Early railways](https://blog.railwaymuseum.org.uk/shildon-the-cradle-of-the-railways-and-locomotion-no-1/)

## Code
The globe, satellite, Moon plate and planet models started in the 2030 and 2100 orbit desks of the public [Dominion](https://github.com/kel241999/Dominion). Planet positions use mean longitudes, good to a few degrees, and the Moon's phase can be off by half a day. The Moon's surface is drawn, not photographed, and carries the names astronomers used in 1850.

`engine/` holds the renderer, models, ground, particles and sound from the public [Dominion](https://github.com/kel241999/Dominion), with new cloth, hide, polished-metal and oak surfaces and a film-stock grade that follows the date. Core, geography and simulation scaffolding come from the same project. Industrial keeps its own rules in `industrial.js` and `epoch.js`, and its own save key.

## Tests
`for t in *-test.cjs test.cjs; do node $t; done`. `harness.cjs` loads the scripts in the order `index.html` does. `perf.cjs` times the printed map and needs `@napi-rs/canvas`.
