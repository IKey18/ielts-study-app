import type { ListeningSection, ListeningTestSet } from '@/types';

export const SECTIONS: ListeningSection[] = [
  {
    id: 1,
    title: 'Section 1',
    context: 'A telephone conversation between a new customer (Jake) and a receptionist at a sports centre',
    timeLimit: 10 * 60,
    globalOffset: 0,
    script: `Receptionist: Good morning. Westfield Sports Centre. How can I help you?
Jake: Oh, hello. I'm calling to find out about becoming a member. I saw your advertisement online.
Receptionist: Of course. Let me take down your details. Can I start with your surname, please?
Jake: It's Miller. M-I-L-L-E-R.
Receptionist: And your first name?
Jake: Jake.
Receptionist: Thank you. How old are you, Jake?
Jake: I'm twenty-eight.
Receptionist: And could I have your postcode?
Jake: SE12 4HT.
Receptionist: Perfect. Now we have three types of membership — standard, premium, and family. Which would be most suitable?
Jake: Standard would be fine for now, I think.
Receptionist: And which branch would you prefer? We have the city centre, the park location, or the North Campus.
Jake: The city centre would be most convenient for me.
Receptionist: Lovely. When would you like your membership to begin?
Jake: I was thinking the first of August.
Receptionist: That works well. For payment, we offer cash, card payment, or direct debit.
Jake: Direct debit would be easiest, please.
Receptionist: And is there a particular class or activity you're interested in?
Jake: I've been wanting to try yoga for a while, actually.
Receptionist: Yoga is very popular here. Finally, we need an emergency contact number, if that's alright.
Jake: Of course. It's zero seven seven three four, six two one four nine eight.
Receptionist: Brilliant. Your membership pack will arrive within five working days. Is there anything else?
Jake: No, that's everything. Thank you very much.
Receptionist: Thank you for calling. Goodbye.`,
    questionGroups: [
      {
        type: 'form_completion',
        title: 'Questions 1–10',
        instruction: 'Complete the form below.\nWrite NO MORE THAN TWO WORDS AND/OR A NUMBER for each answer.',
        formTitle: 'WESTFIELD SPORTS CENTRE — New Member Enquiry',
        fields: [
          { label: 'Surname', given: 'Miller' },
          { id: 1,  label: 'First name',                answer: 'Jake' },
          { id: 2,  label: 'Age',                       answer: '28' },
          { id: 3,  label: 'Postcode',                  answer: 'SE12 4HT' },
          { id: 4,  label: 'Membership type',           answer: 'standard' },
          { id: 5,  label: 'Preferred branch',          answer: 'city centre' },
          { id: 6,  label: 'Start date',                answer: '1st August', hint: 'write date' },
          { id: 7,  label: 'Payment method',            answer: 'direct debit' },
          { id: 8,  label: 'Preferred class / activity', answer: 'yoga' },
          { label: 'Emergency contact name', given: 'not recorded' },
          { id: 9,  label: 'Emergency contact number',  answer: '07734 621498' },
          { id: 10, label: 'How heard about centre',    answer: 'online' },
        ],
      },
    ],
  },
  {
    id: 2,
    title: 'Section 2',
    context: 'A radio interview about a local community health programme with Sarah Webb, director of the Greenway Community Health Initiative',
    timeLimit: 10 * 60,
    globalOffset: 10,
    script: `Presenter: Good afternoon, listeners. I'm delighted to introduce our guest today, Sarah Webb, the director of the Greenway Community Health Initiative. Sarah, welcome.
Sarah: Thank you, it's great to be here. So as you may have seen, the Initiative launched last month, and the response has been really wonderful. We offer a range of free programmes for local residents — everything from fitness classes to mental health workshops.
Presenter: How many people have signed up so far?
Sarah: We've had over three hundred registrations in the first three weeks, which has exceeded our expectations. We were hoping for about a hundred and fifty.
Presenter: Impressive. Can you tell us about the schedule?
Sarah: We run sessions every Tuesday and Thursday evening, from six to eight pm, and on Saturday mornings from nine until twelve. The weekday sessions focus mainly on physical fitness — aerobics, yoga, and strength training. The Saturday morning sessions are more focused on nutrition, stress management, and general wellbeing.
Presenter: Where are the sessions held?
Sarah: Most weekday sessions take place at the Greenway Community Centre on Park Road. The Saturday sessions are actually held at the secondary school on Bridge Street, because they have better facilities for the larger groups that come on weekends.
Presenter: Is there a cost to participants?
Sarah: No, all current programmes are completely free. We've received funding from the local council and a grant from a national health charity, so participants don't pay anything at all.
Presenter: How do people sign up?
Sarah: The easiest way is to visit our website at www dot greenwayhealth dot org. You can also register in person at the community centre during office hours — Monday to Friday, nine to five.
Presenter: What programme would you suggest for a complete beginner?
Sarah: I'd recommend starting with our Introduction to Wellbeing workshop. It runs on the first Saturday of every month and covers the basics of healthy eating, sleep, and exercise. It's a really good starting point for people who've not done anything like this before.
Presenter: Wonderful. Thank you so much, Sarah.
Sarah: My pleasure. Thank you for having me.`,
    questionGroups: [
      {
        type: 'multiple_choice',
        title: 'Questions 11–15',
        instruction: 'Choose the correct letter, A, B, C or D.',
        questions: [
          {
            id: 11,
            text: 'How many people registered with the Initiative in the first three weeks?',
            options: [
              { code: 'A', text: 'fewer than 150' },
              { code: 'B', text: 'exactly 150' },
              { code: 'C', text: 'between 150 and 300' },
              { code: 'D', text: 'more than 300' },
            ],
            answer: 'D',
            explanation: "Sarah says 'over three hundred registrations in the first three weeks'.",
          },
          {
            id: 12,
            text: 'When do the physical fitness sessions take place?',
            options: [
              { code: 'A', text: 'Saturday mornings' },
              { code: 'B', text: 'Tuesday and Thursday evenings' },
              { code: 'C', text: 'Every weekday morning' },
              { code: 'D', text: 'Monday and Wednesday evenings' },
            ],
            answer: 'B',
            explanation: "Sarah: 'We run sessions every Tuesday and Thursday evening... The weekday sessions focus mainly on physical fitness'.",
          },
          {
            id: 13,
            text: 'Where are the Saturday sessions held?',
            options: [
              { code: 'A', text: 'Greenway Community Centre on Park Road' },
              { code: 'B', text: 'A local gym on Bridge Street' },
              { code: 'C', text: 'The secondary school on Bridge Street' },
              { code: 'D', text: 'A university sports hall' },
            ],
            answer: 'C',
            explanation: "Sarah: 'The Saturday sessions are held at the secondary school on Bridge Street'.",
          },
          {
            id: 14,
            text: 'How is the programme funded?',
            options: [
              { code: 'A', text: 'Participants pay a fee' },
              { code: 'B', text: 'Local council and a national health charity' },
              { code: 'C', text: 'Corporate sponsorship' },
              { code: 'D', text: 'Central government grant only' },
            ],
            answer: 'B',
            explanation: "Sarah: 'We've received funding from the local council and a grant from a national health charity'.",
          },
          {
            id: 15,
            text: 'What does Sarah recommend for complete beginners?',
            options: [
              { code: 'A', text: 'Yoga classes on Tuesday evenings' },
              { code: 'B', text: 'Aerobics on Thursday evenings' },
              { code: 'C', text: 'Stress management sessions on Saturdays' },
              { code: 'D', text: 'The Introduction to Wellbeing workshop' },
            ],
            answer: 'D',
            explanation: "Sarah: 'I'd recommend starting with our Introduction to Wellbeing workshop'.",
          },
        ],
      },
      {
        type: 'note_completion',
        title: 'Questions 16–20',
        instruction: 'Complete the notes below.\nWrite NO MORE THAN TWO WORDS AND/OR A NUMBER for each answer.',
        noteTitle: 'Greenway Community Health Initiative — Key Facts',
        questions: [
          { id: 16, before: 'Original registration target:', after: '', answer: '150', hint: '(number)' },
          { id: 17, before: 'Weekday sessions run:', after: 'to Thursday evenings', answer: 'Tuesday', hint: '(day)' },
          { id: 18, before: 'Website: www.', after: '.org', answer: 'greenwayhealth' },
          { id: 19, before: 'In-person registration:', after: 'to Friday, 9am–5pm', answer: 'Monday', hint: '(day)' },
          { id: 20, before: 'Beginner workshop: runs on first', after: 'of every month', answer: 'Saturday', hint: '(day)' },
        ],
      },
    ],
  },
  {
    id: 3,
    title: 'Section 3',
    context: 'A tutorial discussion between Dr Foster and two students, Emma and Tom, about their research project on urban cycling',
    timeLimit: 10 * 60,
    globalOffset: 20,
    script: `Dr Foster: Come in. Ah, Emma and Tom, good to see you both. So — how's the project going?
Emma: We've made a lot of progress, actually. We've decided to focus specifically on cycling infrastructure in medium-sized cities.
Dr Foster: Interesting choice. What prompted that decision?
Tom: We originally planned to look at public transport more broadly, but there was too much existing research. Cycling felt more specific and current.
Dr Foster: That's a reasonable approach. Have you settled on a research question?
Emma: Yes. We're asking: what factors most significantly affect cycling uptake in medium-sized European cities?
Dr Foster: And your methodology?
Tom: We're going to do a comparative case study of three cities — Utrecht in the Netherlands, Seville in Spain, and Strasbourg in France.
Dr Foster: Why those three specifically?
Emma: They've all had rapid growth in cycling rates over the past twenty years, but they've approached the problem differently. Utrecht relied heavily on segregated lanes, Seville built an entirely new network very quickly, and Strasbourg focused more on integration with trams.
Dr Foster: Excellent. What's your hypothesis?
Tom: We think the presence of protected infrastructure — meaning physically separated cycle lanes — will be the strongest predictor of cycling rates, above cultural factors or subsidies.
Dr Foster: That's testable. How are you measuring cycling rates?
Emma: We're using data from each city's transport authority — annual surveys of modal share. We're also looking at government investment figures.
Dr Foster: And what challenges do you anticipate?
Tom: Comparing data across countries is tricky because the methodologies used in each country are quite different. Also, the time periods covered by each dataset don't all overlap.
Dr Foster: Yes, that's a classic issue in comparative research. How do you plan to address it?
Emma: We'll acknowledge the limitations in our methodology section and use percentage change rather than absolute figures so the data is more comparable.
Dr Foster: Sensible. What's your timeline?
Tom: We're aiming to finish data collection by the end of next month, and have the first draft ready three weeks after that.
Dr Foster: That sounds manageable. One more thing — have you thought about primary sources? Secondary data alone won't be sufficient.
Emma: We've sent interview requests to the cycling coordinators in all three cities. Two have already agreed to speak with us.
Dr Foster: That's very impressive. Good work, both of you.`,
    questionGroups: [
      {
        type: 'multiple_choice',
        title: 'Questions 21–30',
        instruction: 'Choose the correct letter, A, B, C or D.',
        questions: [
          { id: 21, text: 'What topic did the students originally plan to study?', options: [{ code: 'A', text: 'Cycling infrastructure' }, { code: 'B', text: 'Public transport broadly' }, { code: 'C', text: 'Urban road congestion' }, { code: 'D', text: 'Rail networks' }], answer: 'B', explanation: "Tom: 'We originally planned to look at public transport more broadly'." },
          { id: 22, text: 'What is the main reason the students chose to focus on cycling?', options: [{ code: 'A', text: 'The tutor suggested it' }, { code: 'B', text: 'It is a less researched area' }, { code: 'C', text: 'They are both cyclists' }, { code: 'D', text: 'It is easier to measure' }], answer: 'B', explanation: "Tom: 'there was too much existing research. Cycling felt more specific and current'." },
          { id: 23, text: 'What distinguishes Seville from the other case study cities?', options: [{ code: 'A', text: 'It has the highest cycling rates in Europe' }, { code: 'B', text: 'It focused on tram integration' }, { code: 'C', text: 'It built a new cycling network rapidly' }, { code: 'D', text: 'It has the most segregated lanes' }], answer: 'C', explanation: "Emma: 'Seville built an entirely new network very quickly'." },
          { id: 24, text: "What is the students' hypothesis?", options: [{ code: 'A', text: 'Cultural attitudes are the most important factor' }, { code: 'B', text: 'Subsidies determine cycling uptake' }, { code: 'C', text: 'Separated cycle lanes are the strongest predictor' }, { code: 'D', text: 'Tram integration is most effective' }], answer: 'C', explanation: "Tom: 'the presence of protected infrastructure... will be the strongest predictor of cycling rates'." },
          { id: 25, text: 'What data will the students use to measure cycling rates?', options: [{ code: 'A', text: 'National government reports' }, { code: 'B', text: 'Transport authority modal share surveys' }, { code: 'C', text: 'Questionnaires designed by the students' }, { code: 'D', text: 'Cycling club membership figures' }], answer: 'B', explanation: "Emma: 'We're using data from each city's transport authority — annual surveys of modal share'." },
          { id: 26, text: 'What challenge does Tom identify?', options: [{ code: 'A', text: 'Data collection methods differ between countries' }, { code: 'B', text: 'No data is publicly available' }, { code: 'C', text: 'Language barriers prevent access' }, { code: 'D', text: 'The cities are too different to compare' }], answer: 'A', explanation: "Tom: 'the methodologies used in each country are quite different'." },
          { id: 27, text: 'How will the students address the data comparison problem?', options: [{ code: 'A', text: 'Focus on one country only' }, { code: 'B', text: 'Use percentage change rather than absolute figures' }, { code: 'C', text: 'Design their own surveys' }, { code: 'D', text: 'Ignore the inconsistencies' }], answer: 'B', explanation: "Emma: 'use percentage change rather than absolute figures so the data is more comparable'." },
          { id: 28, text: 'When do the students plan to finish collecting data?', options: [{ code: 'A', text: 'By the end of this week' }, { code: 'B', text: 'By the end of next month' }, { code: 'C', text: "In three months' time" }, { code: 'D', text: 'After submitting the draft' }], answer: 'B', explanation: "Tom: 'We're aiming to finish data collection by the end of next month'." },
          { id: 29, text: 'What primary source work have the students already done?', options: [{ code: 'A', text: 'Decided to rely on secondary data only' }, { code: 'B', text: 'Conducted street surveys in Utrecht' }, { code: 'C', text: 'Sent interview requests to cycling coordinators' }, { code: 'D', text: 'Visited all three cities' }], answer: 'C', explanation: "Emma: 'We've sent interview requests to the cycling coordinators in all three cities'." },
          { id: 30, text: 'How does Dr Foster respond to the primary source work?', options: [{ code: 'A', text: 'He says it is unnecessary' }, { code: 'B', text: 'He says it will be too difficult' }, { code: 'C', text: 'He says it is very impressive' }, { code: 'D', text: 'He says they need to do more' }], answer: 'C', explanation: "Dr Foster: 'That's very impressive. Good work, both of you'." },
        ],
      },
    ],
  },
  {
    id: 4,
    title: 'Section 4',
    context: 'A university lecture on the development of the internet',
    timeLimit: 10 * 60,
    globalOffset: 30,
    script: `Lecturer: Good afternoon everyone. Today's lecture covers the development of the internet — from its origins as a military communications network to the global system we rely on today.
The internet's origins date back to nineteen sixty-nine, when the US Department of Defense funded the creation of ARPANET — the Advanced Research Projects Agency Network. The original purpose was not civilian communication but to create a system that could survive a nuclear attack by routing information through multiple paths.
ARPANET initially connected just four universities: UCLA, Stanford Research Institute, UC Santa Barbara, and the University of Utah. These institutions could exchange data, though at speeds that seem almost comically slow today — just fifty kilobits per second.
The critical development that made the modern internet possible was the creation of TCP/IP — the Transmission Control Protocol and Internet Protocol — by Vint Cerf and Bob Kahn in nineteen seventy-four. This standardised the way data was broken into packets and reassembled at its destination. January the first, nineteen eighty-three is often considered the official birthday of the internet, because that was the date when ARPANET adopted TCP/IP as its standard.
The internet remained largely a tool for academics until nineteen ninety-one, when Tim Berners-Lee, a British computer scientist working at CERN in Switzerland, invented the World Wide Web. The Web provided a user-friendly way to access information through hyperlinks and addresses called URLs. Crucially, Berners-Lee made this technology available to everyone for free, which was fundamental to its rapid global adoption.
Commercial internet service providers began offering access to the general public in the early nineteen nineties. The number of internet users grew from around fourteen million in nineteen ninety-three to over four hundred million by the year two thousand. This period also saw the dot-com boom — a surge in investment in internet companies — followed by a crash in two thousand and two thousand and one.
The two thousands brought the era of social media. Platforms such as Facebook, launched in two thousand and four, transformed the internet from a read-only medium into an interactive space where users both consumed and created content.
The introduction of smartphones — particularly the iPhone in two thousand and seven — accelerated a shift to mobile internet access. By twenty twenty-three, approximately five point four billion people had internet access, representing over sixty-seven percent of the global population. The rollout of satellite internet services suggests this figure will continue to grow substantially in the coming decades.`,
    questionGroups: [
      {
        type: 'note_completion',
        title: 'Questions 31–40',
        instruction: 'Complete the notes below.\nWrite NO MORE THAN TWO WORDS AND/OR A NUMBER for each answer.',
        noteTitle: 'THE DEVELOPMENT OF THE INTERNET — Lecture Notes',
        questions: [
          { id: 31, before: 'Internet created in:',                                   after: '',                         answer: '1969',     hint: '(year)' },
          { id: 32, before: 'Original name:',                                          after: '',                         answer: 'ARPANET' },
          { id: 33, before: 'Original purpose: to survive a',                          after: 'attack',                   answer: 'nuclear' },
          { id: 34, before: 'First four universities included UCLA and the University of', after: '',                      answer: 'Utah' },
          { id: 35, before: 'Initial speed:',                                          after: 'kilobits per second',      answer: '50',       hint: '(number)' },
          { id: 36, before: 'TCP/IP created by Cerf and',                             after: 'in 1974',                  answer: 'Kahn' },
          { id: 37, before: 'ARPANET adopted TCP/IP on',                              after: '1st, 1983',                answer: 'January' },
          { id: 38, before: 'World Wide Web invented at',                             after: '(Geneva)',                 answer: 'CERN' },
          { id: 39, before: 'Technology released to everyone for',                    after: '',                         answer: 'free' },
          { id: 40, before: 'Internet users grew to over',                            after: 'million by 2000',          answer: '400',      hint: '(number)' },
        ],
      },
    ],
  },
  {
    id: 5,
    title: 'Section 1',
    context: 'A student (Alex) calling a university library to register as a borrower',
    timeLimit: 10 * 60,
    globalOffset: 0,
    script: `Librarian: Good morning. Westfield University Library. How can I help you?
Alex: Hello. I'm a new student and I'd like to register as a library borrower, please.
Librarian: Of course. I just need to take a few details. Could I start with your name?
Alex: Sure. It's Alex Turner. That's A-L-E-X Turner.
Librarian: Thank you, Alex. And your student ID number?
Alex: It's two-zero-two-four-one-zero-eight-nine.
Librarian: Let me confirm that — twenty, twenty-four, ten, eighty-nine?
Alex: That's right.
Librarian: And which course are you studying?
Alex: Mechanical Engineering.
Librarian: Full-time, part-time?
Alex: Full-time. I'm in my second year.
Librarian: Could I take your student email address?
Alex: Yes — it's alex dot turner at westfield dot ac dot uk.
Librarian: Perfect. And your campus address?
Alex: Room fourteen, Maple Hall.
Librarian: How would you prefer to receive notifications — by text, email, or post?
Alex: Email would be best.
Librarian: Good. Standard borrowers can take out up to eight books at a time, for three weeks each loan. Does that suit you?
Alex: Yes, that's perfect.
Librarian: Is there any special service you'd like to apply for? We offer a rare books room and an inter-library loan service.
Alex: I'd like to request the inter-library loan service, please.
Librarian: Noted. I'll send a supplementary form to your email. Your library card will be ready for collection from the main desk tomorrow afternoon.
Alex: Wonderful. Thank you so much.
Librarian: You're welcome. Goodbye.`,
    questionGroups: [
      {
        type: 'form_completion',
        title: 'Questions 1–10',
        instruction: 'Complete the form below.\nWrite NO MORE THAN TWO WORDS AND/OR A NUMBER for each answer.',
        formTitle: 'WESTFIELD UNIVERSITY LIBRARY — New Borrower Registration',
        fields: [
          { label: 'First name',                 given: 'Alex' },
          { label: 'Surname',                    given: 'Turner' },
          { id: 1,  label: 'Student ID',         answer: '20241089' },
          { id: 2,  label: 'Course',             answer: 'Mechanical Engineering' },
          { id: 3,  label: 'Year of study',      answer: '2nd' },
          { id: 4,  label: 'Student email',      answer: 'alex.turner@westfield.ac.uk' },
          { id: 5,  label: 'Hall of residence',  answer: 'Maple Hall' },
          { id: 6,  label: 'Room number',        answer: '14',                      hint: '(number)' },
          { id: 7,  label: 'Preferred notification', answer: 'email' },
          { id: 8,  label: 'Max books per loan', answer: '8',                       hint: '(number)' },
          { label: 'Loan period',                given: '3 weeks' },
          { id: 9,  label: 'Special service requested', answer: 'inter-library loan' },
          { id: 10, label: 'Card ready',         answer: 'tomorrow afternoon' },
        ],
      },
    ],
  },
  {
    id: 6,
    title: 'Section 2',
    context: 'A museum curator (Dr Patel) giving a presentation about a new Frontiers of Space exhibition',
    timeLimit: 10 * 60,
    globalOffset: 10,
    script: `Dr Patel: Good afternoon and welcome to the Central Science Museum. My name is Dr Patel, curator of our new Frontiers of Space exhibition, which opens to the public on the fourteenth of March.
The exhibition will run for approximately nine months, closing at the end of November. We have four main galleries: the Solar System Gallery; the Deep Space Gallery; the History of Space Exploration Gallery; and the Future Missions Gallery.
One of the highlights is our collection of twenty interactive stations. Visitors can control a simulated Mars rover, experience simulated weightlessness, and design their own satellite. These stations are especially popular with younger visitors.
For schools, we have a dedicated programme running every Tuesday and Thursday during term time. Teachers should book at least three weeks in advance, as spaces fill quickly.
We also have a public lecture series on the second and fourth Saturday of each month, at two pm in the lecture theatre on the ground floor. Our first speaker will be Dr James Okafor from the European Space Agency.
The museum café is open daily from nine in the morning until five in the evening. We also have a dedicated gift shop for the exhibition — all proceeds from that shop will be donated to a space education charity supporting children from disadvantaged backgrounds.
Thank you, and please enjoy the exhibition.`,
    questionGroups: [
      {
        type: 'multiple_choice',
        title: 'Questions 11–15',
        instruction: 'Choose the correct letter, A, B, C or D.',
        questions: [
          { id: 11, text: 'When does the Frontiers of Space exhibition open?', options: [{ code: 'A', text: '4 March' }, { code: 'B', text: '14 March' }, { code: 'C', text: '4 April' }, { code: 'D', text: '14 April' }], answer: 'B', explanation: "Dr Patel: 'opens to the public on the fourteenth of March'." },
          { id: 12, text: 'How many interactive stations does the exhibition have?', options: [{ code: 'A', text: '4' }, { code: 'B', text: '12' }, { code: 'C', text: '20' }, { code: 'D', text: '40' }], answer: 'C', explanation: "Dr Patel: 'our collection of twenty interactive stations'." },
          { id: 13, text: 'On which days do school programmes run?', options: [{ code: 'A', text: 'Monday and Wednesday' }, { code: 'B', text: 'Tuesday and Thursday' }, { code: 'C', text: 'Wednesday and Friday' }, { code: 'D', text: 'Every weekday' }], answer: 'B', explanation: "Dr Patel: 'running every Tuesday and Thursday during term time'." },
          { id: 14, text: 'When are public lectures held?', options: [{ code: 'A', text: 'Every Saturday at 2 pm' }, { code: 'B', text: 'First and third Saturday of each month' }, { code: 'C', text: 'Second and fourth Saturday of each month' }, { code: 'D', text: 'Last Saturday of each month' }], answer: 'C', explanation: "Dr Patel: 'on the second and fourth Saturday of each month'." },
          { id: 15, text: 'What does the gift shop support?', options: [{ code: 'A', text: 'Museum building maintenance' }, { code: 'B', text: 'A space exploration research fund' }, { code: 'C', text: 'A space education charity for disadvantaged children' }, { code: 'D', text: 'Free entry for school groups' }], answer: 'C', explanation: "Dr Patel: 'donated to a space education charity supporting children from disadvantaged backgrounds'." },
        ],
      },
      {
        type: 'note_completion',
        title: 'Questions 16–20',
        instruction: 'Complete the notes below.\nWrite NO MORE THAN TWO WORDS AND/OR A NUMBER for each answer.',
        noteTitle: 'Central Science Museum — Frontiers of Space: Key Facts',
        questions: [
          { id: 16, before: 'Exhibition duration:',                    after: 'months',               answer: '9',           hint: '(number)' },
          { id: 17, before: 'Interactive: visitors control a simulated', after: 'rover',              answer: 'Mars' },
          { id: 18, before: 'Schools must book at least',              after: 'weeks in advance',     answer: '3',           hint: '(number)' },
          { id: 19, before: 'First lecturer: Dr James',                after: ', European Space Agency', answer: 'Okafor' },
          { id: 20, before: 'Café closes at',                          after: 'pm',                   answer: '5',           hint: '(number)' },
        ],
      },
    ],
  },
  {
    id: 7,
    title: 'Section 3',
    context: 'A tutorial between Dr Chen and two psychology students, Maria and Ben, discussing their research project on social media and anxiety',
    timeLimit: 10 * 60,
    globalOffset: 20,
    script: `Dr Chen: Come in. Maria, Ben — good to see you. How's the project going?
Maria: Really well. We've narrowed our focus to the relationship between social media use and anxiety in teenagers.
Dr Chen: Good. What was your original topic?
Ben: We'd initially planned to study screen time more broadly — adults and children — but there was too much ground to cover.
Dr Chen: Sensible. What's your specific research question?
Maria: We're asking: does the frequency of social media use predict levels of reported anxiety in students aged thirteen to seventeen?
Dr Chen: And your method?
Ben: An online survey. We've already sent it to six secondary schools in the city.
Dr Chen: How many responses are you expecting?
Ben: We hoped for around three hundred. We've already received about a hundred and forty.
Dr Chen: That's a promising start. How are you measuring anxiety?
Maria: We're using the Generalised Anxiety Disorder scale — the GAD-7.
Dr Chen: And the limitations?
Ben: Self-report is the main issue — teenagers might under- or over-estimate their usage. Also, we can only show correlation, not causation.
Dr Chen: Very honest. How are you addressing the self-report problem?
Maria: We're including a week of device tracking data as a cross-check — comparing reported usage with actual recorded figures.
Dr Chen: Excellent. Timeline?
Ben: Survey closes end of February. Preliminary analysis three weeks after that.
Dr Chen: And your hypothesis?
Maria: Higher social media use will correlate positively with anxiety — but we predict the relationship will be stronger for girls than for boys.
Dr Chen: Based on?
Maria: Previous studies, mostly from the US, consistently show gender differences in both social media behaviour and anxiety responses.
Dr Chen: Have you considered ethics approval?
Ben: Yes — we submitted our ethics form last week and expect a decision within ten days.
Dr Chen: Good work, both of you.`,
    questionGroups: [
      {
        type: 'multiple_choice',
        title: 'Questions 21–30',
        instruction: 'Choose the correct letter, A, B, C or D.',
        questions: [
          { id: 21, text: 'What topic did the students originally plan to study?', options: [{ code: 'A', text: 'Social media use in adults' }, { code: 'B', text: 'Screen time broadly across age groups' }, { code: 'C', text: 'Anxiety in secondary schools' }, { code: 'D', text: 'Smartphone addiction in teenagers' }], answer: 'B', explanation: "Ben: 'We'd initially planned to study screen time more broadly — adults and children'." },
          { id: 22, text: 'How many schools did the students contact?', options: [{ code: 'A', text: 'Three' }, { code: 'B', text: 'Four' }, { code: 'C', text: 'Six' }, { code: 'D', text: 'Ten' }], answer: 'C', explanation: "Ben: 'We've already sent it to six secondary schools in the city'." },
          { id: 23, text: 'How many survey responses had been received at the time of the tutorial?', options: [{ code: 'A', text: 'About 40' }, { code: 'B', text: 'About 140' }, { code: 'C', text: 'About 200' }, { code: 'D', text: 'About 300' }], answer: 'B', explanation: "Ben: 'We've already received about a hundred and forty'." },
          { id: 24, text: 'What tool are the students using to measure anxiety?', options: [{ code: 'A', text: 'A student-designed questionnaire' }, { code: 'B', text: 'School records' }, { code: 'C', text: 'The GAD-7 scale' }, { code: 'D', text: 'Clinical interviews' }], answer: 'C', explanation: "Maria: 'We're using the Generalised Anxiety Disorder scale — the GAD-7'." },
          { id: 25, text: 'What do the students identify as the biggest limitation of their study?', options: [{ code: 'A', text: 'The small number of schools involved' }, { code: 'B', text: 'Reliance on self-report data' }, { code: 'C', text: 'Inability to recruit enough participants' }, { code: 'D', text: 'Difficulty in getting ethics approval' }], answer: 'B', explanation: "Ben: 'Self-report is the main issue'." },
          { id: 26, text: 'How are the students addressing the problem of self-report accuracy?', options: [{ code: 'A', text: 'By conducting face-to-face interviews' }, { code: 'B', text: 'By comparing reports with device tracking data' }, { code: 'C', text: 'By reducing the number of survey questions' }, { code: 'D', text: 'By focusing only on older teenagers' }], answer: 'B', explanation: "Maria: 'including a week of device tracking data as a cross-check'." },
          { id: 27, text: 'When do the students plan to close the survey?', options: [{ code: 'A', text: 'End of January' }, { code: 'B', text: 'End of February' }, { code: 'C', text: 'End of March' }, { code: 'D', text: 'Beginning of April' }], answer: 'B', explanation: "Ben: 'Survey closes end of February'." },
          { id: 28, text: 'How long after the survey closes will preliminary analysis be completed?', options: [{ code: 'A', text: 'One week' }, { code: 'B', text: 'Two weeks' }, { code: 'C', text: 'Three weeks' }, { code: 'D', text: 'One month' }], answer: 'C', explanation: "Ben: 'Preliminary analysis three weeks after that'." },
          { id: 29, text: 'What gender difference do the students predict in their hypothesis?', options: [{ code: 'A', text: 'Boys will show higher anxiety overall.' }, { code: 'B', text: 'Girls will use social media less but feel more anxious.' }, { code: 'C', text: 'The link between social media use and anxiety will be stronger for girls.' }, { code: 'D', text: 'No gender difference is expected.' }], answer: 'C', explanation: "Maria: 'the relationship will be stronger for girls than for boys'." },
          { id: 30, text: 'What are the students waiting for from the ethics committee?', options: [{ code: 'A', text: 'Permission to contact schools' }, { code: 'B', text: 'Funding for the project' }, { code: 'C', text: 'A decision on their submitted form' }, { code: 'D', text: 'A review of their methodology' }], answer: 'C', explanation: "Ben: 'we submitted our ethics form last week and expect a decision within ten days'." },
        ],
      },
    ],
  },
  {
    id: 8,
    title: 'Section 4',
    context: 'A university lecture on the development and potential of geothermal energy',
    timeLimit: 10 * 60,
    globalOffset: 30,
    script: `Lecturer: Good morning. Today I want to talk about geothermal energy — energy generated from heat within the earth itself.
The word geothermal comes from the Greek words geo, meaning earth, and therme, meaning heat. The earth's interior contains an enormous amount of thermal energy, left over from the formation of the planet approximately four point five billion years ago and continuously renewed by the radioactive decay of elements in the crust and mantle.
At a depth of about thirty kilometres below the surface, temperatures reach around five hundred degrees Celsius. At the earth's core, temperatures exceed five thousand degrees. This heat flows steadily upward, most intensely in regions of volcanic activity and tectonic plate boundaries.
Geothermal power stations capture this heat in several ways. The simplest, called dry steam, involves drilling into underground steam reservoirs — typically at depths of one to three kilometres — and using the steam directly to drive turbines. Flash steam plants, the most common type globally, pump extremely hot pressurised water from underground. When this water reaches the surface and pressure drops, a portion instantly turns to steam, which drives a turbine. Binary cycle plants — the most recently developed technology — pass geothermal heat through a heat exchanger to warm a secondary fluid with a lower boiling point, which then vaporises and drives the generator.
The advantages of geothermal energy are considerable. Unlike solar or wind, it is available continuously — twenty-four hours a day, three hundred and sixty-five days a year — making it extremely reliable. It produces only a fraction of the carbon dioxide emitted by fossil fuel plants. And in terms of land use, it has a significantly smaller footprint than wind farms.
There are limitations, however. Geothermal resources are geographically concentrated — the best sites are found in places like Iceland, Kenya, and New Zealand, in areas of active geology. Development costs are substantial: drilling a single well can cost between five and ten million dollars. And there are environmental concerns: drilling can occasionally trigger minor seismic events, and some plants release hydrogen sulphide, which is toxic in high concentrations.
Currently, geothermal energy produces around thirteen gigawatts of electricity globally — less than one percent of world supply. However, the International Renewable Energy Agency estimates that accessible potential is at least ten times greater than current use, if emerging enhanced geothermal systems technology fulfils its promise.`,
    questionGroups: [
      {
        type: 'note_completion',
        title: 'Questions 31–40',
        instruction: 'Complete the notes below.\nWrite NO MORE THAN TWO WORDS AND/OR A NUMBER for each answer.',
        noteTitle: 'GEOTHERMAL ENERGY — Lecture Notes',
        questions: [
          { id: 31, before: 'Planet formed approximately',               after: 'billion years ago',          answer: '4.5',    hint: '(number)' },
          { id: 32, before: 'Heat also renewed by',                      after: 'decay of elements',          answer: 'radioactive' },
          { id: 33, before: 'Temperature at 30 km depth:',               after: 'degrees Celsius',            answer: '500',    hint: '(number)' },
          { id: 34, before: 'Dry steam: drills to depths of 1 to',       after: 'kilometres',                 answer: '3',      hint: '(number)' },
          { id: 35, before: 'Flash steam: hot pressurised water instantly', after: 'to steam at surface',     answer: 'turns' },
          { id: 36, before: 'Binary cycle: uses a',                      after: 'fluid with lower boiling point', answer: 'secondary' },
          { id: 37, before: 'Geothermal available',                      after: 'hours a day, 365 days a year', answer: '24',   hint: '(number)' },
          { id: 38, before: 'Drilling one well costs between 5 and',     after: 'million dollars',            answer: '10',     hint: '(number)' },
          { id: 39, before: 'Hydrogen sulphide is',                      after: 'in high concentrations',     answer: 'toxic' },
          { id: 40, before: 'Current global geothermal output:',         after: 'gigawatts',                  answer: '13',     hint: '(number)' },
        ],
      },
    ],
  },
];

export const TEST_SETS: ListeningTestSet[] = [
  { id: 1, label: 'Test A', sections: [SECTIONS[0], SECTIONS[1], SECTIONS[2], SECTIONS[3]] },
  { id: 2, label: 'Test B', sections: [SECTIONS[4], SECTIONS[5], SECTIONS[6], SECTIONS[7]] },
];

export function getTotalQuestions(section: ListeningSection): number {
  return section.questionGroups.reduce((sum, g) => {
    if (g.type === 'form_completion') return sum + g.fields.filter(f => f.id !== undefined).length;
    return sum + g.questions.length;
  }, 0);
}
