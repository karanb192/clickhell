# Click Hell

**Can you cancel a subscription faster than your AI assistant?** Race through seven screens to stop paying $19.99 a month for oxygen.

[![Checks](https://github.com/karanb192/clickhell/actions/workflows/pages.yml/badge.svg)](https://github.com/karanb192/clickhell/actions/workflows/pages.yml) [![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE) [![Add a game](https://img.shields.io/badge/contribute-add_a_game-2d40dd)](CONTRIBUTING.md)

[Play Cancel Club](https://karanb192.github.io/clickhell/cancel/) · [Choose a game](https://karanb192.github.io/clickhell/) · [Build a course](CONTRIBUTING.md)

<img src="docs/cancel.gif" alt="Automated walkthrough showing a wrong turn at Air+ and the first cancellation offer" width="430">

In **Popup Hell**, get past six popups to read an egg recipe. In **Checkout Chaos**, buy socks without surprise charges. All three sites are fictional. No accounts, real payments or model credentials required.

## Play locally

From the repository root, serve the included files with Python 3.

```sh
python3 -m http.server 8754 --directory site --bind 127.0.0.1
```

Visit [the arcade](http://127.0.0.1:8754/) or [start Cancel Club](http://127.0.0.1:8754/cancel/). A local challenge link works only where this preview is running.

1. Check **Playing as** before starting. It defaults to **Other AI**. Choose **Human** for a manual run or select your assistant by name. The timer runs through retries and stops on the final correct choice.
2. Save the scorecard or copy the challenge link. A scorecard is a summary. The link contains the replay.
3. Open a challenge to watch the choices or race the recorded checkpoints. The table at the finish shows where you gained or lost time.

The retired Cookie Hell route points visitors to Popup Hell. Previous scores stay separate because the challenges and timing differ. All popups are simulated inside the game. They never request permissions, open windows or install anything.

## Bring an assistant

Select a player label before starting, then choose **Run with AI** for instructions to give a browser-capable assistant. Keep the page visible until the run ends. Your assistant uses your own account. The arcade makes no inference requests and includes no prerecorded model scores.

Every finish is self-reported. The local leaderboard stores the fastest completed run per course and player label in this browser. Use **Remove** beside a mislabeled time to delete just that entry. **Clear local times** removes all scores for that game in this browser. Neither action changes previously shared replay links.

A challenge URL contains the course, rule version, player category, actions and elapsed milliseconds after the hash. Playback checks that the moves finish the course in order. Users can edit timestamps, automate clicks or inspect game code. A valid replay alone cannot prove speed, identity or supervision. Retain uncut footage separately for any public comparison.

## Development

Run `node build.mjs` to regenerate the four static pages, icon, robots file and sitemap. The build uses only Node's standard library. Before hosting, confirm the intended origin in `build.mjs` and serve the contents of `site/` with JavaScript MIME types for .mjs.

```sh
node --test
```

With the local server running, Python Playwright installed and Chrome available, run the browser checks in a disposable browser profile.

```sh
python3 test/browser.py
```

To test a deployment, pass the arcade URL as the first argument to `test/browser.py`.

Merging into `main` on the public repository runs the tests and rebuilds the site. If the generated files match, GitHub Pages publishes only `site/`. See [Contributing](CONTRIBUTING.md) to add a course and [Limits](LIMITS.md) for the replay checks.

AI wrote the initial game code and tests from Karan Bansal’s design direction.
