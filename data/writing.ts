import type { WritingTask1, WritingTask2, WritingTestSet } from '@/types';

export const TASK1_LIST: WritingTask1[] = [
  {
    id: 't1-1',
    label: 'Task 1 — A',
    topic: 'Line Graph',
    source: 'IELTS Academic',
    prompt: 'The graph below shows how the balance between owner-occupied and rented homes in England and Wales changed from 1918 to 2011.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.\n\nWrite at least 150 words.',
    chartDesc: 'Line graph showing owned vs rented accommodation from 1918 to 2011',
    chartData: {
      headers: ['Year', 'Owned (%)', 'Rented (%)'],
      rows: [
        ['1918', '23', '77'],
        ['1939', '32', '68'],
        ['1953', '32', '68'],
        ['1961', '44', '56'],
        ['1971', '51', '49'],
        ['1981', '57', '43'],
        ['1991', '67', '33'],
        ['2001', '69', '31'],
        ['2011', '65', '35'],
      ],
    },
    modelAnswer: `The line graph illustrates the proportion of households in owner-occupied and rented accommodation in England and Wales from 1918 to 2011.

Overall, there was a dramatic shift from rented to owned housing over the period, although owned accommodation saw a slight decline towards the end.

In 1918, the vast majority of households — 77% — were in rented accommodation, while only 23% were owner-occupied. This situation changed significantly over subsequent decades. The proportion of owned housing rose steadily, crossing the 50% mark around 1971, when it stood at 51% compared to 49% for rented accommodation. This was the first time that owned housing became the dominant tenure type.

The growth in home ownership continued through the 1980s and 1990s, reaching a peak of 69% in 2001. Meanwhile, rented accommodation fell correspondingly to a low of 31%. However, by 2011, this trend had reversed slightly, with owned accommodation dropping to 65% and rented housing recovering to 35%.

In summary, while home ownership rose substantially over most of the 20th century, there is evidence of a modest resurgence in renting in recent years.`,
    modelBand: '8.0',
    keyVocab: [
      ['owner-occupied', '持ち家'],
      ['rented accommodation', '賃貸住宅'],
      ['tenure', '（不動産の）保有形態'],
      ['dominant', '支配的な、最多の'],
      ['resurgence', '復活、再増加'],
    ],
    structure: [
      { l: 'Introduction', d: 'グラフの概要を1〜2文で言い換え' },
      { l: 'Overview', d: '最も顕著なトレンドを2点まとめる' },
      { l: 'Body 1', d: '1918〜1971年の変化（賃貸優勢→拮抗）' },
      { l: 'Body 2', d: '1971〜2011年の変化（持ち家ピーク→わずかな逆転）' },
    ],
  },
  {
    id: 't1-2',
    label: 'Task 1 — B',
    topic: 'Bar Chart',
    source: 'IELTS Academic',
    prompt: 'The chart below shows the average hours per week that people of different age groups in the UK spent on leisure activities in 2015.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.\n\nWrite at least 150 words.',
    chartDesc: 'Bar chart comparing leisure hours by age group',
    chartData: {
      headers: ['Age Group', 'Watching TV', 'Socialising', 'Exercise', 'Reading'],
      rows: [
        ['16–24', '15', '12', '8', '3'],
        ['25–44', '18', '8', '6', '4'],
        ['45–64', '22', '7', '5', '6'],
        ['65+',   '28', '6', '3', '9'],
      ],
    },
    modelAnswer: `The bar chart illustrates the average number of hours per week that UK residents in four different age groups devoted to four leisure activities in 2015.

Overall, watching television was the most popular leisure activity across all age groups, and the time spent on it increased with age. By contrast, socialising and exercise both declined as people got older.

Among the youngest group (16–24 year olds), watching TV accounted for 15 hours per week, which was the lowest figure for that activity. This group spent the most time socialising, at 12 hours, and the second-highest time exercising, at 8 hours. Reading was the least favoured activity, at only 3 hours.

The pattern shifted considerably in older groups. For those aged 65 and over, television viewing dominated at 28 hours weekly — nearly double the figure for 16–24 year olds. Socialising dropped sharply to just 6 hours, while reading rose to its highest level of 9 hours across all groups. Exercise fell to a low of 3 hours for this oldest cohort.

The 25–44 and 45–64 groups showed a gradual transition between these extremes.`,
    modelBand: '7.5',
    keyVocab: [
      ['leisure activity', '余暇活動'],
      ['devote ... to ~', '〜に費やす'],
      ['account for', '〜を占める'],
      ['cohort', '同年代集団'],
      ['gradual transition', '段階的な移行'],
    ],
    structure: [
      { l: 'Introduction', d: '何のグラフかを言い換え' },
      { l: 'Overview', d: '2つの主要トレンドを指摘' },
      { l: 'Body 1', d: '16–24歳のデータを詳述' },
      { l: 'Body 2', d: '65+を中心に高齢層のデータを対比' },
    ],
  },
  {
    id: 't1-3',
    label: 'Task 1 — C',
    topic: 'Table',
    source: 'IELTS Academic',
    prompt: 'The table below gives information about annual coffee consumption per person in selected countries in 2020.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.\n\nWrite at least 150 words.',
    chartDesc: 'Table of annual coffee consumption per capita (kg) by country',
    chartData: {
      headers: ['Country', 'Consumption (kg/person)', 'Type most consumed'],
      rows: [
        ['Finland',     '12.0', 'Filter'],
        ['Norway',      '9.9',  'Filter'],
        ['Iceland',     '9.0',  'Espresso'],
        ['Denmark',     '8.7',  'Filter'],
        ['Netherlands', '8.4',  'Filter'],
        ['Sweden',      '8.2',  'Filter'],
        ['Japan',       '3.3',  'Canned'],
        ['USA',         '4.2',  'Drip'],
        ['Brazil',      '6.1',  'Espresso'],
        ['UK',          '2.8',  'Instant'],
      ],
    },
    modelAnswer: `The table presents data on per capita annual coffee consumption in ten countries in 2020, along with the most popular type of coffee in each.

Overall, Nordic countries dominated in terms of consumption, while the UK and Japan recorded notably low figures. Filter coffee was the preferred type in the majority of countries.

Finland had by far the highest consumption at 12.0 kg per person annually, followed by Norway at 9.9 kg and Iceland at 9.0 kg. Denmark, the Netherlands, and Sweden also featured among the top six, all consuming between 8.2 and 8.7 kg per person. Filter coffee was the dominant type in all these countries except Iceland, where espresso was preferred.

In contrast, the UK had the lowest consumption at 2.8 kg per person, with instant coffee being the most consumed type. Japan, at 3.3 kg, was similarly low, with canned coffee its primary form. The USA recorded a moderate 4.2 kg, predominantly drip coffee, while Brazil consumed 6.1 kg, mainly espresso.

These figures suggest a strong correlation between Nordic culture and high coffee consumption, as well as distinct national preferences in coffee type.`,
    modelBand: '8.0',
    keyVocab: [
      ['per capita', '一人当たり'],
      ['dominant', '最も多い、支配的な'],
      ['feature among', '〜の中に入る'],
      ['in contrast', '対照的に'],
      ['correlation', '相関関係'],
    ],
    structure: [
      { l: 'Introduction', d: 'テーブルの内容を言い換え' },
      { l: 'Overview', d: '2つの主要傾向（Nordic高消費・UKとJP低消費）' },
      { l: 'Body 1', d: '上位消費国（Nordic）の詳細' },
      { l: 'Body 2', d: '下位消費国（UK・Japan・USA・Brazil）の比較' },
    ],
  },
  {
    id: 't1-4',
    label: 'Task 1 — D',
    topic: 'Pie Chart',
    source: 'IELTS Academic',
    prompt: 'The pie charts below show the proportion of electricity generated from different sources in a European country in 1990 and 2020.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.\n\nWrite at least 150 words.',
    chartDesc: 'Pie chart: electricity generation by source, 2020',
    chartData: {
      headers: ['Source', 'Percentage 2020'],
      rows: [
        ['Natural Gas', '32'],
        ['Renewables',  '28'],
        ['Nuclear',     '22'],
        ['Coal',        '10'],
        ['Oil',          '8'],
      ],
    },
    modelAnswer: `The pie charts illustrate how electricity was generated in a European country in 1990 and 2020, revealing a substantial shift away from fossil fuels and towards cleaner energy sources over the thirty-year period.

In 1990, coal was the dominant source of electricity, accounting for roughly 40% of total generation, while natural gas and nuclear power contributed approximately 25% and 20% respectively. Renewables played a negligible role at just 5%, with oil making up the remainder.

By 2020, the energy mix had changed considerably. Natural gas had become the leading source at 32%, followed by renewables at 28% — an increase of over twenty percentage points compared to 1990. Nuclear power maintained a significant share at 22%. In contrast, coal's contribution fell sharply to just 10%, and oil declined to 8%.

Overall, the most notable trend is the dramatic growth of renewable energy and the corresponding decline of coal, reflecting a broader shift towards lower-carbon electricity generation in Europe.`,
    modelBand: '8.0',
    keyVocab: [
      ['proportion', '割合、比率'],
      ['dominant', '最も多い、支配的な'],
      ['negligible', 'ごくわずかな、無視できる'],
      ['contribution', '貢献、寄与（量）'],
      ['lower-carbon', '低炭素の'],
    ],
    structure: [
      { l: 'Introduction', d: '2つの円グラフの内容を言い換え' },
      { l: 'Overview', d: '最大の変化（石炭減少・再生可能エネルギー増加）' },
      { l: 'Body 1', d: '1990年の電源構成を詳述' },
      { l: 'Body 2', d: '2020年の変化（天然ガス首位・再生可能エネルギー急増・石炭激減）' },
    ],
  },
  {
    id: 't1-5',
    label: 'Task 1 — E',
    topic: 'Bar Chart',
    source: 'IELTS Academic',
    prompt: 'The chart below shows the percentage of male and female students who chose different subjects at a UK university in 2019.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.\n\nWrite at least 150 words.',
    chartDesc: 'Bar chart: subject choices by gender (%) at a UK university, 2019',
    chartData: {
      headers: ['Subject', 'Male (%)', 'Female (%)'],
      rows: [
        ['Engineering',  '72', '28'],
        ['Business',     '54', '46'],
        ['Medicine',     '44', '56'],
        ['Education',    '25', '75'],
        ['Arts',         '38', '62'],
        ['Computing',    '80', '20'],
      ],
    },
    modelAnswer: `The bar chart illustrates the gender breakdown of student enrolment across six academic subjects at a UK university in 2019.

Overall, significant gender imbalances existed in several subjects, with male students dominating technical fields and female students predominating in arts and education-related disciplines.

Computing had the highest proportion of male students at 80%, closely followed by Engineering at 72%. In contrast, female students accounted for 75% of Education enrolments and 62% of Arts students, making these the most female-dominated subjects. Business was relatively balanced, with 54% male and 46% female students.

Medicine was the only STEM subject where women outnumbered men, with 56% female students compared to 44% male. This contrasts sharply with Engineering and Computing, where female representation was particularly low at 28% and 20% respectively.

In summary, while gender parity was approaching in Business and Medicine, a pronounced gender divide persisted in Computing, Engineering, and Education.`,
    modelBand: '7.5',
    keyVocab: [
      ['gender breakdown', '性別の内訳'],
      ['enrolment', '入学（者数）'],
      ['dominate', '支配する、最多を占める'],
      ['predominate', '大部分を占める、優勢である'],
      ['gender parity', '男女同数、ジェンダー平等'],
    ],
    structure: [
      { l: 'Introduction', d: '棒グラフの内容を言い換え' },
      { l: 'Overview', d: '全体的な傾向（男女の偏り）を2文で' },
      { l: 'Body 1', d: '男性優勢の分野（Computing・Engineering）' },
      { l: 'Body 2', d: '女性優勢の分野（Education・Arts）＋例外（Medicine）' },
    ],
  },
  {
    id: 't1-6',
    label: 'Task 1 — F',
    topic: 'Line Graph',
    source: 'IELTS Academic',
    prompt: 'The graph below shows the average daily screen time for teenagers and adults in four countries in 2022.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.\n\nWrite at least 150 words.',
    chartDesc: 'Line graph: average daily screen time (hours) by age group across countries',
    chartData: {
      headers: ['Country', 'Teenagers (hrs)', 'Adults (hrs)'],
      rows: [
        ['USA',       '8.2', '5.4'],
        ['UK',        '7.1', '4.8'],
        ['Japan',     '5.3', '3.9'],
        ['Brazil',    '9.1', '6.2'],
        ['Germany',   '6.4', '4.1'],
        ['Australia', '7.8', '5.0'],
      ],
    },
    modelAnswer: `The line graph illustrates the average number of hours teenagers and adults spent on screens each day across six countries in 2022.

Overall, teenagers consistently recorded higher screen time than adults in every country surveyed. Brazil had the highest figures for both groups, while Japan had the lowest.

Among teenagers, Brazil reported the greatest screen use at 9.1 hours per day, followed closely by the USA at 8.2 hours and Australia at 7.8 hours. Japanese teenagers spent the least time on screens, averaging just 5.3 hours daily — nearly four hours less than their Brazilian counterparts. The UK and Germany fell in the mid-range at 7.1 and 6.4 hours respectively.

The pattern for adults was broadly similar, though the values were lower across the board. Brazilian adults averaged 6.2 hours, the highest recorded, compared to Japanese adults at 3.9 hours. The gap between teenagers and adults ranged from approximately 1.4 hours in Japan to 2.9 hours in Brazil, suggesting that the teenage–adult divide is most pronounced in countries with higher overall screen use.`,
    modelBand: '7.5',
    keyVocab: [
      ['consistently', '一貫して'],
      ['surveyed', '調査された'],
      ['counterpart', '対応する人、同等の人'],
      ['mid-range', '中間帯の'],
      ['pronounced', '顕著な、際立った'],
    ],
    structure: [
      { l: 'Introduction', d: 'グラフの内容を1〜2文で言い換え' },
      { l: 'Overview', d: '全体的な傾向（10代が常に高い・ブラジル最高・日本最低）' },
      { l: 'Body 1', d: '10代のスクリーンタイム（国別比較）' },
      { l: 'Body 2', d: '成人のスクリーンタイム＋10代との差の考察' },
    ],
  },
];

export const TASK2_LIST: WritingTask2[] = [
  {
    id: 't2-1',
    label: 'Task 2 — A',
    topic: 'Technology & Society',
    source: 'IELTS Academic',
    prompt: 'Some people believe that the internet has made the world a better place. Others argue that it has had a negative impact on society.\n\nDiscuss both views and give your own opinion.\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.\n\nWrite at least 250 words.',
    modelAnswer: `The internet has undeniably transformed modern life, but whether this transformation has been entirely positive is a matter of ongoing debate. While there are compelling arguments on both sides, I believe the internet has been, on balance, a force for good.

Those who view the internet positively point to the unprecedented access to information it provides. Students in remote areas, for instance, can now access the same educational resources as their counterparts in major cities, effectively democratising knowledge. Furthermore, the internet has revolutionised communication, enabling people to maintain relationships across vast distances and facilitating international collaboration in business and science. The global response to the COVID-19 pandemic, which relied heavily on internet-based communication and research-sharing, exemplifies this potential.

However, critics raise serious concerns. Social media platforms, in particular, have been linked to rising rates of anxiety and depression, especially among young people, as individuals are exposed to carefully curated portrayals of others' lives. Additionally, the spread of misinformation online poses a genuine threat to democracy, as seen in numerous elections where fabricated content influenced public opinion. Cybercrime and privacy violations further compound these issues.

In my view, while these negative consequences are real and must be addressed through legislation and digital literacy education, they do not outweigh the internet's transformative benefits. The key lies not in restricting the internet but in equipping society with the skills to use it responsibly.

In conclusion, the internet has both improved and complicated our lives. Its overall impact, however, is positive, provided governments and individuals take proactive steps to mitigate its harms.`,
    modelBand: '8.0',
    keyVocab: [
      ['democratising', '民主化する'],
      ['unprecedented', '前例のない'],
      ['misinformation', '誤情報'],
      ['curated', '厳選された'],
      ['proactive', '積極的な、先手を打つ'],
    ],
    structure: [
      { l: 'Introduction', d: 'トピックを紹介し、自分の立場を明示' },
      { l: 'Body 1 — Positive view', d: 'インターネットが良い理由（教育・通信・協力）' },
      { l: 'Body 2 — Negative view', d: 'SNSの弊害・誤情報・サイバー犯罪' },
      { l: 'Body 3 — Own opinion', d: '規制でなく教育でバランスが取れる' },
      { l: 'Conclusion', d: '立場を再確認し、条件付きで肯定' },
    ],
  },
  {
    id: 't2-2',
    label: 'Task 2 — B',
    topic: 'Education',
    source: 'IELTS Academic',
    prompt: 'In many countries, young people are encouraged to work or travel for a year between finishing high school and starting university.\n\nDo the advantages of this outweigh the disadvantages?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.\n\nWrite at least 250 words.',
    modelAnswer: `The concept of a "gap year" — taking time off between secondary school and university to work or travel — has become increasingly popular in many English-speaking countries. Although there are some drawbacks, I believe the benefits of this practice clearly outweigh them.

The most significant advantage is personal development. Young people who travel or work during this period typically gain independence, self-reliance, and cross-cultural understanding that classroom education alone cannot provide. A student who spends six months volunteering abroad, for example, often returns with greater maturity and a clearer sense of purpose — qualities that enhance their university experience and subsequent careers.

In addition, a gap year can help students make more informed academic choices. Many undergraduates switch courses or drop out because they lack a clear direction. Taking time to explore the world or gain work experience can help young people identify their genuine interests, reducing dropout rates and wasted educational resources.

Critics, however, argue that a gap year can disrupt academic momentum. Students may find it difficult to readjust to studying after an extended break. There is also a financial concern: gap year activities such as international travel are costly, making this option inaccessible to students from lower-income backgrounds, potentially widening inequality.

Despite these concerns, the evidence suggests that gap year students perform at least as well academically as those who proceed directly to university, and often report higher levels of motivation and satisfaction. The financial barrier, while real, can be mitigated through working during the gap year itself.

On balance, the personal and academic benefits of a gap year make it a worthwhile experience for those who can manage it responsibly.`,
    modelBand: '8.0',
    keyVocab: [
      ['gap year', 'ギャップイヤー'],
      ['self-reliance', '自立心'],
      ['subsequent', 'その後の'],
      ['readjust', '再適応する'],
      ['mitigate', '軽減する'],
    ],
    structure: [
      { l: 'Introduction', d: 'ギャップイヤーを説明し、立場（利点>欠点）を表明' },
      { l: 'Body 1 — Advantage 1', d: '個人成長（独立心・異文化理解）' },
      { l: 'Body 2 — Advantage 2', d: '学業選択の精度向上・中退率低下' },
      { l: 'Body 3 — Disadvantages', d: '学習リズムの途絶・費用の不公平' },
      { l: 'Conclusion', d: '利点が上回るという立場を再確認' },
    ],
  },
  {
    id: 't2-3',
    label: 'Task 2 — C',
    topic: 'Environment',
    source: 'IELTS Academic',
    prompt: 'Many people argue that individuals can do very little to address climate change and that it is governments and large companies that must take action.\n\nTo what extent do you agree or disagree?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.\n\nWrite at least 250 words.',
    modelAnswer: `Climate change is one of the defining challenges of our era, and there is considerable debate about who bears the primary responsibility for addressing it. While I acknowledge that individual efforts are meaningful, I largely agree that systemic change led by governments and corporations is essential to make a real difference.

The scale of climate change is simply too vast for individual action to resolve. Carbon emissions are dominated by industrial processes, energy production, and transportation networks — systems that individuals cannot alter unilaterally. Research by the Carbon Disclosure Project found that just 100 companies are responsible for 71% of global emissions. No amount of personal recycling or reduced meat consumption can compensate for the output of a single coal-fired power plant.

Moreover, meaningful change requires infrastructure that only governments can provide. The widespread adoption of electric vehicles, for instance, depends on a national charging network; renewable energy uptake requires grid-scale investment. Without policy incentives such as carbon taxes, emissions trading schemes, and stringent environmental regulations, corporations will continue to prioritise profit over sustainability.

That said, individuals are not without influence. Consumer choices collectively shape market incentives: the surge in demand for plant-based foods over the past decade has prompted major food companies to reformulate their products. Civic engagement — voting for climate-conscious politicians, supporting environmental organisations — further amplifies individual impact.

In conclusion, while individual action is not irrelevant, it is insufficient on its own. Governments must legislate boldly, and corporations must be held accountable through regulation and transparency. Individual choices, however, remain a meaningful complement to these systemic measures.`,
    modelBand: '8.5',
    keyVocab: [
      ['systemic', '体系的な、制度的な'],
      ['unilaterally', '一方的に、単独で'],
      ['stringent', '厳格な'],
      ['uptake', '普及、採用'],
      ['complement', '補完するもの'],
    ],
    structure: [
      { l: 'Introduction', d: 'トピック導入 + 「大部分同意」という立場表明' },
      { l: 'Body 1', d: 'スケールの問題（100社が排出量71%）' },
      { l: 'Body 2', d: '政策インフラの必要性（EV充電網・炭素税）' },
      { l: 'Body 3', d: '個人の影響力（消費行動・市民参加）' },
      { l: 'Conclusion', d: '個人は補完的役割・政府・企業が主役という立場再確認' },
    ],
  },
];

export const WRITING_TEST_SETS: WritingTestSet[] = [
  { id: 1, t1: TASK1_LIST[0], t2: TASK2_LIST[0] },
  { id: 2, t1: TASK1_LIST[1], t2: TASK2_LIST[1] },
  { id: 3, t1: TASK1_LIST[2], t2: TASK2_LIST[2] },
];
