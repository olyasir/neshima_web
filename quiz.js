/* נשימה / Neshima — quiz funnel (quiz.html)
   All copy lives in the QUIZ config below, keyed by the stored keys the
   backend validates (PRO-33 spec) — copy edits touch one place. */
(function () {
  'use strict';

  var CHAT_URL = document.documentElement.lang === 'en'
    ? 'https://app.neshimacare.co.il/?lang=en'
    : 'https://app.neshimacare.co.il';
  var ENDPOINT = 'https://app.neshimacare.co.il/api/quiz-response';
  var DOUBLE_TAP_WINDOW_MS = 1000;
  var EMAIL_SEND_LIMIT_MS = 10000;

  /* ---- Shared shell (same behaviour as script.js on index.html) ---- */
  document.querySelectorAll('a.js-chat').forEach(function (a) {
    a.target = '_blank';
    a.rel = 'noopener';
  });

  var header = document.getElementById('siteHeader');
  function onScroll() {
    if (window.scrollY > 8) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var toggle = document.getElementById('navToggle');
  var mobileNav = document.getElementById('mobileNav');
  toggle.addEventListener('click', function () {
    var open = mobileNav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? QUIZ.ui.menuClose : QUIZ.ui.menuOpen);
  });
  mobileNav.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () {
      mobileNav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', QUIZ.ui.menuOpen);
    });
  });

  /* ---- Canonical copy (PRO-2 spec). quiz-en.html sets <html lang="en">. ---- */
  var QUIZ_EN = {
    brand: 'Neshima',
    intro: {
      title: 'What kind of smoker are you?',
      sub: 'Six questions, one minute, no judgement. A personal profile is waiting at the end.',
      start: 'Start'
    },
    questions: [
      {
        key: 'attempts',
        text: 'How many times have you seriously tried to quit?',
        options: [
          { key: 'never', label: 'I haven’t tried yet' },
          { key: 'once', label: 'Once' },
          { key: 'two_three', label: '2–3 times' },
          { key: 'four_plus', label: '4 times or more' }
        ]
      },
      {
        key: 'obstacle',
        text: 'What makes quitting hardest for you?',
        options: [
          { key: 'stress', label: 'Stress: a cigarette is how I calm down' },
          { key: 'habit', label: 'Habit: it’s just part of my day (coffee, driving, breaks)' },
          { key: 'social', label: 'Company: when people smoke around me, it’s hard not to join' },
          { key: 'reward', label: 'A treat: it’s my reward, a small moment that’s all mine' }
        ]
      },
      {
        key: 'hardest_cig',
        text: 'Which cigarette is hardest to give up?',
        options: [
          { key: 'first_morning', label: 'The first one in the morning, with coffee' },
          { key: 'after_hard_moment', label: 'The one after a hard or tense moment' },
          { key: 'social_night', label: 'The one when going out, with friends, in the evening' },
          { key: 'evening_treat', label: 'The one at the end of the day, the quiet you’ve earned' }
        ]
      },
      {
        key: 'craving_time',
        text: 'When is it hardest for you without a cigarette?',
        options: [
          { key: 'morning', label: 'In the morning, with the first coffee' },
          { key: 'after_meals', label: 'After meals and on breaks' },
          { key: 'evening', label: 'Evenings and weekends' },
          { key: 'stress_moments', label: 'In moments of stress and anger' },
          { key: 'with_friends', label: 'When I’m with friends' }
        ]
      },
      {
        key: 'concern',
        text: 'What worries you most about AI support?',
        options: [
          { key: 'privacy', label: 'Privacy: who sees what I share?' },
          { key: 'robotic', label: 'That it will feel robotic' },
          { key: 'wont_work', label: 'That it just won’t work' },
          { key: 'price', label: 'The price' },
          { key: 'nothing', label: 'Nothing, I’d give it a try' }
        ]
      },
      {
        key: 'willingness_to_pay',
        text: 'If it really helped you quit, how much would make sense to pay per month?',
        options: [
          { key: 'free_only', label: 'Only if it’s free or covered by my health fund' },
          { key: 'upto_30', label: 'Up to ₪30' },
          { key: '30_80', label: '₪30–80' },
          { key: 'over_80', label: 'More than ₪80' }
        ]
      }
    ],
    result: {
      eyebrow: 'Your smoking profile',
      types: {
        stress: {
          title: 'Stress smoking',
          essence: 'Your cigarette is a pressure valve: it kicks in exactly at the hard moments.',
          moment: 'the moment stress rises',
          techniques: [
            { name: 'A moment of pause', text: 'When stress rises, stop for one second before lighting up. The pause itself gives you back control.' },
            { name: 'Change the situation', text: 'Leave the room, move the pack away, drink something cold. A craving weakens when the trigger is far away.' },
            { name: 'Ride the wave', text: 'Most craving waves pass without smoking. Slow breathing helps you get through them, wave after wave.' }
          ]
        },
        habit: {
          title: 'Habit smoking',
          essence: 'Your cigarette is woven into your day: coffee, driving, breaks.',
          moment: 'the automatic moment: coffee, a break, driving',
          techniques: [
            { name: 'Map the regulars', text: 'Write down the cigarettes that come on their own (coffee, driving, breaks). A habit you can see, you can take apart.' },
            { name: 'Break the pairs', text: 'Change one detail of the ritual: coffee somewhere else, a break on the other side of the building.' },
            { name: 'Move the cues away', text: 'The pack out of your pocket, the lighter off the table. Out of reach is out of mind.' }
          ]
        },
        social: {
          title: 'Social smoking',
          essence: 'Your cigarette lives among people: nights out and shared breaks.',
          moment: 'the moment everyone goes out to smoke',
          techniques: [
            { name: 'A line ready in advance', text: '«I’m trying to quit, don’t offer me one.» With an answer ready, the moment is much less awkward.' },
            { name: 'Plan the night out', text: 'Know in advance when everyone steps out to smoke, and decide what you’ll do in those minutes instead.' },
            { name: 'Recruit one person', text: 'A friend or partner who knows and supports you can make it easier.' }
          ]
        },
        reward: {
          title: 'Treat smoking',
          essence: 'Your cigarette is the reward: the small moment you’ve earned.',
          moment: 'the end of the day, when you’ve earned something good',
          techniques: [
            { name: 'Swap the reward, don’t give it up', text: 'The break, the good coffee, the moment outside all stay. Only the cigarette changes.' },
            { name: 'A new evening ritual', text: 'Something small to look forward to at the end of the day, that’s a real treat and not a compromise.' },
            { name: 'Keep your breaks', text: 'You can take a break without a cigarette. The break is the real need, not the smoke.' }
          ]
        }
      },
      secondaryChip: 'And also: ',
      mixTwo: 'Most people are a mix of a few types. This is your mix.',
      mixSingle: 'Your picture is especially clear: one type clearly leads.',
      techniquesHeader: 'What works for your type',
      secondarySubLabel: function (title) { return 'And for your ' + title.toLowerCase() + ' side:'; },
      bridgeHeader: 'And for the critical moment itself',
      bridgeBody: function (moment) {
        return 'For your type, the critical moment is ' + moment + '. That’s exactly why we built Hila, Neshima’s coach: a conversation about exactly this moment, without judgement. The Neshima app is also available in English.';
      },
      shareNudge: 'Know people who’d recognise themselves in this type? Send them the quiz.',
      cravingLines: {
        morning: 'The morning is your starting point: beat the first cigarette and you change the whole day.',
        after_meals: 'The moments after meals are your opportunity: a new ritual instead of an old one.',
        evening: 'Evenings are your ground, so it’s worth preparing for them in advance.',
        stress_moments: 'Moments of stress are your key: that’s where the habit is strongest, and that’s where it changes.',
        with_friends: 'Get-togethers are your challenge: you can stay in the room without lighting up.'
      },
      reassuranceLines: {
        privacy: 'A fair question. Your conversations with Hila are kept for as long as your account exists, and the Neshima team can read them. To reply, the conversation is sent to an AI service. You can delete your conversation history at any time from the “Me” button at the top of the home screen.',
        robotic: 'And Hila doesn’t lecture or preach. She talks with you at eye level.',
        wont_work: 'No magic promises: you start small, see what works for you, and go from there.',
        nothing: 'Then you can start with the first stage.'
      },
      cta: 'Talk to Hila now',
      startCta: 'Start the first stage for free',
      startNote: 'After that, ₪349.',
      shareButton: 'Share',
      shareCopied: 'Link copied'
    },
    sales: {
      oldHead: 'Willpower alone',
      newHead: 'The Neshima method',
      rows: [
        ['Waiting for the craving to pass', 'Knowing what to do when it comes'],
        ['A day counter that resets after a slip', 'A count of cravings you got through, which only goes up'],
        ['Every attempt starts from zero', 'Preparing before quit day']
      ],
      whyHead: 'Why this way',
      why: [
        { text: 'US clinical guidelines recommend that adults who aren’t pregnant combine behavioural support with medication for quitting. Neshima gives you support, and information about nicotine replacement and medications. The treatment itself doesn’t come from Neshima: talk to a doctor or pharmacist about it.',
          source: 'USPSTF, 2021',
          href: 'https://www.uspreventiveservicestaskforce.org/uspstf/recommendation/tobacco-use-in-adults-and-pregnant-women-counseling-and-interventions'
        },
        { text: 'In a 2025 US study, 454 adults took part, and all of them got nicotine replacement. Those who got an app with support tailored to risky moments stayed off cigarettes more often: 16.4% compared with 10% on another quit-smoking app, in a verified check after six months. The study did not test Neshima.',
          source: 'JAMA Network Open, 2025',
          href: 'https://jamanetwork.com/journals/jamanetworkopen/fullarticle/2837640'
        },
        { text: 'Neshima is being built with guidance from a certified stop-smoking counsellor.' }
      ],
      faqHead: 'Questions that come up',
      faq: [
        ['I’ve tried before and it didn’t work', 'An attempt that didn’t hold isn’t the end of the road. You can learn from it when it was hardest, and get ready for that moment.'],
        ['I’ll wait for a calmer time', 'A busy time follows a calm one too. When you learn to get through a craving in life as it is, that stays with you.'],
        ['Does it really work?', 'We make no promise, and we have no Neshima success data. The method draws on research and clinical guidelines. They’re linked above.'],
        ['There are free bots. Why pay?', 'A bot answers questions. Neshima has a programme in stages, exercises for the moment of a craving, and a count of the cravings you got through. You can try the first stage for free.'],
        ['What’s free and what’s paid?', 'The first stage is free. At the end of it you decide whether to continue for ₪349.']
      ]
    },
    email: {
      header: 'Want news from Neshima?',
      label: 'Your email',
      placeholder: 'name@example.com',
      invalid: 'That email address doesn’t look right. Could you check it?',
      button: 'Keep me posted',
      micro: 'We’ll use your email only to update you on what’s new. Details in ',
      policyLead: 'the ',
      policy: 'Privacy Policy',
      success: 'Thank you 💛 We’ll keep you posted.',
      error: 'Oops, something went wrong sending it. You can try again.'
    },
    ui: {
      back: 'Back to the previous question',
      backToIntro: 'Back to the start',
      progress: function (n, total) { return 'Question ' + n + ' of ' + total; },
      menuOpen: 'Open menu',
      menuClose: 'Close menu'
    }
  };

  var QUIZ_HE = {
    brand: 'נשימה',
    intro: {
      title: 'מה סוג העישון שלך?',
      sub: 'שש שאלות, דקה אחת, בלי שיפוט. בסוף מחכה לך פרופיל אישי.',
      start: 'להתחיל'
    },
    questions: [
      {
        key: 'attempts',
        text: 'כמה פעמים ניסית ברצינות להפסיק לעשן?',
        options: [
          { key: 'never', label: 'עוד לא ניסיתי' },
          { key: 'once', label: 'פעם אחת' },
          { key: 'two_three', label: '2-3 פעמים' },
          { key: 'four_plus', label: '4 פעמים או יותר' }
        ]
      },
      {
        key: 'obstacle',
        text: 'מה הכי מקשה עליך להפסיק?',
        options: [
          { key: 'stress', label: 'לחץ — הסיגריה היא הדרך שלי להירגע' },
          { key: 'habit', label: 'הרגל — זה פשוט חלק מהיום שלי (קפה, נהיגה, הפסקות)' },
          { key: 'social', label: 'חברה — כשמעשנים סביבי, קשה לא להצטרף' },
          { key: 'reward', label: 'פינוק — זה הפרס שלי, רגע קטן שכולו שלי' }
        ]
      },
      {
        key: 'hardest_cig',
        text: 'איזו סיגריה הכי קשה לוותר עליה?',
        options: [
          { key: 'first_morning', label: 'הראשונה של הבוקר, עם הקפה' },
          { key: 'after_hard_moment', label: 'זו שאחרי רגע קשה או עצבים' },
          { key: 'social_night', label: 'זו של הבילוי — עם חברים, בערב בחוץ' },
          { key: 'evening_treat', label: 'זו של סוף היום — השקט שמגיע לך' }
        ]
      },
      {
        key: 'craving_time',
        text: 'מתי הכי קשה לך בלי סיגריה?',
        options: [
          { key: 'morning', label: 'בבוקר, עם הקפה הראשון' },
          { key: 'after_meals', label: 'אחרי ארוחות ובהפסקות' },
          { key: 'evening', label: 'בערבים ובסופי שבוע' },
          { key: 'stress_moments', label: 'ברגעים של לחץ ועצבים' },
          { key: 'with_friends', label: 'במפגשים עם חברים' }
        ]
      },
      {
        key: 'concern',
        text: 'מה הכי מדאיג אותך לגבי ליווי AI?',
        options: [
          { key: 'privacy', label: 'פרטיות — מי רואה את מה שאספר?' },
          { key: 'robotic', label: 'שזה ירגיש רובוטי' },
          { key: 'wont_work', label: 'שזה פשוט לא יעבוד' },
          { key: 'price', label: 'המחיר' },
          { key: 'nothing', label: 'שום דבר — הייתי מנסה' }
        ]
      },
      {
        key: 'willingness_to_pay',
        text: 'אם זה באמת היה עוזר לך להפסיק — כמה היה הגיוני לשלם בחודש?',
        options: [
          { key: 'free_only', label: 'רק אם זה בחינם או במימון קופת החולים' },
          { key: 'upto_30', label: 'עד 30 ₪' },
          { key: '30_80', label: '30-80 ₪' },
          { key: 'over_80', label: 'יותר מ-80 ₪' }
        ]
      }
    ],
    result: {
      eyebrow: 'פרופיל העישון שלך',
      types: {
        stress: {
          title: 'עישון של לחץ',
          essence: 'הסיגריה שלך היא שסתום לחץ — היא עובדת בדיוק ברגעים הקשים.',
          moment: 'הרגע שבו הלחץ עולה',
          techniques: [
            { name: 'רגע של עצירה', text: 'כשהלחץ עולה, לעצור שנייה אחת לפני שמדליקים. עצם העצירה מחזירה שליטה.' },
            { name: 'לשנות את הסיטואציה', text: 'לצאת מהחדר, להרחיק את החפיסה, לשתות משהו קר. חשק נחלש כשהטריגר רחוק.' },
            { name: 'לרכוב על הגל', text: 'רוב גלי החשק חולפים בלי לעשן. נשימה איטית עוזרת לעבור אותם, גל אחרי גל.' }
          ]
        },
        habit: {
          title: 'עישון של הרגל',
          essence: 'הסיגריה שלך תפורה לתוך היום — קפה, נהיגה, הפסקות.',
          moment: 'הרגע האוטומטי — קפה, הפסקה, נהיגה',
          techniques: [
            { name: 'למפות את הקבועות', text: 'לרשום את הסיגריות שבאות לבד (קפה, נהיגה, הפסקה). הרגל שרואים אפשר לפרק.' },
            { name: 'לשבור את הצמדים', text: 'לשנות פרט אחד בטקס: קפה במקום אחר, הפסקה בצד השני של הבניין.' },
            { name: 'להרחיק את הגירויים', text: 'חפיסה לא בכיס, מצת לא על השולחן. מה שרחוק מהיד רחוק מהפה.' }
          ]
        },
        social: {
          title: 'עישון חברתי',
          essence: 'הסיגריה שלך חיה בין אנשים — בבילויים ובהפסקות משותפות.',
          moment: 'הרגע שבו כולם יוצאים לעשן',
          techniques: [
            { name: 'משפט מוכן מראש', text: '«אני בניסיון הפסקה, אל תציעו לי» — כשיש תשובה מוכנה, הרגע הרבה פחות מביך.' },
            { name: 'לתכנן את הבילוי', text: 'לדעת מראש מתי כולם יוצאים לעשן, ולהחליט מה עושים באותן דקות במקום.' },
            { name: 'לגייס אדם אחד', text: 'חבר או בת זוג שיודעים ותומכים יכולים להקל.' }
          ]
        },
        reward: {
          title: 'עישון של פינוק',
          essence: 'הסיגריה שלך היא הפרס — הרגע הקטן שמגיע לך.',
          moment: 'סוף היום, כשמגיע לך משהו טוב',
          techniques: [
            { name: 'להחליף את הפרס, לא לוותר עליו', text: 'ההפסקה, הקפה הטוב, הרגע באוויר נשארים. רק הסיגריה מתחלפת.' },
            { name: 'טקס ערב חדש', text: 'משהו קטן שמחכים לו בסוף היום, שהוא באמת פינוק ולא פשרה.' },
            { name: 'לשמור על ההפסקות', text: 'מותר לקחת הפסקה בלי סיגריה. ההפסקה היא הצורך האמיתי — לא העשן.' }
          ]
        }
      },
      secondaryChip: 'וגם: ',
      mixTwo: 'רוב האנשים הם שילוב של כמה סוגים — זה השילוב שלך.',
      mixSingle: 'אצלך התמונה חדה במיוחד — סוג אחד מוביל בבירור.',
      techniquesHeader: 'מה יכול לעזור לסוג שלך',
      secondarySubLabel: function (title) { return 'ובשביל הצד של ' + title + ':'; },
      bridgeHeader: 'ולרגע הקריטי עצמו',
      bridgeBody: function (moment) {
        return 'לסוג שלך הרגע הקריטי הוא ' + moment + '. בדיוק בשביל זה בנינו את הילה, המאמנת של נשימה — שיחה על הרגע הזה בדיוק, בלי שיפוט.';
      },
      shareNudge: 'מכירים אנשים שמזהים את עצמם בסוג הזה? שלחו להם את השאלון.',
      cravingLines: {
        morning: 'הבוקר הוא נקודת ההתחלה שלך: לנצח את הסיגריה הראשונה זה לשנות את כל היום.',
        after_meals: 'הרגעים שאחרי האוכל הם ההזדמנות שלך: טקס חדש במקום טקס ישן.',
        evening: 'הערבים הם המגרש שלך, ולכן כדאי להתכונן אליהם מראש.',
        stress_moments: 'רגעי הלחץ הם המפתח שלך: שם ההרגל הכי חזק — ושם גם משתנים.',
        with_friends: 'המפגשים הם האתגר שלך: אפשר להישאר בפנים גם בלי להדליק.'
      },
      reassuranceLines: {
        privacy: 'ומה שחשוב לדעת: השיחות עם הילה נשמרות כל עוד החשבון קיים, וצוות נשימה יכול לקרוא אותן. כדי לענות, השיחה עוברת לשירות בינה מלאכותית. אפשר למחוק את היסטוריית השיחות בכל רגע, דרך הכפתור «אני» שבראש מסך הבית.',
        robotic: 'והילה לא מרצה ולא מטיפה — היא מדברת איתך בגובה העיניים, בעברית.',
        wont_work: 'בלי הבטחות קסם: מתחילים בקטן, רואים מה עובד לך, ומתקדמים משם.',
        nothing: 'אז אפשר להתחיל כבר בשלב הראשון.'
      },
      cta: 'לדבר עם הילה עכשיו',
      startCta: 'להתחיל את השלב הראשון בחינם',
      startNote: 'ההמשך ב־₪349.',
      shareButton: 'לשתף',
      shareCopied: 'הקישור הועתק'
    },
    sales: {
      oldHead: 'כוח רצון לבד',
      newHead: 'השיטה של נשימה',
      rows: [
        ['מחכים שהחשק יעבור', 'יודעים מה עושים כשהוא מגיע'],
        ['מונה ימים שמתאפס אחרי מעידה', 'מונה חשקים שעברתם, שרק עולה'],
        ['כל ניסיון מתחיל מאפס', 'מתכוננים לפני יום ההפסקה']
      ],
      whyHead: 'למה דווקא ככה',
      why: [
        { text: 'ההנחיות הקליניות בארה״ב ממליצות למבוגרים שאינם בהיריון לשלב ליווי התנהגותי עם טיפול תרופתי לגמילה. בנשימה מקבלים ליווי ומידע על תחליפי ניקוטין ותרופות. את הטיפול עצמו לא מקבלים מנשימה: על כך מדברים עם רופא או רוקח.',
          source: 'USPSTF, 2021',
          href: 'https://www.uspreventiveservicestaskforce.org/uspstf/recommendation/tobacco-use-in-adults-and-pregnant-women-counseling-and-interventions'
        },
        { text: 'במחקר מ־2025 בארצות הברית השתתפו 454 מבוגרים, וכולם קיבלו תחליפי ניקוטין. מי שקיבלו אפליקציה עם תמיכה מותאמת לרגעי סיכון נמנעו מעישון יותר: 16.4% לעומת 10% באפליקציית גמילה אחרת, בבדיקה מאמתת אחרי חצי שנה. המחקר לא בדק את נשימה.',
          source: 'JAMA Network Open, 2025',
          href: 'https://jamanetwork.com/journals/jamanetworkopen/fullarticle/2837640'
        },
        { text: 'נשימה נבנית בליווי יועצת מוסמכת לגמילה מעישון.' }
      ],
      faqHead: 'שאלות שעולות',
      faq: [
        ['כבר ניסיתי ולא הצלחתי', 'ניסיון שלא החזיק הוא לא סוף הדרך. אפשר ללמוד ממנו מתי היה הכי קשה, ולהתכונן לרגע הזה.'],
        ['אחכה לתקופה רגועה יותר', 'גם אחרי תקופה רגועה מגיעה תקופה עמוסה. כשלומדים לעבור חשק בתוך החיים כמו שהם, זה נשאר איתכם.'],
        ['זה באמת עובד?', 'אין לנו הבטחה, וגם לא נתוני הצלחה של נשימה. השיטה נשענת על מחקר והנחיות קליניות, שמופיעים כאן למעלה עם קישורים.'],
        ['יש בוטים בחינם, למה לשלם?', 'בוט עונה על שאלות. בנשימה יש תוכנית בשלבים, תרגילים לרגע החשק ומונה של חשקים שעברתם. את השלב הראשון אפשר לנסות בחינם.'],
        ['מה בחינם ומה בתשלום?', 'השלב הראשון בחינם. בסופו מחליטים אם להמשיך ב־₪349.']
      ]
    },
    email: {
      header: 'רוצים לקבל חדשות מנשימה?',
      label: 'המייל שלך',
      placeholder: 'name@example.com',
      invalid: 'כתובת המייל לא נראית תקינה. אפשר לבדוק אותה?',
      button: 'לעדכן אותי',
      micro: 'המייל משמש רק לעדכונים על מה שחדש. פרטים ',
      policyLead: 'ב',
      policy: 'מדיניות הפרטיות',
      success: 'תודה 💛 נעדכן אותך.',
      error: 'אופס, משהו השתבש בשליחה. אפשר לנסות שוב.'
    },
    ui: {
      back: 'חזרה לשאלה הקודמת',
      backToIntro: 'חזרה להתחלה',
      progress: function (n, total) { return 'שאלה ' + n + ' מתוך ' + total; },
      menuOpen: 'פתיחת תפריט',
      menuClose: 'סגירת תפריט'
    }
  };

  var LANG = document.documentElement.lang === 'en' ? 'en' : 'he';
  var QUIZ = LANG === 'en' ? QUIZ_EN : QUIZ_HE;

  /* ---- State ---- */
  var app = document.getElementById('quizApp');
  var answers = {}; // question key -> stored option key
  var quizId = null; // client-generated at quiz start; joins the two POSTs
  var answersPosted = false; // POST №1 fires once, when the result renders

  function newQuizId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'q-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  /* ---- Scoring (PRO-33 spec): weights 2/2/1, secondary only at score >= 2 ---- */
  var HARDEST_TO_TYPE = {
    first_morning: 'habit',
    after_hard_moment: 'stress',
    social_night: 'social',
    evening_treat: 'reward'
  };
  var CRAVING_TO_TYPE = {
    morning: 'habit',
    after_meals: 'habit',
    evening: 'reward',
    stress_moments: 'stress',
    with_friends: 'social'
  };
  var TIE_ORDER = ['stress', 'reward', 'habit', 'social'];

  // Pure: answers -> { primary, secondary|null }. Tie-break: Q2's vote, then
  // hardest_cig's vote, then the fixed order above. Timing alone (score 1)
  // never makes a secondary.
  function scoreProfile(a) {
    var scores = { stress: 0, habit: 0, social: 0, reward: 0 };
    scores[a.obstacle] += 2;
    scores[HARDEST_TO_TYPE[a.hardest_cig]] += 2;
    scores[CRAVING_TO_TYPE[a.craving_time]] += 1;

    function pick(excluded) {
      var best = -1;
      TIE_ORDER.forEach(function (t) {
        if (t !== excluded && scores[t] > best) best = scores[t];
      });
      var tied = TIE_ORDER.filter(function (t) {
        return t !== excluded && scores[t] === best;
      });
      if (tied.indexOf(a.obstacle) !== -1) return a.obstacle;
      if (tied.indexOf(HARDEST_TO_TYPE[a.hardest_cig]) !== -1) return HARDEST_TO_TYPE[a.hardest_cig];
      return tied[0];
    }

    var primary = pick(null);
    var secondary = pick(primary);
    return { primary: primary, secondary: scores[secondary] >= 2 ? secondary : null };
  }

  function profile() {
    return scoreProfile(answers);
  }

  function postResponse(email) {
    var p = profile();
    var payload = {
      quiz_id: quizId,
      answers: answers,
      result_type: p.primary,
      source: 'quiz',
      lang: LANG
    };
    if (p.secondary) payload.result_secondary = p.secondary;
    if (email) payload.email = email;
    return email ? postWithinEmailLimit(payload) : post(payload);
  }

  function post(payload, signal) {
    return fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: signal
    });
  }

  function postWithinEmailLimit(payload) {
    var limit = new AbortController();
    var timer = window.setTimeout(function () { limit.abort(); }, EMAIL_SEND_LIMIT_MS);
    return post(payload, limit.signal).finally(function () { window.clearTimeout(timer); });
  }

  /* ---- Rendering ---- */
  function focusHeading() {
    bringCardBelowHeader();
    var h = app.querySelector('[data-focus]');
    if (h) h.focus();
  }

  function renderIntro() {
    app.innerHTML =
      '<div class="quiz-intro center">' +
      '<p class="eyebrow">' + QUIZ.brand + '</p>' +
      '<h1 class="quiz-title" tabindex="-1" data-focus>' + QUIZ.intro.title + '</h1>' +
      '<p class="quiz-sub">' + QUIZ.intro.sub + '</p>' +
      '<button type="button" class="btn btn-primary btn-lg" id="quizStart">' + QUIZ.intro.start + '</button>' +
      '</div>';
    document.getElementById('quizStart').addEventListener('click', function () {
      if (!quizId) quizId = newQuizId();
      goTo(0);
    });
    focusHeading();
  }

  var INTRO = 'intro';
  var RESULT = 'result';

  function answeredBefore(idx) {
    for (var i = 0; i < idx; i++) {
      if (!answers[QUIZ.questions[i].key]) return false;
    }
    return true;
  }

  function reachable(step) {
    if (step === RESULT) return answeredBefore(QUIZ.questions.length);
    return typeof step === 'number' && step >= 0 && step < QUIZ.questions.length && answeredBefore(step);
  }

  var CARD_GAP_BELOW_HEADER = 16;

  function bringCardBelowHeader() {
    var headerBottom = header.getBoundingClientRect().bottom;
    var cardTop = app.getBoundingClientRect().top;
    if (cardTop < headerBottom) window.scrollBy(0, cardTop - headerBottom - CARD_GAP_BELOW_HEADER);
  }

  function render(step) {
    if (step === RESULT) renderResult();
    else if (step === INTRO) renderIntro();
    else renderQuestion(step);
  }

  function goTo(step) {
    history.pushState({ quizStep: step }, '');
    render(step);
  }

  function showFromHistory(state) {
    var step = state && state.quizStep;
    if (!reachable(step)) {
      step = INTRO;
      history.replaceState({ quizStep: INTRO }, '');
    }
    render(step);
  }

  window.addEventListener('popstate', function (e) {
    showFromHistory(e.state);
  });

  function renderDots(current) {
    var total = QUIZ.questions.length;
    var dots = '';
    for (var i = 0; i < total; i++) {
      var cls = i < current ? ' done' : i === current ? ' active' : '';
      dots += '<span class="quiz-dot' + cls + '"></span>';
    }
    return (
      '<div class="quiz-progress" aria-hidden="true">' + dots + '</div>' +
      '<p class="visually-hidden">' + QUIZ.ui.progress(current + 1, total) + '</p>'
    );
  }

  // Keyboard activation fires a click with detail 0, so only pointer taps are held back.
  function ignoringEarlyPointerTaps(renderedAt, handler) {
    return function (e) {
      if (e.detail > 0 && Date.now() - renderedAt < DOUBLE_TAP_WINDOW_MS) return;
      handler();
    };
  }

  function renderQuestion(idx) {
    var q = QUIZ.questions[idx];
    var chosen = answers[q.key];
    var html =
      renderDots(idx) +
      '<h2 class="quiz-question" tabindex="-1" data-focus>' + q.text + '</h2>' +
      '<div class="quiz-options" role="group" aria-label="' + q.text + '">';
    q.options.forEach(function (opt) {
      var selected = chosen === opt.key;
      html +=
        '<button type="button" class="quiz-option' + (selected ? ' selected' : '') + '"' +
        ' data-key="' + opt.key + '"' +
        (selected ? ' aria-pressed="true"' : ' aria-pressed="false"') +
        '>' + opt.label + '</button>';
    });
    html += '</div>';
    html +=
      '<button type="button" class="quiz-back" id="quizBack">' +
      (idx === 0 ? QUIZ.ui.backToIntro : QUIZ.ui.back) +
      '</button>';
    app.innerHTML = html;

    var renderedAt = Date.now();
    app.querySelectorAll('.quiz-option').forEach(function (btn) {
      btn.addEventListener('click', ignoringEarlyPointerTaps(renderedAt, function () {
        answers[q.key] = btn.getAttribute('data-key');
        goTo(idx + 1 < QUIZ.questions.length ? idx + 1 : RESULT);
      }));
    });
    document.getElementById('quizBack').addEventListener('click', ignoringEarlyPointerTaps(renderedAt, function () {
      history.back();
    }));
    focusHeading();
  }

  function techniquesHtml(items) {
    var html = '';
    items.forEach(function (t) {
      html += '<li class="quiz-tech"><strong>' + t.name + '</strong> — ' + t.text + '</li>';
    });
    return html;
  }

  function startHtml() {
    return '<div class="quiz-start">' +
      '<a href="#" class="btn btn-primary btn-lg js-chat">' + QUIZ.result.startCta + '</a>' +
      '<p class="quiz-start-note">' + QUIZ.result.startNote + '</p>' +
      '</div>';
  }

  function salesHtml(s) {
    var oldItems = '', newItems = '', why = '', faq = '';
    s.rows.forEach(function (r) {
      oldItems += '<li>' + r[0] + '</li>';
      newItems += '<li>' + r[1] + '</li>';
    });
    s.why.forEach(function (w) {
      why += '<li>' + w.text +
        (w.href ? ' <a class="source-link" href="' + w.href + '" target="_blank" rel="noopener" lang="en" dir="ltr">' + w.source + '</a>' : '') +
        '</li>';
    });
    s.faq.forEach(function (f) {
      faq += '<details><summary>' + f[0] + '</summary><p>' + f[1] + '</p></details>';
    });
    return '<div class="quiz-sales">' +
      '<div class="compare-grid">' +
      '<div class="compare-col old"><h3 class="compare-head">' + s.oldHead + '</h3><ul>' + oldItems + '</ul></div>' +
      '<div class="compare-col new"><h3 class="compare-head">' + s.newHead + '</h3><ul>' + newItems + '</ul></div>' +
      '</div>' +
      '<h3 class="quiz-sales-head">' + s.whyHead + '</h3>' +
      '<ul class="why-list">' + why + '</ul>' +
      '<h3 class="quiz-sales-head">' + s.faqHead + '</h3>' +
      '<div class="faq-list">' + faq + '</div>' +
      '</div>';
  }

  function wireShare(btn) {
    var status = btn.parentNode.querySelector('.share-status');
    function say(text) {
      status.textContent = '';
      window.setTimeout(function () { status.textContent = text; }, 50);
    }
    btn.addEventListener('click', function () {
      var url = location.origin + location.pathname;
      function copy() {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(
            function () { say(QUIZ.result.shareCopied); },
            function () { say(url); }
          );
        } else {
          say(url);
        }
      }
      if (navigator.share) {
        navigator.share({ title: document.title, url: url }).catch(function (err) {
          if (!err || err.name !== 'AbortError') copy();
        });
      } else {
        copy();
      }
    });
  }

  function renderResult() {
    var p = profile();
    var primary = QUIZ.result.types[p.primary];
    var secondary = p.secondary ? QUIZ.result.types[p.secondary] : null;
    var cravingLine = QUIZ.result.cravingLines[answers.craving_time];
    var reassuranceLine = QUIZ.result.reassuranceLines[answers.concern];

    var cardHtml =
      '<div class="quiz-profile-card">' +
      '<p class="quiz-profile-brand" aria-hidden="true">' +
      '<svg class="brand-mark" viewBox="0 0 48 48"><use href="#logo-mark"></use></svg>' +
      '<span>' + QUIZ.brand + '</span>' +
      '</p>' +
      '<p class="eyebrow">' + QUIZ.result.eyebrow + '</p>' +
      '<h2 class="quiz-title quiz-profile-title" tabindex="-1" data-focus>' + primary.title + '</h2>' +
      (secondary
        ? '<p class="quiz-chip">' + QUIZ.result.secondaryChip + secondary.title + '</p>'
        : '') +
      '<p class="quiz-mix">' + (secondary ? QUIZ.result.mixTwo : QUIZ.result.mixSingle) + '</p>' +
      '<p class="quiz-essence">' + primary.essence + '</p>' +
      (secondary ? '<p class="quiz-essence">' + secondary.essence + '</p>' : '') +
      '<h3 class="quiz-tech-header">' + QUIZ.result.techniquesHeader + '</h3>' +
      '<ul class="quiz-tech-list">' + techniquesHtml(primary.techniques) + '</ul>' +
      (secondary
        ? '<p class="quiz-tech-sublabel">' + QUIZ.result.secondarySubLabel(secondary.title) + '</p>' +
          '<ul class="quiz-tech-list">' + techniquesHtml(secondary.techniques.slice(0, 2)) + '</ul>'
        : '') +
      '<h3 class="quiz-bridge-header">' + QUIZ.result.bridgeHeader + '</h3>' +
      '<p class="quiz-bridge-body">' + QUIZ.result.bridgeBody(primary.moment) + '</p>' +
      '</div>';

    var profileLines =
      '<p class="quiz-line">' + cravingLine + '</p>' +
      (reassuranceLine ? '<p class="quiz-line">' + reassuranceLine + '</p>' : '');

    var emailHtml =
      '<div class="quiz-email">' +
      '<h3>' + QUIZ.email.header + '</h3>' +
      '<form id="quizEmailForm" class="quiz-email-form" novalidate>' +
      '<label for="quizEmail" class="quiz-email-label">' + QUIZ.email.label + '</label>' +
      '<div class="quiz-email-row">' +
      '<input type="email" id="quizEmail" name="email" class="quiz-email-input" dir="ltr" maxlength="200"' +
      ' placeholder="' + QUIZ.email.placeholder + '" autocomplete="email" aria-describedby="quizEmailStatus" required />' +
      '<button type="submit" class="btn btn-primary">' + QUIZ.email.button + '</button>' +
      '</div>' +
      /* Honeypot — mirrors the backend contract; humans never see it. */
      '<input type="text" name="website" class="visually-hidden" tabindex="-1" autocomplete="off" aria-hidden="true" />' +
      '<p class="form-status" id="quizEmailStatus" role="status"></p>' +
      '<p class="quiz-micro">' + QUIZ.email.micro + '<span class="policy-mention">' + QUIZ.email.policyLead +
      '<button type="button" class="policy-link js-policy" aria-haspopup="dialog">' + QUIZ.email.policy + '</button>.</span></p>' +
      '</form>' +
      '</div>';

    app.innerHTML = QUIZ.sales
      ? '<div class="quiz-result">' +
        cardHtml +
        profileLines +
        startHtml() +
        salesHtml(QUIZ.sales) +
        startHtml() +
        emailHtml +
        '<div class="share-row">' +
        '<p>' + QUIZ.result.shareNudge + '</p>' +
        '<button type="button" class="btn btn-ghost js-share">' + QUIZ.result.shareButton + '</button>' +
        '<p class="share-status" role="status"></p>' +
        '</div>' +
        '</div>'
      : '<div class="quiz-result">' +
        cardHtml +
        '<p class="quiz-share">' + QUIZ.result.shareNudge + '</p>' +
        profileLines +
        emailHtml +
        '<hr class="quiz-divider" />' +
        '<div class="center">' +
        '<a href="#" class="btn btn-primary btn-lg js-chat">' + QUIZ.result.cta + '</a>' +
        '</div>' +
        '</div>';

    // Late js-chat links (rendered after the initial shell wiring).
    app.querySelectorAll('a.js-chat').forEach(function (a) {
      a.href = CHAT_URL;
      a.target = '_blank';
      a.rel = 'noopener';
    });
    app.querySelectorAll('.js-share').forEach(wireShare);

    // POST №1 — the anonymous answer set, once. Failure is silent to the
    // visitor: the result still shows.
    if (!answersPosted) {
      answersPosted = true;
      postResponse().catch(function (err) {
        console.error('[Neshima] quiz response not stored:', err);
      });
    }

    var form = document.getElementById('quizEmailForm');
    var input = document.getElementById('quizEmail');
    var status = document.getElementById('quizEmailStatus');
    function clearStatus() {
      input.removeAttribute('aria-invalid');
      status.textContent = '';
      status.classList.remove('error');
    }
    input.addEventListener('input', clearStatus);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearStatus();
      if (!input.checkValidity()) {
        input.setAttribute('aria-invalid', 'true');
        status.textContent = QUIZ.email.invalid;
        status.classList.add('error');
        input.focus();
        return;
      }
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.setAttribute('aria-busy', 'true');
      var email = input.value.trim();
      var honeypot = form.querySelector('input[name="website"]').value;
      var payloadEmail = email;
      var send = honeypot
        ? postHoneypot(honeypot, payloadEmail)
        : postResponse(payloadEmail);
      send
        .then(function (res) {
          if (res.ok) {
            form.innerHTML = '<p class="quiz-email-success" tabindex="-1">' + QUIZ.email.success + '</p>';
            form.firstChild.focus();
          } else {
            throw new Error('bad status ' + res.status);
          }
        })
        .catch(function () {
          status.textContent = QUIZ.email.error;
          status.classList.add('error');
          btn.disabled = false;
          btn.removeAttribute('aria-busy');
        });
    });

    focusHeading();
  }

  // A filled honeypot still posts (the backend answers 200 and stores nothing),
  // so bots see nothing special.
  function postHoneypot(honeypot, email) {
    var p = profile();
    var payload = {
      quiz_id: quizId,
      answers: answers,
      result_type: p.primary,
      source: 'quiz',
      lang: LANG,
      email: email,
      website: honeypot
    };
    if (p.secondary) payload.result_secondary = p.secondary;
    return postWithinEmailLimit(payload);
  }

  showFromHistory(null);
})();
