import type { SpeakingData, PhraseCategory } from '@/types';

export const SPEAKING_DATA: SpeakingData = {
  part1: [
    {
      topic: '仕事・学業',
      topicEn: 'Work & Study',
      vocab: [
        ['occupation', '職業'],
        ['commute', '通勤する'],
        ['deadline', '締め切り'],
        ['colleague', '同僚'],
        ['rewarding', 'やりがいのある'],
      ],
      questions: [
        {
          q: 'What do you do — are you a student or do you work?',
          answers: [
            "I'm currently a university student studying computer science. I'm in my final year, so I spend most of my time on my thesis and preparing for job hunting.",
            "I work as a software engineer at a tech company. My job mainly involves developing web applications, which I find quite rewarding despite the tight deadlines.",
          ],
        },
        {
          q: 'Do you enjoy your studies / work? Why?',
          answers: [
            "I do enjoy it, for the most part. I love the problem-solving aspect — there's a real sense of satisfaction when something finally works after hours of debugging.",
            "It's a mixed bag, to be honest. The work itself is interesting, but the long hours can be draining, especially close to product releases.",
          ],
        },
        {
          q: 'What would your ideal job be?',
          answers: [
            "Ideally, I'd love to work in a field that combines technology and social impact — something like developing apps for healthcare or education in developing countries.",
          ],
        },
      ],
    },
    {
      topic: '趣味・余暇',
      topicEn: 'Hobbies & Leisure',
      vocab: [
        ['leisure time', '余暇時間'],
        ['unwind', 'リラックスする'],
        ['pastime', '趣味、娯楽'],
        ['avid', '熱心な'],
        ['pursue', '追求する'],
      ],
      questions: [
        {
          q: 'What do you do in your free time?',
          answers: [
            "I'm an avid runner — I try to run about 40 kilometres a week. It's a great way to unwind after a long day at university.",
            "I enjoy cooking, particularly Japanese and Italian cuisine. I find it relaxing, and it's also a practical skill.",
          ],
        },
        {
          q: 'Did you have different hobbies when you were a child?',
          answers: [
            "Yes, definitely. I used to be obsessed with drawing and building things with LEGO. I was much more creative as a child than I am now, I think.",
          ],
        },
        {
          q: 'Is it important to have hobbies? Why?',
          answers: [
            "Absolutely. Hobbies give you a sense of identity outside of work or study. They also provide a mental break, which I think is crucial for productivity and overall wellbeing.",
          ],
        },
      ],
    },
    {
      topic: '故郷・住んでいる場所',
      topicEn: 'Hometown & Accommodation',
      vocab: [
        ['outskirts', '郊外、周辺部'],
        ['vibrant', '活気のある'],
        ['densely populated', '人口密度が高い'],
        ['infrastructure', 'インフラ'],
        ['commute', '通勤'],
      ],
      questions: [
        {
          q: 'Where are you from?',
          answers: [
            "I'm from Osaka, which is Japan's second-largest city. It's known for its vibrant food culture and friendly people — they say Osakans will go bankrupt eating out because the food is so good.",
          ],
        },
        {
          q: 'Do you prefer living in a city or the countryside?',
          answers: [
            "I prefer cities, mainly for the convenience. Public transport, job opportunities, and cultural events are all far more accessible. That said, I do appreciate the tranquillity of the countryside when I visit.",
          ],
        },
        {
          q: 'Has your hometown changed much in recent years?',
          answers: [
            "Enormously. When I was growing up, there was very little international tourism, but now the city centre is always packed with foreign visitors. The infrastructure has improved a lot, but housing prices have risen sharply too.",
          ],
        },
      ],
    },
  ],

  part2: [
    {
      topic: '思い出に残る旅行',
      topicEn: 'A Memorable Trip',
      vocab: [
        ['itinerary', '旅程'],
        ['breathtaking', '息をのむほど美しい'],
        ['immerse', '没入する'],
        ['venture', '（冒険的に）行く'],
        ['reminisce', '思い出話をする'],
      ],
      title: 'Describe a memorable trip you have taken.',
      points: [
        'Where you went',
        'Who you went with',
        'What you did there',
        'Why it was memorable',
      ],
      answers: [
        "I'd like to talk about a trip I took to Vietnam about two years ago. I went with two close friends from university, and we spent about ten days travelling from Hanoi in the north down to Ho Chi Minh City in the south.\n\nWe rented motorbikes for part of the journey through the mountains, which was both terrifying and exhilarating. The scenery in Ha Giang was absolutely breathtaking — vast limestone karsts and terraced rice fields stretching as far as the eye could see.\n\nWhat made it particularly memorable was the food. We made a point of eating only at local street stalls, and every meal was an adventure. I remember sitting on a tiny plastic stool at two in the morning, eating pho with locals after a long night of exploring.\n\nI think what stays with me most is the sense of freedom. We had a rough itinerary but no fixed bookings, so we could stay longer in places we loved and move on quickly from ones we didn't. It reminded me how much I enjoy just being present somewhere new.",
      ],
    },
    {
      topic: '尊敬する人物',
      topicEn: 'A Person You Admire',
      vocab: [
        ['admire', '尊敬する'],
        ['perseverance', '忍耐力'],
        ['inspiring', '刺激を与える'],
        ['mentor', '指導者、メンター'],
        ['emulate', '見習う'],
      ],
      title: 'Describe a person you admire.',
      points: [
        'Who the person is',
        'How you know them',
        'What qualities they have',
        'Why you admire them',
      ],
      answers: [
        "I'd like to talk about my high school physics teacher, Mr. Tanaka. He taught me for two years, and I think he had more influence on how I think than anyone else in my academic life.\n\nWhat I admired most about him was his ability to make complex ideas feel genuinely exciting. He never just taught us formulas — he always started with the question 'why?' and worked backwards. I remember when he explained gravity not with equations, but by asking us to imagine what the universe would look like without it. That kind of thinking really stuck with me.\n\nHe also had remarkable patience. He would stay after class to help struggling students without ever making them feel embarrassed. I know several of my classmates who chose science at university because of his encouragement.\n\nI admire him because he clearly wasn't teaching for the salary or the recognition — he genuinely loved the subject and loved seeing students grow. That kind of intrinsic motivation is something I try to emulate in my own work and studies.",
      ],
    },
    {
      topic: 'チャレンジした経験',
      topicEn: 'A Challenge You Faced',
      vocab: [
        ['overcome', '克服する'],
        ['resilience', '回復力、立ち直る力'],
        ['setback', '挫折、後退'],
        ['persistence', '粘り強さ'],
        ['turning point', '転機'],
      ],
      title: 'Describe a challenge you faced and how you dealt with it.',
      points: [
        'What the challenge was',
        'When it happened',
        'How you dealt with it',
        'What you learned from it',
      ],
      answers: [
        "I'd like to talk about the time I had to pass an English proficiency exam while simultaneously managing a heavy university workload. This was during my second year, which was particularly demanding academically.\n\nThe challenge was twofold: finding study time and overcoming my fear of the speaking component. I'd always been fairly confident in reading and writing, but speaking in a test setting made me extremely anxious.\n\nTo deal with the time constraint, I restructured my daily schedule quite ruthlessly — I cut my social media use to almost zero and replaced it with listening practice during my commute. For speaking, I joined an online language exchange community and committed to speaking with native English speakers for at least 30 minutes three times a week.\n\nThe most valuable thing I learned was that discomfort and progress are closely linked. Every time I fumbled through a conversation in English, I was building something — even if it didn't feel that way at the time. That experience really shaped my approach to difficult tasks: instead of waiting until I feel ready, I now try to begin even when I'm uncertain.",
      ],
    },
  ],

  part3: [
    {
      topic: '旅行と観光',
      topicEn: 'Travel & Tourism',
      vocab: [
        ['sustainable tourism', '持続可能な観光'],
        ['overtourism', 'オーバーツーリズム'],
        ['ecotourism', 'エコツーリズム'],
        ['carbon footprint', '炭素フットプリント'],
        ['authentic experience', '本物の体験'],
      ],
      questions: [
        {
          q: 'How has the way people travel changed in recent years?',
          answers: [
            "Travel has become far more democratised, I think. Low-cost airlines and online booking platforms have made international travel accessible to people who couldn't have afforded it a generation ago. At the same time, social media has changed why people travel — there's more pressure to visit 'Instagrammable' destinations rather than choosing places based on genuine interest.",
          ],
        },
        {
          q: 'What are the negative effects of tourism on local communities?',
          answers: [
            "Overtourism is a serious issue in many popular destinations. In cities like Kyoto or Barcelona, the sheer volume of visitors has driven up rents, forcing locals out of their own neighbourhoods. There's also the environmental impact — heavy foot traffic damages fragile ecosystems, and the carbon footprint of international air travel is substantial.",
          ],
        },
        {
          q: 'Do you think people will travel more or less in the future?',
          answers: [
            "That's a fascinating question. On one hand, concerns about climate change may discourage long-haul flying, especially as younger generations become more environmentally conscious. On the other hand, rising middle classes in Asia and Africa mean that hundreds of millions of new travellers will enter the market over the next few decades. My sense is that total travel volumes will increase, but the patterns will shift.",
          ],
        },
      ],
    },
    {
      topic: '教育',
      topicEn: 'Education',
      vocab: [
        ['curriculum', 'カリキュラム'],
        ['critical thinking', '批判的思考'],
        ['vocational training', '職業訓練'],
        ['rote learning', '丸暗記学習'],
        ['lifelong learning', '生涯学習'],
      ],
      questions: [
        {
          q: "What qualities do you think make a good teacher?",
          answers: [
            "I think the most important quality is the ability to inspire curiosity — the best teachers don't just transmit information, they make you want to learn more on your own. Beyond that, patience and the ability to explain things in multiple different ways are essential, because students learn very differently from one another.",
          ],
        },
        {
          q: 'Some people think that education systems focus too much on exams. Do you agree?',
          answers: [
            "I largely agree. The heavy emphasis on standardised testing in many countries encourages rote learning rather than genuine understanding. Students become very good at passing tests, but may lack the critical thinking and creativity that employers actually need. Finland is often cited as a counterexample — their system prioritises depth over assessment, and they produce some of the world's best educational outcomes.",
          ],
        },
        {
          q: "How might education change in the next 20 years?",
          answers: [
            "AI is likely to transform education significantly. Personalised learning platforms can already adapt to an individual student's pace and learning style in ways that a classroom teacher simply cannot. I think the role of the teacher will shift away from information delivery — which AI can do more efficiently — towards mentorship, socialisation, and ethical reasoning. The challenge will be ensuring equitable access to these technologies.",
          ],
        },
      ],
    },
  ],
};

export const SPEAKING_PHRASES: PhraseCategory[] = [
  {
    cat: 'Giving yourself time',
    items: [
      "That's an interesting question — let me think about that for a moment.",
      "Off the top of my head, I'd say...",
      "I haven't really thought about this before, but...",
      "That's a tricky one. I suppose...",
    ],
  },
  {
    cat: 'Expressing opinions',
    items: [
      "In my view / From my perspective...",
      "I firmly believe that...",
      "It seems to me that...",
      "I'd argue that...",
      "As far as I'm concerned...",
    ],
  },
  {
    cat: 'Adding examples',
    items: [
      "For instance, / For example,...",
      "A good example of this would be...",
      "To illustrate this point,...",
      "Take ... as an example.",
    ],
  },
  {
    cat: 'Comparing and contrasting',
    items: [
      "On the one hand, ... On the other hand,...",
      "While it is true that ..., it is also the case that...",
      "In contrast to ..., ...",
      "Although ..., ...",
    ],
  },
  {
    cat: 'Concluding',
    items: [
      "On balance, I think...",
      "All things considered,...",
      "Ultimately, I believe...",
      "To sum up what I've been saying,...",
    ],
  },
];
