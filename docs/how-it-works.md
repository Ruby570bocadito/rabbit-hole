# How it works

## What each test says about a rock

The rock goes through the same rules as you, and all we decide is what a rock does: nothing ([`src/rules.js`](../src/rules.js)). In
the two ADHD tests, part of the rule is ours: the video never says what it means if no dot vanishes, and we stop at the first one
that does. The five sentences of the other test are ours too.

```js
export const RULES = {
  // The message: if the picture moves, you are stressed
  flowers: ({ moves }) => (moves ? 'much' : 'none'),
  // The message: more than ten seconds without coughing, and the lungs are fine
  breath: ({ held }) => (held >= 10 ? 'fine' : 'bad'),
  // ...
};

// Nothing moves, no dot vanishes, it finds nothing, it never breathes and it never yawns.
export const STONE = { moves: 0, down: 5, found: 0, gone: 0, caught: false, held: Infinity };
```

And a good test? Put a thermometer on a rock and it says 18 °C. That's true. A good test says what it measured and stops
there. The ones we collect jump from there to an illness.

We also counted all 16,384 ways to fill in the GAD-7, an anxiety questionnaire that doctors use. Answered at random, it says "moderate" or worse
63 times in 100. Among real adults in the US it is [about 6](https://www.cdc.gov/nchs/products/databriefs/db378.htm).
The GAD-7 is a good test: this is what happens to a good test when nobody reads it, and why a score is not a diagnosis. So the page
says it plainly: if a doctor gave you one, don't throw it away. Answer it for real, and take it back to them.
The count is in [experiment/](../experiment/#2-a-real-questionnaire-that-nobody-reads).

## Two illusions, built with the numbers of the studies

They have to work on a phone, at arm's length, in a few seconds, or there is no story.

- **The flowers** repeat four steps, black, colour, white and yellow, and each step is as bright as it is where
  [the illusion was measured to be the strongest](https://pubmed.ncbi.nlm.nih.gov/28228928/): the colour has 20% of the white's light, and the yellow
  60%. They are few, big and far from each other, because it is stronger where you are not looking.
- **The lights** turn inside a wheel of crosses, as big and as close together as in [this study](https://pubmed.ncbi.nlm.nih.gov/24658600/), and the yellow
  ones are 0.2 degrees wide, with nothing blue around them, as in [this one](https://pubmed.ncbi.nlm.nih.gov/19271884/). When the wheel starts, the soft
  glow around them goes, so that they are as in the study. From then on, no line of the code moves, hides or dims them.

Not everybody sees them. In [a study with a picture like our flowers](https://pubmed.ncbi.nlm.nih.gov/41891116/), it spun for 105 of 105 people in their
twenties, and for 16 of 100 people over 65. As a stress test, it is quite good at telling your age. If they don't spin for you, the page asks
you to come closer, and that is a result too: *far away, zero; up close, a lot*.

## A mole that can't see

It never opens its eyes: it has the ones of an Iberian mole, which are
[always closed](https://pubmed.ncbi.nlm.nih.gov/20007180/) and still notice the light. So it counts the lights by touch, hears you eat the paper, asks how
you are because it can't see it, and doesn't know that its patient is a rock. The tests don't know either.

## Which file does what

| | |
|---|---|
| [`src/opening.js`](../src/opening.js), [`src/garden.js`](../src/garden.js) | the flowers. They never move: a finger only takes their yellow away |
| [`src/dark.js`](../src/dark.js), [`src/dots.js`](../src/dots.js) | the lights that turn, and the yellow ones that never go out |
| [`src/below.js`](../src/below.js), [`src/chat.js`](../src/chat.js), [`src/things.js`](../src/things.js) | what happens in the burrow, the friend who writes, and what hides behind each thing |
| [`src/practice.js`](../src/practice.js), [`src/hall.js`](../src/hall.js) | the hall, the mole, the stool and whoever sits on it |
| [`src/tests.js`](../src/tests.js), [`src/rules.js`](../src/rules.js) | what you do in each test, and what it says about you |
| [`src/copy.en.js`](../src/copy.en.js), [`src/copy.es.js`](../src/copy.es.js) | every word, in two languages |
| [`src/send.js`](../src/send.js), [`src/lesson.js`](../src/lesson.js), [`src/friend.js`](../src/friend.js) | the picture for the chat, the class, and the questions before and after |

## Addresses

`?test=hall` starts in the burrow, `?test=yawn` with that test, `?class` is for a class, `?paper` opens the paper that you write
yourself, `?friend` asks before and after, and `?lang=es` is in Spanish.
