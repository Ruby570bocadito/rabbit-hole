// Where everything the mole says comes from. We opened and read all of these pages in December 2026.
//
// `check` is what must still be on the page for our words to stand, and `from` is the page to look at when the
// one worth opening is only its summary. `npm run sources` opens every link and looks for it.

const source = (by, title, url, check) => ({ by, title, url, check });
// Studies are checked on Europe PMC, which has an open API.
const paper = (by, title, pmid, check) => ({ ...source(by, title, `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`, check), pmid });

export const SOURCES = {
  // The yellow dots
  viral: source('Lead Stories, 2022', 'This test will not tell you if you have ADHD', 'https://leadstories.com/hoax-alert/2022/06/fact-check-this-test-will-not-tell-you-if-you-have-adhd.html', /ADHD cannot be diagnosed in the way this test describes/i),
  bonneh: paper('Bonneh and others, 2001', 'Motion-induced blindness in normal observers', 11459058, /normal-sighted observers/i),
  mib: source('Bonneh and Donner, 2011', 'Motion induced blindness', 'https://web.archive.org/web/20261107082440/http://www.scholarpedia.org/article/Motion_induced_blindness', /Most observers experience the phenomenon from the first exposure/i),
  mcewen: paper('McEwen and others, 2020', 'Motion-induced blindness and attention-deficit/hyperactivity traits', 31999150, /MIB illusion increased with more ADH traits/i),
  // Ten seconds without air
  who: source('WHO, 2020', 'Myth busters', 'https://web.archive.org/web/20200501202423/https://www.who.int/emergencies/diseases/novel-coronavirus-2019/advice-for-public/myth-busters', /can even be dangerous/i),
  breath: source('Full Fact, 2020', 'This breath test cannot show if you have the coronavirus', 'https://fullfact.org/online/coronavirus-water-breath-test-bad-advice/', /There is no evidence to suggest this test can show/i),
  younus: source('Dr Faheem Younus, 2020', 'Myth: holding your breath for ten seconds', 'https://thelogicalindian.com/fact-check/self-diagnose-covid-19-breath-10-second-fibrosis-lungs-21930', /many elderly without the virus won.t be able to do it/i),
  nhs: source('NHS', 'Shortness of breath', 'https://www.nhs.uk/symptoms/shortness-of-breath/', /severe difficulty breathing/i),
  fear: source('NHS', 'Anxiety, fear and panic', 'https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/feelings-and-symptoms/anxiety-fear-panic/', /struggling to cope with anxiety, fear or panic/i),
  // What to tell a friend, and who a test was tested on
  friend: source('NHS', 'Helping others', 'https://www.nhs.uk/every-mind-matters/supporting-others/helping-others/', /open questions that start with .how.*go to professional appointments with them/is),
  secret: source('988 Lifeline', 'Help someone else', 'https://988lifeline.org/help-someone-else/', /sworn to secrecy/i),
  canada: source('9-8-8 Canada', 'How to get help for someone else', 'https://988.ca/', /how to get help for someone else/i),
  line: source('Ministerio de Sanidad', 'Línea 024', 'https://www.sanidad.gob.es/linea024/home.htm', /familiares y allegados/i),
  rise: source('Snopes, 2024', 'Can the sit-to-stand test predict your longevity?', 'https://www.snopes.com/fact-check/sit-to-stand-test/', /2,002 people aged 51 to 80/i),
  // What to write down for a doctor
  gp: source('YoungMinds', 'How to speak to your GP', 'https://www.youngminds.org.uk/young-person/your-guide-to-support/how-to-speak-to-your-gp/', /when they happen, and how they affect your daily life/i),
  tell: source('NIMH', 'Tips for talking with your health care provider', 'https://www.nimh.nih.gov/health/publications/tips-for-talking-with-your-health-care-provider', /be specific about when they started/i),
  // A yawn
  yawns: source('YourTango', 'You can immediately tell if someone is a psychopath just by doing this around them', 'https://www.yourtango.com/self/are-yawns-contagious-psychopaths-research-reveals-truth', /the psychopath will not .catch. a yawn/i),
  rundle: source('Baylor University, 2015', 'People with psychopathic traits are less likely to catch a contagious yawn', 'https://www.eurekalert.org/news-releases/874751', /the other person is a psychopath/i),
  gallup: paper('Gallup and others, 2021', 'People that score high on psychopathic traits are less likely to yawn contagiously', 34893649, /tiredness was the strongest predictor across all models/i),
  msd: source('MSD Manual', 'Antisocial personality disorder', 'https://www.msdmanuals.com/professional/psychiatric-disorders/personality-disorders/antisocial-personality-disorder-aspd', /diagnosed only in people ≥ 18 years/i),
  // Put a finger down
  street: source('34th Street Magazine, 2023', 'Teens, TikTok and the mental health videos', 'https://www.34st.com/article/2023/10/mental-health-awareness-neurodiversity-adhd-autism-anxiety', /If you put more than six fingers down, you might have ADHD/i),
  forer: source('Forer, 1949, in the Skeptic’s Dictionary', 'The Forer effect', 'https://skepdic.com/forer.html', /average evaluation was 4\.26/i),
  nimh: source('NIMH, 2024', 'ADHD: what you need to know', 'https://www.nimh.nih.gov/health/publications/attention-deficit-hyperactivity-disorder-what-you-need-to-know', /two or more settings/i),
  // The ball that turns, and the two halves of the brain
  dancer: source('Live Science, 2010', 'True meaning of the silhouette illusion revealed', 'https://www.livescience.com/9192-true-meaning-silhouette-illusion-revealed.html', /Kayahara/),
  sides: source('Scienceline, 2007', 'The spinning girl, and the right and left sides of the brain', 'https://scienceline.org/2007/10/ask-hsu-spinning-girl-right-left-brain-hemispheres/', /language ability tends to be localized in the left/i),
  nielsen: paper('Nielsen and others, 2013', 'An evaluation of the left-brain vs. right-brain hypothesis', 23967180, /not consistent with a whole-brain phenotype/i),
  // How many colours
  cones: source('Snopes, 2015', 'Do some people have a 4th retinal cone?', 'https://www.snopes.com/fact-check/people-4th-retinal-cone/', /impossible for an online test to investigate tetrachromacy/i),
  tetra: source('Cleveland Clinic', 'Tetrachromacy', 'https://my.clevelandclinic.org/health/articles/tetrachromacy', /only a few confirmed cases/i),
  // Find the letter
  maldita: source('Maldita.es, 2018', 'No, this viral message does not predict Alzheimer’s (in Spanish)', 'https://maldita.es/malditaciencia/20181206/no-este-mensaje-viral-no-predice-el-alzheimer-pero-todo-suma-para-entrenar-el-cerebro/', /alzh[eé]imer/i),
  tfc: source('Taiwan FactCheck Center', 'Finding a C, a 6 and an N does not mean you can skip the neurologist (in Chinese)', 'https://tfc-taiwan.org.tw/?p=108131', /阿茲海默/),
  // The picture that moves
  conway: paper('Conway and others, 2005', 'Neural basis for a powerful static motion illusion', 15944393, /Most people see movement in Figure 1, although the image is static/i),
  snakes: paper('Atala-Gérard and Bach, 2017', 'Rotating snakes illusion: quantitative analysis reveals a region in luminance space with opposite illusory rotation', 28228928, /are around \(20%, 60%\)/i),
  ages: paper('Fujita and others, 2026', 'Age-related differences in perception of the rotating snakes illusion', 41891116, /105\/105.*16\/100/is),
  wheels: source('Lead Stories, 2024', 'Optical illusion is not a stress test designed by a Japanese neurologist', 'https://leadstories.com/hoax-alert/2024/08/fact-check-optical-illusion-is-not-stress-test-designed-by-japanese-neurologist-art-from-ukrainian-graphic-designer.html', /no scientific evidence backing the claim that optical illusions are related to stress/i),
  stress: source('NIMH', 'I’m so stressed out!', 'https://www.nimh.nih.gov/health/publications/so-stressed-out-fact-sheet', /struggling to cope/i),
  // Any test: what comes out if nobody reads the questions
  azar: paper('Zorowitz and others, 2023', 'Inattentive responding can induce spurious associations between task behaviour and symptom measures', 37414886, /careless responders on these surveys will show apparently elevated symptom levels/i),
  gad: source('University of Washington', 'GAD-7: the questions and the scores', 'https://www.hiv.uw.edu/page/mental-health-screening/gad-7', /Score 10-14: Moderate Anxiety/i),
  nchs: source('US health survey, 2019', 'Symptoms of generalized anxiety disorder among adults', 'https://www.cdc.gov/nchs/products/databriefs/db378.htm', /9\.5%, 3\.4%, and 2\.7% of adults/i),
  // Why a stone, and how the idea can be misused
  water: source('CDC, 2020 (page 34)', 'The control with water in a COVID test', 'https://www.fda.gov/media/134922/download', /nuclease ?- ?free water in the[\s\S]*Invalidate the run/i),
  leber: { ...source('Dorsch and Kolt, 2019', 'The meat loaf test (in German)', 'https://link.springer.com/article/10.1007/s15007-019-1859-0', /Leberk\S{1,6}se-Test/i), from: 'https://api.crossref.org/works/10.1007/s15007-019-1859-0' },
  meat: source('20 Minuten, 2020', 'Devices cannot tell a corpse from a meat loaf (in German)', 'https://www.20min.ch/story/bioresonanz-geraete-unterscheiden-nicht-zwischen-leiche-und-fleischkaese-793104102704', /sogar besser als derjenige von Studienautor Dorsch/i),
  papaya: source('SBS News, 2020', 'Tanzania says tests showed coronavirus in a goat and a pawpaw', 'https://www.sbs.com.au/news/tanzania-says-faulty-who-test-kits-showed-coronavirus-in-a-goat-and-a-pawpaw', /have been rejected by the World Health Organization/i),
  // How much of this there is on TikTok
  yeung: paper('Yeung and others, 2022', 'TikTok and ADHD', 35196157, /52%.{0,40}misleading/i),
  verma: paper('Verma and Sinha, 2025', 'The #adhdtest videos', 39422639, /92% \( ?n ?= ?46 ?\) were misleading/i),
  schiros: paper('Schiros and others, 2025', 'What false ADHD videos do to what you know', 40471415, /significantly less accurate ADHD knowledge, but higher confidence/i),
  hoes: paper('Hoes and others, 2024', 'Fighting misinformation also makes people doubt what is true', 38858544, /negatively impact the credibility of factual information/i),
  kim: paper('Kim and others, 2021', 'Correcting with humour and without it', 32633151, /non-humor correction outperformed the humor correction/i),
  // Classes that teach how to question a health claim
  ihc: paper('Chesire and others, 2024', 'Critical thinking about health choices, one year later', 39478569, /25\.6%.{0,40}more students in the intervention schools/i),
  turuba: paper('Turuba and others, 2025', 'Mental health content on TikTok', 39839955, /misleading in 33\.0% of videos/i),
};
