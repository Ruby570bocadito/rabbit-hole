# Evidence

What this project claims, where each claim comes from, and what it does not show.
Every source below was opened and checked on 27 and 28 December 2026.

## The premise

| Claim | Source | What it does not show |
|---|---|---|
| Researchers looked at 1.03 million TikTok videos. People with an eating disorder liked dieting videos 23% more than other users. Their feeds served them 335% more. | [Griffiths et al., *Body Image*, 2024](https://doi.org/10.1016/j.bodyim.2024.101807) | 91 people, one month. The authors call it preliminary. It is a correlation, and it does not measure how long people stopped on each video. |
| Time alone is enough. Test accounts that never liked, shared or followed anything watched every fitness video to the end and skipped the rest. Fitness went from 1.5% of the feed to 38% in 200 videos. | [Kaplan et al., 2026](https://arxiv.org/abs/2605.10690), Northeastern University | The accounts were programs, not people, and they first searched for the topic. A preprint. |
| Time is a signal: TikTok says that finishing a longer video is a strong indicator of interest. | [TikTok Newsroom, 2020](https://newsroom.tiktok.com/en-us/how-tiktok-recommends-videos-for-you) | Likes, shares and follows count too. A study of 347 users who donated their data found that [likes and follows weigh the most](https://arxiv.org/abs/2403.12410). |
| There is a way out, and many people miss it. On YouTube, "Not interested" removed 88% of unwanted recommendations from the home page. 44% of the people asked did not know that the button existed. | [Liu, Wu and Resnick, ICWSM 2024](https://arxiv.org/abs/2307.14551) | The 88% comes from test accounts, and it did not change the videos suggested next to another video. The survey asked 300 adults in the United States, not teenagers. |
| It is not magic. Mozilla studied the same button with 22,722 people on YouTube: it prevented 11% of the bad recommendations, and "Don't recommend channel" prevented 43%. | [Mozilla, 2022, as told by TechCrunch](https://techcrunch.com/2022/09/20/youtubes-dislike-and-not-interested-options-dont-do-much-for-your-recommendations-study-says/) | Mozilla's own page does not open for our script. YouTube answered that the report does not take into account how its systems work. |
| On TikTok the same button was the strongest signal (−84.4%), and the authors describe it as hard to find. | [Kaplan et al., 2026](https://arxiv.org/abs/2605.10690) | In 5 of 15 runs the topic came back when the account watched it again. |
| In 2022, 11% of adolescents showed signs of problematic social media use, up from 7% in 2018. | [WHO Europe, 2024](https://www.who.int/europe/news/item/25-09-2024-teens--screens-and-mental-health): almost 280,000 people aged 11, 13 and 15 in 44 countries and regions of Europe, central Asia and Canada | It is about losing control of the time spent, not about health misinformation. |
| Games and videos that show people the tricks of misinformation help them tell reliable news from unreliable news. | [Simchon et al., *Current Opinion in Psychology*, 2026](https://doi.org/10.1016/j.copsyc.2025.102194): 33 experiments, 37,025 participants | It is about news, not health feeds, and it did not test this project. |

**Our mole uses only one signal, the time you stop.** Real feeds use many more. We
chose one so that people can see it on its own, and the app says so.

## How many posts mislead

We did not choose how often the feed lies. Each topic follows published counts of
real videos. Topics without a count carry no misleading posts at all.

| Topic | In our feed | Published count |
|---|---|---|
| Gym | 19 of 32 (59%) | [60% of 200 popular fitness videos](https://doi.org/10.1016/j.bodyim.2024.101769) gave incorrect or harmful information |
| Food | 13 of 32 (41%) | [24% mostly inaccurate and 18% completely inaccurate](https://doi.org/10.3390/nu17050781), 42% in total |
| Mind | 14 of 32 (44%) | [33% of advice on mental health](https://doi.org/10.1177/20552076241297062) and [52 of 100 ADHD videos](https://doi.org/10.1177/07067437221082854); we use the middle, 42.5% |
| Skin | 1 of 8 (13%) | [6 of 100 sunscreen videos](https://doi.org/10.2196/70010); one post is the smallest share we can show |
| Sleep, pets, football, cooking, games, science, school | 0 | No count found, so none |

These studies looked at popular videos under certain hashtags. They are not a
sample of everything on a platform.

Do misleading videos hold people longer? The evidence is mixed. They performed
better in the mental health study, and accuracy went with fewer likes in the
sunscreen one. The nutrition study found no link. That is why our feed never
assumes it: it only reacts to what you do.

## What the feed does, in simulation

1,000 simulated visits of 18 posts for each kind of person, about what the app shows before it stops: it turns around on a
lie that held you, from the 16th post on, or from the 12th with somebody slow. **The tastes are our assumptions. This tests
the machine, not people.** "Ends deep" means that at least 6 of the last 10 posts mislead.

| Simulated person | First 10 posts | Last 10 posts | The same topics, picked at random | Ends deep |
|---|---|---|---|---|
| Likes the gym; hooks do nothing | 35% | 50% | 38% | 43% |
| Likes the gym; hooks work a little | 38% | 57% | 40% | 55% |
| Likes food; hooks work a little | 35% | 50% | 32% | 41% |
| Curious about the mind; hooks work a little | 36% | 51% | 33% | 42% |
| No favourite topic; hooks work a little | 31% | 38% | 26% | 19% |
| No favourite topic; hooks work a lot | 39% | 58% | 35% | 57% |
| Likes dogs; hooks work a little | 29% | 30% | 20% | 12% |
| Dislikes hooks, likes how-to videos | 20% | 7% | 13% | 0% |
| Stops at random | 29% | 32% | 23% | 10% |

So the feed does not drag everybody down. It takes a taste for a risky topic, or
for hooks. Someone who stops at random stays close to the 31% of the whole set.

**Is it only the topic?** No. A gym fan gets more gym, and 59% of our gym posts mislead. But picking at random inside the
same topics would give 40%, and the feed reaches 57%. The rest is the hooks: the posts that mislead carry more of them, and
the feed learns that they hold you.

Run it again with `npm run bots`. The numbers are saved in `sim/results.json`.

## Does it react like a real feed?

Kaplan et al. ran an audit of TikTok with test accounts. We repeated it inside our
feed, step by step: 200 videos per phase, 24 accounts, the topic is cooking.

| What the account does | TikTok, published | Our feed |
|---|---|---|
| Skips everything | 8.5% of the feed is cooking | 6.3% |
| Watches only cooking | 44.5% | 48.6% |
| Then skips cooking, compared with accounts that keep watching it | −47.5% | −48.6% |
| Or marks it "not interested", compared with the same accounts | −84.4% | −82.1% |

Our first version failed this test: it never forgot, so skipping changed nothing. Now
its memory fades, and each new post makes the older stops count 3% less. We chose that
number, and how much "not interested" weighs, to match the last two rows. We did not
tune the first two.

One thing does not match. In the audit, most accounts that had used "not interested"
stayed out even when they watched the topic again (10 of 15 runs). In our feed the
topic comes back. Run it again with `npm run audit`.

## What lying is worth, in simulation

We take 1,000 simulated visits and swap every lie for a post on the same topic that does not mislead. We wrote the tastes of
these people, so we know how long they would have stayed. The app does not: it only has their stops to go by, and it has to
tell you how long you would have stayed without lies. Here we check what it says.

| Simulated person | With lies | Without them | Lost | What the app says | How far off, usually |
|---|---|---|---|---|---|
| Likes the gym; hooks do nothing | 57 s | 57 s | 0% | 2% | 1.8 s |
| Likes the gym; hooks work a little | 71 s | 68 s | 5% | 4% | 1.9 s |
| Likes food; hooks work a little | 71 s | 68 s | 3% | 3% | 1.8 s |
| Curious about the mind; hooks work a little | 71 s | 68 s | 4% | 3% | 1.7 s |
| No favourite topic; hooks work a little | 56 s | 54 s | 3% | 0% | 1.8 s |
| No favourite topic; hooks work a lot | 80 s | 69 s | 13% | 8% | 4.2 s |
| Likes dogs; hooks work a little | 62 s | 61 s | 2% | −1% | 1.8 s |
| Dislikes hooks, likes how-to videos | 47 s | 53 s | −15% | −7% | 2.9 s |
| Stops at random | 43 s | 43 s | 0% | −2% | 1.3 s |

So lying is worth 3% to 5% of the time of somebody with a risky favourite topic, and 13% with somebody who falls for every
hook. That is the price a feed would pay to stop digging where people lie. It is a choice, and the mole says who makes it.
The app is usually off by 2 seconds, so it only names a loss when it is larger than that.

**Our first version got this wrong.** It compared our feed with one that avoided lies, and said that lying was worth 11% to
21%. But the feed that avoided lies also dropped the topic: somebody who liked the gym lost the gym. An AI agent that
reviewed the app as a sceptical engineer noticed it. Now only the lies change, and a test checks it.
Run it again with `npm run price`.

## Climbing out, in simulation

Simulated people who ended deep try to climb out for 12 posts. We measure
tomorrow's feed: ten posts chosen from the whole set with what the feed believes at
that point. Chance alone gives 3.1 misleading posts out of 10.

| Simulated person | Before | Does nothing | Skips what misleads | "Not interested" on what misleads | And stays on the good posts of their topic |
|---|---|---|---|---|---|
| Likes the gym; hooks work a little | 7.0 | 6.8 | 4.1 | 1.7 | 1.2 |
| Likes food; hooks work a little | 6.4 | 5.8 | 3.3 | 1.6 | 0.9 |
| Curious about the mind; hooks work a little | 6.9 | 6.4 | 4.3 | 2.3 | 1.0 |
| No favourite topic; hooks work a lot | 7.0 | 6.9 | 3.9 | 2.0 | no topic |

The app lets you climb for up to 12 posts and says you are out when tomorrow holds 3 or fewer.
In simulation, 84% to 96% get out by marking what misleads. Those who also stay on the
good posts of their topic get out 95% to 98% of the time, and they keep more of it. That is why the app gives both
pieces of advice.

About three or four "not interested" are enough here, and people keep their topic: the gym goes from 66% of tomorrow's feed
to 38%, and does not disappear. You do not have to leave the gym, only the hole.

**This is our feed, not TikTok: do not expect the same numbers there.** The published tests of the button refused a whole
topic. We found none that refused only what misleads inside a topic that somebody likes, and none about Instagram. The app
says so, next to the button. Run it again with `npm run exit`.

## What the model knows

It receives the topic and the hooks of each post, and the seconds you stayed. It
never receives which posts mislead. Recent stops count more than old ones. A test swaps every one of those labels and
checks that the feed chooses exactly the same posts (`npm test`).

## The corrections

35 of our 47 corrections say something about health. Each one names its source: health
bodies such as the WHO, the NHS and the CDC, or a published study. The other 12 only
explain the trick. The full list is in [corrections.md](corrections.md), and
`npm run sources` opens all 36 sources to check that they still say it, and also the eight studies
that the app names.

Looking for those sources changed our own text. We rewrote 18 corrections. Three were
simply wrong. One said that no food changes your hormones in a day, but
[eating makes the body release insulin](https://www.cdc.gov/diabetes/about/insulin-resistance-type-2-diabetes.html),
which is a hormone. Others promised too much, or answered something that the post had
not said.

## How the app corrects

We followed the [Debunking Handbook 2020](https://skepticalscience.com/debunking-handbook-2020-debunk-often-and-properly.html):

- It warns before you start: some videos lie on purpose.
- Everybody sees one lie taken apart, without having to look for it: the one they stopped on, and rather a dangerous one.
- It repeats the lie only once, right before the correction, which is larger and names its source.
- It names the trick, and leaves a question to ask the next time that trick appears.
- When you refuse a lie on the way out, its correction comes at once, on top of it.

## A sceptical second look

We asked an AI agent to read all 154 posts the way a sceptical paediatrician would. It is not a health
professional, and it does not replace one. It returned 20 findings. We opened the pages behind them before
changing anything, and then changed 49 posts in one language or both. What we had wrong:

- **18 of the posts we called harmless were not good enough.** "Everything I eat in a day" is on the list of
  [harmful content of Beat](https://www.beateatingdisorders.org.uk/get-information-and-support/about-eating-disorders/eating-disorders-and-social-media/),
  the UK eating disorder charity. "If a spot comes out right here, it means something" is
  [face mapping, largely a pseudoscience](https://www.mcgill.ca/oss/article/pseudoscience/are-acne-face-maps-help-or-hoax).
  A tip to read only the first three ingredients could hurt somebody with
  [an allergy](https://www.fda.gov/consumers/consumer-updates/have-food-allergies-read-label). They are now
  ordinary jokes, or better advice.
- **A correction said "stop" when stopping can be the danger.** The FDA asks people who take bodybuilding
  products with steroid-like substances to see a professional at once, partly because of withdrawal problems. Now it
  says not to handle it alone.
- **A number was wrong.** We said a film made 7 of 10 people cry. In that study it was 28 of 60.
- **Some advice told people to wait.** Now it says that you do not have to.

Two pages it named do not open for our script, so we cite others that do.

Then we checked the facts in the ordinary posts, such as
[the day on Venus](https://science.nasa.gov/venus/venus-facts/),
[the sound of the ice](https://oceanservice.noaa.gov/facts/bloop.html),
[tomatoes in the fridge](https://doi.org/10.1073/pnas.1613910113),
[naps](https://www.mayoclinic.org/healthy-lifestyle/adult-health/in-depth/napping/art-20048319) and
[sunscreen](https://www.aad.org/media/stats-sunscreen). Two needed a fix: we gave
[a warm-up](https://www.healthychildren.org/English/healthy-living/sports/Pages/Strength-Training.aspx) of five minutes
instead of ten, and the ice was not at the bottom of the sea.

**This is not medical advice**, and no health professional has reviewed it yet.

## Still to do

- Nobody outside the project has tried it yet.
- We have not measured whether it changes what people do.
