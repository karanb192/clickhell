# Click Hell

Can you cancel a subscription faster than your AI assistant?

Air+ charges $19.99 a month for oxygen. Escape seven screens of retention offers in **Cancel Club**. Then escape six popups to find a recipe in **Popup Hell** or buy one pair of socks without surprise charges in **Checkout Chaos**.

All three sites are fictional. No accounts, real transactions or model credentials.

## Play locally

Serve the checked-in `site/` folder from the repository root.

```sh
python3 -m http.server 8754 --directory site --bind 127.0.0.1
```

Visit [the arcade](http://127.0.0.1:8754/) or [start Cancel Club](http://127.0.0.1:8754/cancel/). A local challenge link works only where this preview is running.

1. Start a race. The timer runs through retries and stops on the final correct choice.
2. Save the scorecard or copy the challenge link. A scorecard is a summary. The link contains the replay.
3. Open a challenge to watch the choices or race the recorded checkpoints. The table at the finish shows where you gained or lost time.

The retired Cookie Hell route points visitors to Popup Hell. Previous scores stay separate because the challenges and timing differ. All popups are simulated inside the game. They never request permissions, open windows or install anything.

## Bring an assistant

Select a player label before starting, then choose **Run with AI** for instructions to give a browser-capable assistant. Keep the page visible until the run ends. Your assistant uses your own account. The arcade makes no inference requests and includes no prerecorded model scores.

Every finish is self-reported. The local leaderboard stores the fastest completed run per course and player label in this browser. Clear local times on the game page to remove those records.

A challenge URL contains the course, rule version, player category, actions and elapsed milliseconds after the hash. Playback checks that the moves finish the course in order. Users can edit timestamps, automate clicks or inspect game code. A valid replay alone cannot prove speed, identity or supervision. Retain uncut footage separately for any public comparison.

## Development

Run `node build.mjs` to regenerate the four static pages, icon, robots file and sitemap. The build uses only Node's standard library. Before hosting, confirm the intended origin in `build.mjs` and serve the contents of `site/` at its root with JavaScript MIME types for .mjs.

```sh
node --test
```

With the local server running, Python Playwright installed and Chrome available, run the browser checks in a disposable browser profile.

```sh
python3 test/browser.py
```

See [Contributing](CONTRIBUTING.md) to add a course.
