# Petal Cottage

A British English pet-keeping game for children around 12, made for the web by Jolly Chubby Studio.

Open `index.html` in a current browser. No installation, account or internet connection is needed. Tap a pet for a cuddle or follow its speech bubble for bonus coins. Select the day at the top to see what remains before bedtime.

| Friend | Pet | Baby | In between | Grown up | Favourite game |
| --- | --- | --- | --- | --- | --- |
| Biscuit | Golden Retriever | Puppy | Young dog | Adult dog | Go fetch! |
| Misty | Silver tabby | Kitten | Young cat | Adult cat | Mouse hunt |
| Pip | Budgie | Chick | Fledgling | Adult budgie | Sing it back |
| Marigold | Buff Orpington | Chick | Pullet | Adult hen | Picnic pairs |
| Toffee | Shetland pony | Foal | Yearling | Adult pony | Orchard trail |

The five types follow the first five numbered categories in [UK Pet Food’s 2026 survey](https://www.ukpetfood.org/industry-hub/data-statistics-/uk-pet-population-.html). The survey reports aquariums and ponds separately. The cottage uses a compressed, fictional timeline for play.

## A day at the cottage

Give your pet three small portions at mealtime and try two other activities. Play a game, clear the bubbles or give a cuddle. Do all four to earn a bonus. Choose Sleep and tap the three stars to begin a new day. An earlier nap restores energy without moving the day on.

Each pet grows on days 3 and 5. You can carry on playing after adulthood. Pets keep their own names, ages, outfits and routines. All five share one purse and wardrobe. Collect badges, compare milestones and keep pictures in the journal.

The game uses only local browser storage. Returning to the same address in the same browser usually restores progress. Private windows, browser storage restrictions, moving the offline file or clearing site data can affect saves. No personal details are requested and no data is sent to a server. Time pauses between visits.

## Controls

- Touch, mouse and keyboard are supported. Press Tab to move between controls, Enter or Space to select, and Escape to leave an activity.
- Press 1 to feed, 2 to play, 3 to wash or groom, 4 to cuddle, 5 to sleep and ? for help.
- Use the numbered tiles in the games, arrow keys for the orchard and the optional aiming slider for fetch.
- Settings includes sound, music and reduced motion. The game also respects the device’s motion preference.

## Development

The game is a static HTML, CSS and JavaScript project with local WebP artwork, SVG icons and original Web Audio sounds. No package installation or build is needed for hosting. Serve the root directory from any static server. All asset references are relative.

With Node.js 20 or later, `node --test` checks all care orders, naps, growth, persistence, suggestions and the shared wardrobe. Run `node build.mjs` to export the complete game as a single offline HTML file. Pass an optional output path as the first argument.

Fredoka is distributed under the [SIL Open Font Licence](assets/OFL.txt). The [art notes](ART.md) identify the artwork sources and production prompts.
