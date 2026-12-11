# Goal and scores

Up to date with: P121

The numbers that judge a day. **Productive time is the headline**: it leads every stat row (Today, Review, Week, Month) (P80, P97). Where each number is shown is on the page for that screen.

## Productive time and work
- **Work** = the time of work blocks, the running one and unanswered ones included, except unanswered blocks over time asleep or off, which count as nothing until answered. Break, Gym, Food and Game count as break time; Sleep counts as neither (P25, P60, P66, P74, P105, P114, P116).
- **Productive time** = work − time on Distracting apps and sites during work blocks. A block's name alone can't make YouTube time count (P25).
- **Day score** = productive time ÷ scheduled time. It's blank on a day off (P25, P41). It shows on Review, Week and Month, not Today (P80).

## The daily goal
- Settings → Goal → **Daily productive goal** (`goalSec`, 5 h by default) (P24).
- **Goal met** = productive time ≥ the goal. Its colour is green everywhere it shows (P67, P81).
- **Sunday is a rest day** (`sundayRest`, on by default; under the goal in Settings → Goal). While on, a Sunday's goal counts as met whatever the productive time: green everywhere goal met shows, and `Yes` in the export. The goal % still shows the real number. Off, Sunday is judged like any day (P111).
- **Goal %** = today's productive time ÷ the goal. **Workday %** = the share of today's work hours passed, 0 to 100. The bar shows one of them ([bar.md](bar.md), P11, P82).

## Streak
- Consecutive scheduled workdays with the goal met, counting back from today. Days off are skipped. Today counts once its goal is met, and today not met yet doesn't break it (P27).
- A Sunday that's a work day adds to the streak while Sunday is a rest day. As a day off it's skipped like any other (P111).
- With Work hours set to **Every day**, there's no day off, so every day counts (P82).

## Efficiency
The user's own rating of how well a work block went, since screen time can't show it (P75).
- A work block is rated 25%, 50%, 75% or 100%, or not rated. Unrated blocks count in neither number, so nothing is guessed. A break's rating never counts (P75).
- **Day efficiency** = rated work time weighted by its rating ÷ rated work time. **Effective time** = that weighted time (`3h 36m effective`) (P75).
- Merging keeps the time-weighted mean, so a block can hold a value like 38% (P75).
- Efficiency never changes productive time, the goal or the streak (P75).
- Settings → Goal → **Efficiency** (`efficiency`, on by default). Off hides it everywhere: the prompt's picker, Today's tile, the log's column and `Rate…`, Review, Week and Month, and the export's columns. Stored ratings are kept and come back when it's turned on (P108).

## KPIs and workout
- **KPIs** are the user's own daily numbers, set up and filled in on Review ([review.md](review.md), P24, P80).
- **Workout** (bodyweight and distance ran) is separate from KPIs ([review.md](review.md), P110).
