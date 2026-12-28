// Where the corrections come from. All of these pages were opened and read on 27 December 2026.
//
// `check` is what must still be on the page for the correction to stand.
// `node tools/check-sources.mjs` opens every link and looks for it.

const source = (by, title, url, check) => ({ by, title, url, check });
// Studies are checked on Europe PMC, which has an open API.
const paper = (by, title, pmid, check) => ({ ...source(by, title, `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`, check), pmid });

export const SOURCES = {
  // Public health bodies
  'who-activity': source('WHO', 'Physical activity', 'https://www.who.int/news-room/fact-sheets/detail/physical-activity', /any amount of physical activity is better than none/i),
  'who-diet': source('WHO', 'Healthy diet', 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet', /exact make-up .* will vary depending on individual/i),
  'who-uv': source('WHO', 'Ultraviolet radiation', 'https://www.who.int/news-room/fact-sheets/detail/ultraviolet-radiation', /Use broad-spectrum sunscreen/i),
  'nhs-palpitations': source('NHS', 'Heart palpitations', 'https://www.nhs.uk/symptoms/heart-palpitations/', /they do not go away or .*chest pain .*shortness of breath .*feeling faint/i),
  'nhs-puberty': source('NHS', 'Early or delayed puberty', 'https://www.nhs.uk/conditions/early-or-delayed-puberty/', /any time between the ages of 8 and 14/i),
  'nhs-intolerance': source('NHS', 'Food intolerance', 'https://www.nhs.uk/conditions/food-intolerance/', /not cut foods out .* without the advice/i),
  'nhs-labels': source('NHS', 'How to read food labels', 'https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/how-to-read-food-labels/', /must have a list of ingredients/i),
  'nhs-anxiety': source('NHS', 'Generalised anxiety disorder', 'https://www.nhs.uk/mental-health/conditions/generalised-anxiety-disorder-gad/', /manage your symptoms, but it may take time/i),
  'nhs-cbt': source('NHS', 'Cognitive behavioural therapy', 'https://www.nhs.uk/tests-and-treatments/cognitive-behavioural-therapy-cbt/', /between 5 and 15 sessions/i),
  'nhs-talking': source('NHS', 'Talking therapies', 'https://www.nhs.uk/tests-and-treatments/talking-therapies/', /listen to you and help you/i),
  'nhs-antidepressants': source('NHS', 'Antidepressants', 'https://www.nhs.uk/medicines/antidepressants/', /Do not stop taking an antidepressant suddenly/i),
  'nhs-tremor': source('NHS', 'Tremor or shaking hands', 'https://www.nhs.uk/symptoms/tremor-or-shaking-hands/', /before you stop taking any prescribed medicine/i),
  'nhs-eating': source('NHS', 'Eating disorders', 'https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/behaviours/eating-disorders/overview/', /be secretive and defensive about their eating/i),
  'nhs-hypermobility': source('NHS', 'Joint hypermobility syndrome', 'https://www.nhs.uk/conditions/joint-hypermobility-syndrome/', /checking the flexibility of your joints/i),
  'cdc-gummies': source('CDC', 'Severe illness after eating gummies and chocolate bars', 'https://www.cdc.gov/han/2024/han00509.html', /might contain undisclosed ingredients/i),
  'cdc-adhd-signs': source('CDC', 'Symptoms of ADHD', 'https://www.cdc.gov/adhd/signs-symptoms/index.html', /normal for children to have trouble focusing/i),
  'cdc-adhd-diagnosis': source('CDC', 'Diagnosing ADHD', 'https://www.cdc.gov/adhd/diagnosis/index.html', /no single test to diagnose ADHD/i),
  'nccih-detox': source('NIH, NCCIH', 'Detoxes and cleanses', 'https://www.nccih.nih.gov/health/detoxes-and-cleanses-what-you-need-to-know', /no compelling research/i),
  'nccih-natural': source('NIH, NCCIH', "Natural doesn't necessarily mean safer", 'https://www.nccih.nih.gov/health/know-science/natural-doesnt-mean-better', /not without side effects/i),
  'fda-bodybuilding': source('FDA', 'Bodybuilding products can be risky', 'https://www.fda.gov/consumers/consumer-updates/caution-bodybuilding-products-can-be-risky', /(?=.*may illegally contain steroids)(?=.*dangerous withdrawal problems)/i),
  'fda-supplements': source('FDA', 'Questions and answers on dietary supplements', 'https://www.fda.gov/food/information-consumers-using-dietary-supplements/questions-and-answers-dietary-supplements', /talk to their doctor, pharmacist/i),
  'medline-injuries': source('MedlinePlus', 'Sports injuries', 'https://medlineplus.gov/sportsinjuries.html', /Continuing to play or exercise can cause more harm/i),
  'ftc-scams': source('US Federal Trade Commission', 'Common health scams', 'https://consumer.ftc.gov/articles/common-health-scams', /one product cures lots of different/i),
  'uk-coercion': source('UK Home Office', 'Controlling or coercive behaviour', 'https://www.gov.uk/government/publications/controlling-or-coercive-behaviour-statutory-guidance-framework/controlling-or-coercive-behaviour-statutory-guidance-framework-accessible', /Isolating the victim from family, friends, colleagues and professionals/i),

  // Professional bodies
  'bda-detox': source('British Dietetic Association', 'Detox diets', 'https://www.bda.uk.com/resource/detox-diets.html', /(?=.*built-in ability to .?detoxify)(?=.*laxative, which is not without risk)/i),
  'childnet-grooming': source('Childnet', 'Online grooming', 'https://www.childnet.com/help-and-advice/online-grooming/', /asking them to keep secrets/i),
  'kidshealth-abuse': source('Nemours KidsHealth', 'Child abuse', 'https://www.nemours.org/kidshealth/parents/articles/child-abuse.html', /should tell a trusted adult/i),
  'kidshealth-prescriptions': source('Nemours KidsHealth', 'Prescription drug abuse', 'https://kidshealth.org/en/teens/prescription-drug-abuse.html', /never use someone else.s prescription/i),

  // Studies and reviews
  'aap-2016': paper('LaBotz and others, Pediatrics, 2016', 'Use of performance-enhancing substances', 27354458, /does not produce significant gains over those seen with the onset of puberty/i),
  'aap-2024': paper('Brenner and others, Pediatrics, 2024', 'Overuse injuries, overtraining, and burnout', 38247370, /without sufficient recovery/i),
  'damas-2018': paper('Damas and others, Eur J Appl Physiol, 2018', 'The development of muscle hypertrophy', 29282529, /after ~ ?18 sessions/i),
  'gracanin-2015': paper('Gračanin and others, Motiv Emot, 2015', 'Why crying does and sometimes does not alleviate mood', 26500382, /28 .{0,30}criers and 32 non.?criers/i),
  'green-2011': paper('Green and others, J Clin Oncol, 2011', 'Reduced melanoma after regular sunscreen use', 21135266, /preventable by regular sunscreen use/i),
  'lamon-2021': paper('Lamon and others, Physiol Rep, 2021', 'Sleep deprivation and muscle protein synthesis', 33400856, /reduced muscle protein synthesis by 18/i),
  'or-2019': paper('Or and others, J Adolesc Health, 2019', "Dietary supplements' harmful effects on young people", 31176525, /almost three times the risk/i),
  'tucker-2018': paper('Tucker and others, 2018', 'Unapproved drugs found in dietary supplements', 30646238, /82 of 92/i),
};

// What the feed itself rests on: how often real videos mislead, and how real feeds react.
// `from` is the page to check when the one worth opening is only its summary.
export const STUDIES = {
  kaplan: { ...source('Kaplan and others, 2026', "When 'For You' isn't for you", 'https://arxiv.org/abs/2605.10690', /(?=.*76 \(38%\))(?=.*total decrease of 84\.4%)/i), from: 'https://arxiv.org/html/2605.10690' },
  liu: source('Liu and others, 2024', 'How to train your YouTube recommender', 'https://arxiv.org/abs/2307.14551', /88%.*44%/i),
  mozilla: source('Mozilla, 2022', 'Does this button work?', 'https://techcrunch.com/2022/09/20/youtubes-dislike-and-not-interested-options-dont-do-much-for-your-recommendations-study-says/', /(?=.*Mozilla)(?=.*11%)/i),
  griffiths: paper('Griffiths and others, 2024', 'Does TikTok contribute to eating disorders?', 39504757, /(?=.*1\.03 million TikTok videos)(?=.*\+335 ?%)/i),
  pryde: paper('Pryde and others, 2024', 'Fitspiration videos on TikTok', 39013285, /60 ?% of videos presented incorrect or harmful information/i),
  zeng: paper('Zeng and others, 2025', 'The accuracy of nutrition content on TikTok', 40077651, /24% were mostly inaccurate, and 18% completely inaccurate/i),
  turuba: paper('Turuba and others, 2025', 'Mental health content on TikTok', 39839955, /misleading in 33\.0% of videos/i),
  yeung: paper('Yeung and others, 2022', 'TikTok and ADHD', 35196157, /52%.{0,40}misleading/i),
};
