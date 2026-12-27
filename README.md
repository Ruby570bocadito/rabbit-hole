# The Burrow

**There's a mole in your phone. It's blind. It only feels where you stop, and it digs there.**

The Burrow is a two-minute feed for teenagers. Every post is invented, and some of them lie. The feed learns from one
thing, how long you stay, and digs toward whatever holds you. Then it turns around and shows you the tunnel: every
post, which ones were misleading, what trick they used, and the exact stop that taught it the most.

> Work in progress for HackTheCure 2026 (27 December 2026 to 2 January 2027). Working name. Spanish only for now.

## Try it

```
npm run dev      # http://localhost:5230
npm run build    # one offline file in dist/
npm test
npm run bots     # simulated visitors
```

No dependencies, no server, no account, no cookies. Nothing you do leaves the page.

## How it works

- `src/belief.js` is the model: Bayesian linear regression that learns online, in the browser, from each stop.
- `src/session.js` chooses the next post and, at the end, computes which stop pushed the feed the most.
- `src/posts.js` holds 154 invented posts. Published studies set how many mislead in each topic.
- The model never receives which posts mislead. A test swaps every label and checks that nothing changes.

Sources, limits and simulation results: [docs/evidence.md](docs/evidence.md).

## Safety

People are told before they start that some posts lie, can leave at any moment, and always get to see which ones did.
There are no real bodies, weights, calories, substances or methods. This is not medical advice.

## Similar work

[The Algorithm](https://www.whatsthealgorithm.com) (Decifer Studio),
[Somekone](https://github.com/knicos/genai-somekone) (University of Eastern Finland) and
[Go Viral!](https://www.who.int/news/item/23-09-2021-what-is-go-viral) (University of Cambridge) came before. No code
from them is used here.

## Use of AI

Code, drawings and texts were made with Claude Code, directed and reviewed by the author. The model inside the feed is
our own and runs on your device. No AI service is called.

## License

MIT
