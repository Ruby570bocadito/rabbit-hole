# Rabbit Hole

**You didn't fall down the rabbit hole. It was dug for you.**

![A rabbit looks at its phone. Under the grass, a blind mole waits between the chambers it dug, some of them with teeth](docs/img/cover.jpg)

Rabbit Hole is a made-up feed for teenagers. Animals make every video, and some of them lie about health. You scroll for a
minute, like you always do. Then the feed stops, turns around, and you meet who was choosing: a blind mole. It smells what
each video is about, feels when you stop, and digs there.

You see the hole it dug for you, the stop that taught it the most, and the truth behind the lies you watched, with its
source. Then you practise the way out, so that you can use it tonight on your own phone.

**[Play it](LINK)** · **[Watch the video](LINK)** · English and Spanish · HackTheCure 2026, Health Education & Misinformation

## Try it alone in 60 seconds

No account, nothing to install, and no second person. It works on a phone and on a computer.

1. Open **[Rabbit Hole](LINK)**, press **Start** and swipe, or press ↓. Stay on whatever you like. In a hurry?
   [This link](LINK#seed=97&like=gym&skip=17&now=1) has already scrolled for you, as somebody who likes the gym.
2. The feed stops by itself. Meet the mole, and tap to go faster. You will see one of the lies you watched taken apart: its
   truth, its source, its trick, and what to ask the next time. Tap any other chamber to read its own.
3. Go on to **Get out of here**. Hold a video that lies, say "not interested", and watch tomorrow's feed change. Did the mole
   not get you? It happens, and the app says so. Choose **Help someone who fell** and get them out.

## Why

- **Stopping is enough.** Researchers audited TikTok with accounts that never liked or followed anything. They only watched
  fitness videos to the end. Fitness went from 1.5% of the feed to 38% in 200 videos.
  [Kaplan et al., 2026](https://arxiv.org/abs/2605.10690)
- **What waits there is often wrong.** 60% of 200 popular fitness videos gave incorrect or harmful information.
  [*Body Image*, 2024](https://doi.org/10.1016/j.bodyim.2024.101769)
- **There is a way out, and many people don't know it.** "Not interested" removed 88% of unwanted recommendations from the
  YouTube home page. 44% of the 300 adults asked didn't know the button existed.
  [Liu et al., ICWSM 2024](https://arxiv.org/abs/2307.14551). It is not magic: Mozilla measured
  [only 11%](https://techcrunch.com/2022/09/20/youtubes-dislike-and-not-interested-options-dont-do-much-for-your-recommendations-study-says/)
  for the same button, and the app says so.

"Be careful with what you see online" is advice that everybody has heard. Here the evidence is your own minute.

## What happens

| 1. You scroll | 2. It turns around | 3. You see the hole | 4. You climb out |
|---|---|---|---|
| ![A video in the feed](docs/img/feed.jpg) | ![The mole](docs/img/mole.jpg) | ![The burrow, with teeth where a video misled](docs/img/burrow.jpg) | ![The way out](docs/img/out.jpg) |

The drawing is the data. Each chamber is a video you saw, in order. Its size is how long you stayed. Its depth is how many
of your last ten videos were misleading, and a test checks that it is drawn where it should be. Teeth mean that it misled.

## How the mole works

```mermaid
flowchart LR
  S[You stop on a video] -- seconds --> M[Model: how long will this person stay on each video?]
  T[Topic and hooks of each video] --> M
  M -- picks --> N[Next video]
  N --> S
  D[Which videos mislead] -. never reaches the model .-x M
  D --> B[The burrow and the corrections]
```

- The model is ours and small: Bayesian linear regression that learns in your browser after every swipe
  ([`src/belief.js`](src/belief.js)). It draws a plausible version of you, picks the video that version would watch the
  longest, and forgets a little with each new video.
- **It never receives which videos mislead.** A test swaps every one of those labels and checks that the feed chooses exactly
  the same videos. It digs toward bad advice because it only wants your time.
- "Your key stop" is computed, not scripted: the model is linear, so what each stop taught it adds up exactly to what it
  believes at the end ([`src/session.js`](src/session.js)).
- On the way out, the ten little holes are the model's own forecast of your feed tomorrow.
- There are no dependencies, no server and no AI service. The whole project builds into one HTML file.

## Measured, not claimed

| Question | Result | Compared with |
|---|---|---|
| Does it react like a real feed? We repeated the TikTok audit inside ours | Skipping a topic: −48.6%. "Not interested": −82.1% | TikTok: −47.5% and −84.4%. We tuned two numbers to match these two rows |
| Does everybody fall? 1,000 simulated visits for each kind of person | 55% of those who like the gym end deep | 10% of those who stop at random |
| Is it only the topic? | 57% of the last videos lie to those who like the gym | 40% if it picked at random inside the same topics |
| Does the way out work? 12 videos in simulation | Refusing what misleads: from 7.0 of 10 to 1.7. Staying on the good ones too: 1.2 | Doing nothing: 6.8. Skipping: 4.1 |
| What would a feed lose if it did not lie? | 3% to 5% of the time of somebody who likes the gym, food or the mind | 13% with somebody who falls for every hook |
| How often do our videos lie? | Gym 59%, food 41%, mind 44%, skin 13% | Published counts of real videos: 60%, 42%, 33% to 52%, 6% |

The simulated people are our assumptions: this tests the machine, not people. Every number comes from a script in
[`sim/`](sim) that you can run. Sources, limits and the mistakes we found in our own work are in
[docs/evidence.md](docs/evidence.md).

## What is real and what is invented

- **Real:** the model that learns from you, the burrow it draws, the 47 corrections with their 36 sources, and the official
  steps to clean your feed on TikTok, YouTube and Instagram.
- **Invented:** the 154 videos, their authors and their numbers. Every one is drawn in code, and animals make them all. The burrow "with eyes" is a simulation with your own stops.
  The app says so, and how far off it usually is.

![Some of the videos: animals talking about the gym, food, sleep and the mind](docs/img/videos.jpg)

## Limits we know about

- The mole uses one signal, how long you stay. Real feeds use many more, and the app says so too.
- No health professional has reviewed the corrections yet. They rest on sources such as the WHO, the NHS and the CDC, listed in
  [docs/corrections.md](docs/corrections.md). This is not medical advice.
- The studies of "not interested" refused a whole topic. We found none that refused only what misleads, and none about
  Instagram. The app says it next to the button.
- We have not measured whether it changes what people do.

## Safety and privacy

People are told before they start that some videos lie, can leave at any moment, and always get to see which ones did. There
are no real bodies, weights, calories, substances or methods. When a lie is about something that may be happening to you, its
correction sends you to an adult, a doctor or emergency help. The last page gives free help lines.

Nothing you do leaves the page. The built file tells the browser to refuse every connection (`default-src 'none'`), and a
test checks that the code has nothing that sends or stores. You can save a picture of your burrow: it shows its shape, never the
topics.

## Run it

You need Node 22 or later, and nothing else.

```
npm run dev      # http://localhost:5230
npm run build    # one offline file in dist/
npm test
npm run audit    # repeats the published audit of TikTok inside our feed
npm run bots     # simulated visitors
npm run exit     # simulated people who climb out
npm run price    # what a feed would lose if it did not lie
npm run sources  # opens the 36 sources behind the corrections, and the studies the app names
```

To try it with people, open it with `#friends=1`: it ends with three questions and one line of text to copy, with no name and
no date.

## Similar work

[The Algorithm](https://www.whatsthealgorithm.com) (Decifer Studio),
[Somekone](https://github.com/knicos/genai-somekone) (University of Eastern Finland) and
[Go Viral!](https://www.who.int/news/item/23-09-2021-what-is-go-viral) (University of Cambridge) came before, and they are good.
Ours is about health: it learns from your own stops, takes the lies you watched apart, and lets you practise the way out. No
code from them is used here. The
*New York Times* podcast called Rabbit Hole is not related to this project.

## Credits, and how AI was used

Code, drawings, sounds and texts were made with Claude Code, directed and reviewed by the author. The model inside the feed is
our own and runs on your device. Typefaces: Eczar and Familjen Grotesk, under the
[SIL Open Font License](src/fonts).

MIT License.
