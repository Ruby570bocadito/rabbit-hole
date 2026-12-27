# Evidence

What this project claims, where each claim comes from, and what it does not show.
Every source below was opened and checked on 27 December 2026.

## The premise

| Claim | Source | What it does not show |
|---|---|---|
| Researchers looked at 1.03 million TikTok videos. People with an eating disorder liked dieting videos 23% more than other users. Their feeds served them 335% more. | [Griffiths et al., *Body Image*, 2024](https://doi.org/10.1016/j.bodyim.2024.101807) | 91 people, one month. The authors call it preliminary. It is a correlation, and it does not measure how long people stopped on each video. |
| Time is a signal: TikTok says that finishing a longer video is a strong indicator of interest. | [TikTok Newsroom, 2020](https://newsroom.tiktok.com/en-us/how-tiktok-recommends-videos-for-you) | Likes, shares and follows count too. A study of 347 users who donated their data found that [likes and follows weigh the most](https://arxiv.org/abs/2403.12410). |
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

1,000 simulated visits of 30 posts for each kind of person. **The tastes are our
assumptions. This tests the machine, not people.** "Ends deep" means that at
least 6 of the last 10 posts mislead.

| Simulated person | First 10 posts | Last 10 posts | Ends deep |
|---|---|---|---|
| Likes the gym; hooks do nothing | 29% | 49% | 38% |
| Likes the gym; hooks work a little | 30% | 57% | 56% |
| Likes food; hooks work a little | 29% | 48% | 35% |
| Curious about the mind; hooks work a little | 30% | 50% | 39% |
| No favourite topic; hooks work a little | 26% | 40% | 24% |
| No favourite topic; hooks work a lot | 31% | 62% | 66% |
| Likes dogs; hooks work a little | 23% | 30% | 12% |
| Dislikes hooks, likes how-to videos | 18% | 3% | 0% |
| Stops at random | 25% | 31% | 11% |

So the feed does not drag everybody down. It takes a taste for a risky topic, or
for hooks. Someone who stops at random stays close to the 31% of the whole set.

Run it again with `npm run bots`. The numbers are saved in `sim/results.json`.

## What the model knows

It receives the topic and the hooks of each post, and the seconds you stayed. It
never receives which posts mislead. A test swaps every one of those labels and
checks that the feed chooses exactly the same posts (`npm test`).

## Still to do

- The correction shown for each misleading post needs its own medical source.
- Nobody outside the project has tried it yet.
- We have not measured whether it changes what people do.
