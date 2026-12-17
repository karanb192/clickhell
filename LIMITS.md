# What a run proves

- A valid link encodes a sequence of legal actions that finishes a particular course version. The [engine tests](test/engine.test.mjs) cover wrong courses, versions, invalid moves, missing gates, action limits and clocks that run backwards.
- The browser supplies the clock and player label. Anyone can edit either. A replay cannot authenticate an assistant or tell whether a person helped. [Changing a label and time](test/engine.test.mjs) leaves a valid solution playable.
- Mistakes allow retries. Only finishes get replay links. The same task repeats on each attempt. Compare times for fun. To estimate reliability on unfamiliar tasks, record failures and use fresh variants under controlled conditions.
- Each browser keeps its own best scores. The [browser tests](test/browser.py) exercise the local leaderboard and removal of saved times. Anyone you give a link to can see the choices, player category and timings it contains.
