/**
 * Customer testimonials: the single source every page quotes from.
 *
 * Each quote is a contiguous excerpt from a recorded customer interview
 * (Builder Photo customer stories, Nov 2026), cleaned up for reading only.
 * Do not reword, splice or extend a quote here. To use a different line, add
 * a new entry taken verbatim from the approved post.
 *
 * `approved: false` keeps an entry out of every page without deleting it.
 * `video` is reserved for the short testimonial cuts (YouTube id or a
 * self-hosted file) once they exist.
 */
export type TestimonialTopic =
  | "spec-plus"
  | "modelmatch"
  | "listing"
  | "premium"
  | "video"
  | "digdesk"
  | "markets"
  | "partnership"
  | "cost"
  | "switching";

export interface Testimonial {
  id: string;
  quote: string;
  name: string;
  /** Job title. Omitted where it has not been confirmed. */
  title?: string;
  company: string;
  topics: TestimonialTopic[];
  approved: boolean;
  /** A phrase inside `quote` to set in bold. Must match the quote text exactly. */
  emphasis?: string;
  video?: { youtubeId?: string; src?: string; poster?: string };
}

const PEOPLE = {
  alexandra: { name: "Alexandra Cormack", title: "Marketing Manager", company: "Coventry Homes" },
  jordan: { name: "Jordan Brown", title: "Director of Sales and Marketing", company: "Graham Hart Home Builder" },
  kim: { name: "Kim Swanner", title: "VP of Operational Creative", company: "Perry Homes" },
  angela: { name: "Angela Kesling", title: "Marketing Manager", company: "Bloomfield Homes" },
  bradley: { name: "Bradley Davis", title: "Marketing Director", company: "Woodbridge Pacific Group" },
  carrie: { name: "Carrie Davis", title: "Director", company: "Ladera Living" },
  linnea: { name: "Linnea Chapman", title: "Corporate VP of Marketing", company: "Trumark Homes" },
  sarah: { name: "Sarah Shay", title: "Marketing Director", company: "Dream Finders Homes" },
  jaime: { name: "Jaime Godwin", title: "Director of Marketing Communications", company: "Kolter Homes" },
} as const;

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "kim-skeptic",
    ...PEOPLE.kim,
    quote:
      "Can this really be done? Is it really as easy as they say it's going to be? And can it really look as good as they portray that it can be? And it's all the above. It really has been a great experience.",
    topics: ["switching", "partnership"],
    approved: true,
    emphasis: "And it's all the above.",
  },
  {
    id: "kim-modelmatch",
    ...PEOPLE.kim,
    quote:
      "They've actually taken the furniture and decor from our model homes and built a library they use when virtually staging our inventory homes. So instead of using generic furniture or guessing what our style should look like, they're using furnishings that reflect what our buyers actually see when they walk into one of our models.",
    topics: ["modelmatch"],
    approved: true,
  },
  {
    id: "kim-one-partner",
    ...PEOPLE.kim,
    quote:
      "One of the biggest differences is having so many services handled by one partner, rather than our team having to manage multiple steps in the process. DIG takes ownership of those deliverables.",
    topics: ["partnership", "switching"],
    approved: true,
  },
  {
    id: "kim-markets",
    ...PEOPLE.kim,
    quote: "That's why I'm so happy that we have introduced DIG to other markets in other states.",
    topics: ["markets"],
    approved: true,
  },
  {
    id: "jordan-easy",
    ...PEOPLE.jordan,
    quote:
      "The level of customer service, there's no comparison. It's just the easy button when it comes to communication.",
    topics: ["spec-plus", "partnership"],
    approved: true,
  },
  {
    id: "jordan-cost",
    ...PEOPLE.jordan,
    quote:
      "Yes, it's an expenditure on the front end, but you definitely see the results on the back end when it comes to sales and also feedback from your prospects in the field.",
    topics: ["cost", "spec-plus"],
    approved: true,
  },
  {
    id: "bradley-resale",
    ...PEOPLE.bradley,
    quote:
      "You have to think you're competing against a resale agent who maybe has one or two listings, and that's it. And they are going to put all of their resources and all of their focus into making sure that their one or two homes are going to be amazing and have as much content as possible. That's what we're competing against.",
    topics: ["listing"],
    approved: true,
  },
  {
    id: "bradley-portal",
    ...PEOPLE.bradley,
    quote:
      "The process of ordering the photography could not be easier. The online portal is amazing. It allows us to really pick and choose what we need for each home or each neighborhood, as well as add or subtract services.",
    topics: ["digdesk"],
    approved: true,
  },
  {
    id: "angela-hooked",
    ...PEOPLE.angela,
    quote:
      "I'd say try it once and you'll be hooked. You'll want to spend the extra money. It's worth the extra money. You're really getting what you pay for.",
    topics: ["premium", "cost"],
    approved: true,
  },
  {
    id: "alexandra-partner",
    ...PEOPLE.alexandra,
    quote:
      "They feel more like a partner than just a photography vendor. They understand our business, our expectations, and how important these assets are to our marketing team.",
    topics: ["premium", "partnership"],
    approved: true,
  },
  {
    id: "alexandra-micromanage",
    ...PEOPLE.alexandra,
    quote:
      "As marketers, we're juggling a million projects at once, and it's really important to work with a photographer that understands that. And we're not having to micromanage the photography process.",
    topics: ["partnership"],
    approved: true,
  },
  {
    id: "carrie-videos",
    ...PEOPLE.carrie,
    quote:
      "The sales team and the sales managers really love the videography and the FrameFlow videos and all the things that we get. If we have a house that doesn't have it yet, they're like, when are we going to get the video? When do the videos come?",
    topics: ["video"],
    approved: true,
  },
  {
    id: "carrie-staging",
    ...PEOPLE.carrie,
    quote:
      "I love the virtual staging. I think it's actually the best virtual staging that we've done, and we've used everything from AI to other companies who will remain nameless.",
    topics: ["modelmatch"],
    approved: true,
  },
  {
    id: "carrie-portal",
    ...PEOPLE.carrie,
    quote:
      "There's the portal. I just let them know what we need, and they get into the portal, order what we want, and get it coordinated and on our schedule.",
    topics: ["digdesk"],
    approved: true,
  },
  {
    id: "linnea-reach",
    ...PEOPLE.linnea,
    quote:
      "I think the reach you guys have is incredible. I'm always amazed with how quick you guys are able to get to markets that we need photography done in. And your turnaround is very, very quick.",
    topics: ["markets"],
    approved: true,
  },
  {
    id: "linnea-onsite",
    ...PEOPLE.linnea,
    quote:
      "The fact that my team doesn't need to be out on site, and the streamlining of communication, it just allows us to move so much faster.",
    topics: ["partnership", "markets"],
    approved: true,
  },
  {
    id: "jaime-pilot",
    ...PEOPLE.jaime,
    quote:
      "We started DIG in one of our markets, and then some of the sales team in other markets started seeing, wait, what are you doing in South Florida? We want that in our market too.",
    topics: ["markets", "partnership"],
    approved: true,
  },
  {
    id: "jaime-speed",
    ...PEOPLE.jaime,
    quote:
      "When a home is finished with construction, we need to get the photography as soon as we can so that we can list the home, because every day counts. And you also want to list the home with as many assets as possible within the first day of listing it.",
    topics: ["spec-plus", "listing"],
    approved: true,
  },
  {
    id: "jaime-selects",
    ...PEOPLE.jaime,
    quote:
      "The assets that were delivered were vetted and were ready to go. Because sometimes you work with a photographer and they just give you a Dropbox link to thousands of photos that take forever to download, and then you have to edit them yourself, and then you have to cherry-pick the selects. We basically were handed selects that were exactly what we needed as soon as we received them.",
    topics: ["listing"],
    approved: true,
  },
  {
    id: "jaime-refresh",
    ...PEOPLE.jaime,
    quote:
      "If we have a listing that's maybe been sitting a little longer than we like, we can go into DIG's platform and request new virtual staging or maybe a different video, and we're able to refresh the listing with new assets for it.",
    topics: ["digdesk", "modelmatch", "video"],
    approved: true,
  },
  {
    id: "jaime-modelmatch",
    ...PEOPLE.jaime,
    quote:
      "And what's really cool about the virtual staging is that they can look at the type of merchandising that you have in your own models and then use similar features and similar furniture so that there's a consistency to the way the home looks.",
    topics: ["modelmatch"],
    approved: true,
  },
  {
    id: "sarah-handoff",
    ...PEOPLE.sarah,
    quote:
      "Now that we work with DIG, we've really been able to take a step back. They handle all of the coordination with our teams, and we can focus on what marketing does best, which is ensuring our homes are presented in the best light.",
    topics: ["premium", "partnership"],
    approved: true,
  },
  {
    id: "sarah-skeptic",
    ...PEOPLE.sarah,
    quote:
      "We were a little bit skeptical, I will say, at the beginning. We saw their work. It's amazing. But we had a process down. We were involved to the nth degree in every step of it. And it was such a breath of fresh air to have a partner who came in and worked alongside of us step by step to ensure every need that we had was met, so that we can focus on other parts of the marketing business.",
    topics: ["switching", "premium"],
    approved: true,
  },
  {
    id: "sarah-know",
    ...PEOPLE.sarah,
    quote: "Sometimes it feels like they know what we need even more than we do.",
    topics: ["premium", "partnership"],
    approved: true,
  },
  {
    id: "sarah-reshoot",
    ...PEOPLE.sarah,
    quote:
      "And I know some people will say, hey, don't we build this model? Don't we already have pictures of it? But if all of your pictures look the same, it doesn't intrigue a buyer.",
    topics: ["premium", "cost"],
    approved: true,
  },
  // Short cuts used on the testimonial landing pages (src/data/landingPages.ts).
  // Each is a contiguous excerpt of a cleared quote in
  // "01 Strategy/Testimonial Quotes.md" (Chad, Dec 2026).
  {
    id: "jaime-absorption",
    ...PEOPLE.jaime,
    quote:
      "Since that time, we've seen a lift in the absorption rate, with how fast we're selling, how much faster we're selling.",
    topics: ["spec-plus", "listing"],
    approved: true,
  },
  {
    id: "kim-three-vendors",
    ...PEOPLE.kim,
    quote: "In the past, we have had three different vendors. We've had to manage that process.",
    topics: ["partnership", "switching"],
    approved: true,
  },
  {
    id: "linnea-quick",
    ...PEOPLE.linnea,
    quote:
      "I'm always amazed with how quick you guys are able to get to markets that we need photography done in. And your turnaround is very, very quick.",
    topics: ["markets"],
    approved: true,
  },
  {
    id: "linnea-portal",
    ...PEOPLE.linnea,
    quote:
      "The portal, just in terms of scheduling, makes it very easy. There's no back and forth, which allows us to move a lot faster.",
    topics: ["digdesk"],
    approved: true,
  },
  {
    id: "carrie-when-videos",
    ...PEOPLE.carrie,
    quote:
      "If we have a house that doesn't have it yet, they're like, when are we going to get the video? When do the videos come?",
    topics: ["video"],
    approved: true,
  },
  {
    id: "jordan-delivered",
    ...PEOPLE.jordan,
    quote:
      "The digital assets get delivered when they say they're going to get delivered. We can use them really easily.",
    topics: ["spec-plus", "partnership"],
    approved: true,
  },
  {
    id: "sarah-standards",
    ...PEOPLE.sarah,
    quote:
      "Working with DIG has allowed us to create a set of standards that they work to meet and constantly improve.",
    topics: ["premium", "partnership"],
    approved: true,
  },
  {
    id: "angela-salespeople",
    ...PEOPLE.angela,
    quote: "Our salespeople have definitely noticed the improvement whenever we get a model done.",
    topics: ["premium"],
    approved: true,
  },
  {
    id: "angela-one-touch",
    ...PEOPLE.angela,
    quote: "First of all, you make it so easy. It's basically one touch, and the process is fantastic.",
    topics: ["digdesk", "partnership"],
    approved: true,
  },
  {
    id: "bradley-portal-short",
    ...PEOPLE.bradley,
    quote: "The process of ordering the photography could not be easier. The online portal is amazing.",
    topics: ["digdesk"],
    approved: true,
  },
];

/** Approved testimonials by id, in the order asked for. Unknown or unapproved ids are dropped. */
export function getTestimonials(ids: string[]): Testimonial[] {
  return ids
    .map((id) => TESTIMONIALS.find((t) => t.id === id))
    .filter((t): t is Testimonial => !!t && t.approved);
}

/** "Name, Title, Company" for components that take a single attribution line. */
export function attributionLine(t: Testimonial): string {
  return [t.name, t.title, t.company].filter(Boolean).join(", ");
}
