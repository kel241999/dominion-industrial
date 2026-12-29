# DOMINION: Industrial
[Play the official build](https://kel241999.github.io/dominion-industrial/)

First playable 1800 scenario. A procedural atlas places 20 historical powers on fictional terrain. Balances and army strengths are game values. Core, geography, data and simulation scaffolding derive from the public kel241999/Dominion revision 7ba7565. Industrial uses its own monthly rules in industrial.js and its own browser save key. No private repository dependency.

Serve with python3 -m http.server and run node test.cjs for campaign checks. The map supports drag, zoom and province selection. Battles resolve by order. The current release has one autosave and JSON export. The modern tactical renderer and government career system are outside this first build.

Historical reading
- https://history.state.gov/milestones/1801-1829/napoleonic-wars
- https://history.state.gov/milestones/1801-1829/louisiana-purchase
- https://history.state.gov/countries/haiti
- https://heritagecollections.parliament.uk/stories/the-transatlantic-slave-trade/
- https://blog.railwaymuseum.org.uk/shildon-the-cradle-of-the-railways-and-locomotion-no-1/

## 3D field command
Use Quick battle for independent land and naval exercises, or choose Command in 3D in a hostile province. Select a sector, order a hold or advance and time special orders. Engagements end at 10% strength or after 90 simulated seconds. Overseas engagements abstract the landing into the naval result. The atlas uses orthographic projection with raised objects and a flat political view. Campaign attacks by the AI still resolve automatically.

## Detachments and invention
Industrial adapts the public Modern engine's squad slots, coordinated advance, suppression recovery, withdrawal, nearest-cover behavior, spline roads, crossroads, oak and home geometry to the lighter Industrial renderer. Detachments share strength with the parent unit. In campaign, open Industry or Military → Research & construction. Research and commissioning are separate purchases. Dates are balance choices. Quick drills use standard early equipment. Test with node squad-test.cjs and node test.cjs.

## Couriers and expeditions
Campaign orders use month-long ticks. Gazette lists arrivals. Letters and treaties require a return journey, while war notices and gifts take effect on delivery. Trust attaches to the government until individual rulers are implemented. Each power fields one expedition at a time. Travel is an abstraction between province centers, with forces evaluated at arrival. Supplies are spent at departure. Run node dispatch-test.cjs.
