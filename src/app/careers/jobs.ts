/** The open jobs. Keep the words simple: a kid should understand every line. */
export type JobId = "sales" | "inventor";

export type Job = {
  id: JobId;
  emoji: string;
  title: string;
  short: string;
  doing: string[];
  fit: string[];
  note: string;
  /** The one question only this job asks. */
  question: string;
  questionHint: string;
};

export const JOBS: Job[] = [
  {
    id: "sales",
    emoji: "🤝",
    title: "Seller",
    short: "Help people find Lazur and want to use it. You talk to people, you tell them why it helps, and you get them to try it.",
    doing: [
      "Find people and teams who would love Lazur.",
      "Talk to them, show them how it works, and answer their questions.",
      "Help them start using it, and keep them happy.",
      "Tell us what people like and what they don't.",
    ],
    fit: [
      "You have sold something before. Anything counts: a product, a service, even stuff at school.",
      "You like talking to new people.",
      "You don't give up after a \"no\".",
    ],
    note: "You don't need a degree. Show us you can sell.",
    question: "Tell us about something you sold. What was it, and how did you sell it?",
    questionHint: "Lemonade, a phone plan, a course, your own thing. Big or small, it all counts.",
  },
  {
    id: "inventor",
    emoji: "💡",
    title: "Inventor",
    short: "Dream up new things Lazur can do, then make them real. You try ideas fast, make videos and show the world what Lazur can do.",
    doing: [
      "Think of new and fun ways people can use Lazur.",
      "Build quick tests to see if an idea works.",
      "Make short videos and posts that show off what you made.",
      "Work with us to turn the best ideas into real features.",
    ],
    fit: [
      "You love making things: videos, apps, art, gadgets, anything.",
      "You get an idea and you just start building it.",
      "You can show us things you made.",
    ],
    note: "You don't need a degree. Show us what you made.",
    question: "What is one thing you made that you are proud of? Tell us about it.",
    questionHint: "An app, a video, a drawing, a robot, a side project. Add a link if you can.",
  },
];
