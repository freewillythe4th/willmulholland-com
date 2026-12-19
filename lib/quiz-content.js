export const meta = {
  "title": "What kind of AI marketer are you?",
  "kicker": "THE INTELLIGENT GROWTH ARCHETYPE QUIZ",
  "subtitle": "12 questions about how you use AI in your marketing. You get your archetype, your blind spot and 1 thing to try this week.",
  "ctaLabel": "Find my archetype",
  "pills": [
    "12 questions",
    "2 minutes",
    "Free, results on the spot"
  ],
  "proofLine": "Built by Will Mulholland (Intelligent Growth)",
  "gateHeading": "Your report card is ready.",
  "gateSub": "Add your details to see your archetype. I'll email you the full breakdown and a link back to your card, and you'll get Intelligent Growth, my email on using AI in marketing. Unsubscribe any time.",
  "roleOptions": [
    "In-house marketer",
    "Marketing manager or team lead",
    "Founder or solo operator",
    "Head of marketing, VP or C-suite",
    "Agency or freelancer",
    "Still figuring it out"
  ]
};

export const archetypes = [
  {
    "id": "architect",
    "name": "The Architect",
    "color": "#0E2252",
    "tagline": "You build the system once, then let it do the work.",
    "summary": "You don't open a blank chat. You open a folder Claude already knows, with your positioning, your customer notes and the last launch sitting in it. When a task comes up twice, you turn it into something you can run again.",
    "superpower": "Your second launch is faster than your first, because the brief, the research and the copy all start from what you've already built.",
    "blindSpot": "You can spend a whole afternoon building the system for a task that needed 20 minutes.",
    "nextMove": "Drop 1 customer call transcript into your marketing brain, ask Claude for the 5 lines the customer said in their own words, and send 1 piece of copy built on them by Friday.",
    "cardQuote": "I don't start from a blank chat. I start from a system that already knows the business.",
    "linkedinShareText": "I got The Architect on the Intelligent Growth archetype quiz. Apparently I build the system once and let it do the work, and my blind spot is spending an afternoon building a system for a 20-minute task. Fair. Which AI marketer are you? 12 questions, 2 minutes: https://intelligentgrowth.app/quiz"
  },
  {
    "id": "strategist",
    "name": "The Strategist",
    "color": "#1E40AF",
    "tagline": "You get the thinking right before anyone writes a word.",
    "summary": "You use Claude to think before you use it to write. Competitor research, customer patterns and the campaign plan all get pressure-tested first, so by the time anyone drafts copy you know what it's for. People bring you the messy brief because you can make sense of it.",
    "superpower": "You ask the question that changes the brief, so the team builds the right campaign instead of a polished wrong one.",
    "blindSpot": "Your best thinking is spread across 40 old chat threads, so you end up redoing the same research every quarter.",
    "nextMove": "Save your positioning and your latest competitor research as 2 files in a marketing brain folder, then ask Claude to plan your next campaign from those files instead of a new chat.",
    "cardQuote": "I use AI to think before I use it to write.",
    "linkedinShareText": "Took the Intelligent Growth archetype quiz and got The Strategist: I use AI to think before I use it to write. It also told me my best thinking is spread across 40 old chat threads, which is hard to argue with. 12 questions, 2 minutes if you want yours: https://intelligentgrowth.app/quiz"
  },
  {
    "id": "craftsman",
    "name": "The Craftsman",
    "color": "#5B6680",
    "tagline": "You won't ship it until it sounds like you.",
    "summary": "You treat the first draft as raw material. Claude gets you to a page fast, then you cut and rewrite until it sounds like the brand and like a person. You can spot AI copy from the first line, and yours never reads that way.",
    "superpower": "You can read a draft once, name the 3 lines that give it away as AI and fix them.",
    "blindSpot": "You fix the same voice problems by hand every time, so everything that ships has to wait for you.",
    "nextMove": "Put 5 pieces you're proud of in a voice file in a marketing brain folder, add the edits you always make, and have Claude draft against it before you touch a word.",
    "cardQuote": "AI gets me to a draft. I get it to good.",
    "linkedinShareText": "I'm The Craftsman, according to the Intelligent Growth archetype quiz. AI gets me to a draft and I get it to good. The blind spot it called out: I fix the same voice problems by hand every time. Keen to see what other marketers get. 12 questions, 2 minutes: https://intelligentgrowth.app/quiz"
  },
  {
    "id": "explorer",
    "name": "The Explorer",
    "color": "#AFC0E6",
    "tagline": "You've tried the new thing before most people have heard of it.",
    "summary": "You try the new model the day it comes out. You've got a browser full of half-built experiments, and you usually know what's possible a few months before your team does. When someone asks whether AI can do something, they ask you.",
    "superpower": "You find the tool or the trick that saves the team hours before anyone else knows it exists.",
    "blindSpot": "Last month's discovery rarely makes it into this month's work, so you keep starting from zero.",
    "nextMove": "Pick the experiment from the last month that saved you the most time, write the steps, the prompt and the context into a marketing brain folder, and run it again on Monday.",
    "cardQuote": "I've already tried the tool you're about to ask me about.",
    "linkedinShareText": "Got The Explorer on the Intelligent Growth archetype quiz, which tracks, because I'd already tried the tool you're about to ask me about. My blind spot is that last month's discovery rarely makes it into this month's work. What are you? 12 questions, 2 minutes: https://intelligentgrowth.app/quiz"
  }
];

export const questions = [
  {
    "id": 1,
    "prompt": "You've got a launch going out in 3 weeks. What's your first move?",
    "options": [
      {
        "label": "Work out who it's for and why they'd care before I open a single doc",
        "archetype": "strategist"
      },
      {
        "label": "Try that new research agent on it and see how far it gets before lunch",
        "archetype": "explorer"
      },
      {
        "label": "Write the 1 line the whole launch hangs on, then rewrite it until it's right",
        "archetype": "craftsman"
      },
      {
        "label": "Copy last launch's folder, swap in the new brief and have Claude draft the plan from it",
        "archetype": "architect"
      }
    ]
  },
  {
    "id": 2,
    "prompt": "You need a first draft of a landing page by the end of the day. How do you start?",
    "options": [
      {
        "label": "Run my landing page prompt with the positioning and customer notes already loaded",
        "archetype": "architect"
      },
      {
        "label": "Get Claude to interview me about the offer until the argument is clear",
        "archetype": "strategist"
      },
      {
        "label": "Get a rough draft out fast, then spend the afternoon rewriting it line by line",
        "archetype": "craftsman"
      },
      {
        "label": "Give the same brief to 3 models and keep the best bits from each",
        "archetype": "explorer"
      }
    ]
  },
  {
    "id": 3,
    "prompt": "A competitor ships a big update overnight. What do you do first?",
    "options": [
      {
        "label": "Point a deep research run at it and see what it finds that I'd have missed",
        "archetype": "explorer"
      },
      {
        "label": "Read their launch copy closely and note what they said better than us",
        "archetype": "craftsman"
      },
      {
        "label": "Add it to my competitor file so every future brief knows about it",
        "archetype": "architect"
      },
      {
        "label": "Work out what it says about where they're heading and what we do about it",
        "archetype": "strategist"
      }
    ]
  },
  {
    "id": 4,
    "prompt": "Your last 5 posts read a bit like everyone else's. How do you fix it?",
    "options": [
      {
        "label": "Mark every line I'd never say out loud and rewrite those",
        "archetype": "craftsman"
      },
      {
        "label": "Build a voice file from my best work so every draft starts from it",
        "archetype": "architect"
      },
      {
        "label": "Go back to the positioning, because bland copy usually means a bland point of view",
        "archetype": "strategist"
      },
      {
        "label": "Test a few voice prompts and tools side by side and keep what works",
        "archetype": "explorer"
      }
    ]
  },
  {
    "id": 5,
    "prompt": "Leadership wants a marketing update deck by 9am tomorrow. It's 4pm. What now?",
    "options": [
      {
        "label": "Open last quarter's deck, give Claude the new numbers and update it slide by slide",
        "archetype": "architect"
      },
      {
        "label": "Finally, a reason to try that AI slide tool I bookmarked",
        "archetype": "explorer"
      },
      {
        "label": "Decide the 1 thing they need to hear and build 5 slides around it",
        "archetype": "strategist"
      },
      {
        "label": "Draft it fast, then work on every slide headline until the deck reads well without me",
        "archetype": "craftsman"
      }
    ]
  },
  {
    "id": 6,
    "prompt": "You've just got access to an AI tool everyone's talking about. What do you do in the first hour?",
    "options": [
      {
        "label": "Hand it my hardest open question and see how well it thinks",
        "archetype": "strategist"
      },
      {
        "label": "Give it something I've written and see if it can match how I sound",
        "archetype": "craftsman"
      },
      {
        "label": "Click every setting, connect every tool and find out what it can do",
        "archetype": "explorer"
      },
      {
        "label": "Load in our positioning, personas and voice before I ask it anything",
        "archetype": "architect"
      }
    ]
  },
  {
    "id": 7,
    "prompt": "You wrote a great campaign brief 6 months ago. Where is it now?",
    "options": [
      {
        "label": "Somewhere in my chat history, but I'd build it differently with today's tools anyway",
        "archetype": "explorer"
      },
      {
        "label": "The doc's buried, but the thinking in it has shaped every brief since",
        "archetype": "strategist"
      },
      {
        "label": "In a folder Claude reads from, and it's shaped 4 briefs since",
        "archetype": "architect"
      },
      {
        "label": "In my swipe file, with the lines I was proudest of highlighted",
        "archetype": "craftsman"
      }
    ]
  },
  {
    "id": 8,
    "prompt": "It's Friday and the weekly marketing report is due. How does it get done?",
    "options": [
      {
        "label": "I write the summary by hand, because that's the paragraph people read",
        "archetype": "craftsman"
      },
      {
        "label": "Differently every week. This week I'm testing whether an agent can pull the numbers",
        "archetype": "explorer"
      },
      {
        "label": "Mostly by itself. I built the template and the prompt months ago",
        "archetype": "architect"
      },
      {
        "label": "I pull the numbers, then ask Claude what I'm missing before I write the takeaway",
        "archetype": "strategist"
      }
    ]
  },
  {
    "id": 9,
    "prompt": "You just finished a customer call full of good quotes. What happens to the recording?",
    "options": [
      {
        "label": "I compare it with the last 5 calls to see if a pattern is forming",
        "archetype": "strategist"
      },
      {
        "label": "The transcript goes into my customer folder, tagged and ready for the next brief",
        "archetype": "architect"
      },
      {
        "label": "I pull the 2 best quotes word for word and use them in copy this week",
        "archetype": "craftsman"
      },
      {
        "label": "I run it through a new transcript tool to see if it catches more than the last one",
        "archetype": "explorer"
      }
    ]
  },
  {
    "id": 10,
    "prompt": "A new AI model comes out on a Tuesday morning. What do you do?",
    "options": [
      {
        "label": "Run my 3 standard tasks through it and switch only if it beats what I have",
        "archetype": "architect"
      },
      {
        "label": "Give it a writing test. If the copy isn't better, I'm not interested",
        "archetype": "craftsman"
      },
      {
        "label": "I've already tried it. I saw the release post at 6am",
        "archetype": "explorer"
      },
      {
        "label": "Wait a week and read what it's good at before I change how I work",
        "archetype": "strategist"
      }
    ]
  },
  {
    "id": 11,
    "prompt": "You're off next week and someone else is covering your launch. What do you hand over?",
    "options": [
      {
        "label": "A quick Loom of the tools I'm using, including the 2 I started testing this week",
        "archetype": "explorer"
      },
      {
        "label": "A folder they can point Claude at, with the brief, the context and the prompts I use",
        "archetype": "architect"
      },
      {
        "label": "A 1-page doc on what we're trying to do and the calls they can make without me",
        "archetype": "strategist"
      },
      {
        "label": "Final copy for everything I can finish, plus examples of what good looks like",
        "archetype": "craftsman"
      }
    ]
  },
  {
    "id": 12,
    "prompt": "You've got 1 free afternoon to automate something. What do you pick?",
    "options": [
      {
        "label": "The formatting and admin, so more of my time goes to the writing",
        "archetype": "craftsman"
      },
      {
        "label": "The research behind my biggest decisions, so I'm deciding with better inputs",
        "archetype": "strategist"
      },
      {
        "label": "The thing nobody's worked out how to automate yet",
        "archetype": "explorer"
      },
      {
        "label": "The task I've done the most times this quarter, so the saving adds up",
        "archetype": "architect"
      }
    ]
  }
];
