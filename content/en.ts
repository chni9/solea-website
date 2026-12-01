import type {SourceCatalog} from "./types";

export const en: SourceCatalog = {
  meta: {
    siteName: "Soléa Longevity",
    homeTitle: "A 12-day stay in Tunisia",
    homeDescription:
      "A geriatric assessment on arrival, five areas of care each day, and measured results on departure. From age 65.",
    programmeTitle: "The 12-day programme",
    programmeDescription:
      "Mornings for the body, afternoons for cognitive awakening and Tunisian culture.",
  },
  hero: {
    facts: ["Tunisia", "12 days", "From age 65"],
    title: "Twelve days in Tunisia for a cognitive and physical awakening",
    lede: "A geriatric assessment on arrival, five areas of care each day, and measured results on departure.",
    primary: "Receive the programme",
    secondary: "The programme",
    photoCaption: "Les Orangers, Hammamet",
  },
  stats: [
    {value: "12 days", label: "A stay in Tunisia"},
    {value: "From age 65", label: "A stay designed for seniors"},
    {value: "5 areas", label: "Body, memory, culture"},
    {value: "2 assessments", label: "Day 2 and day 11"},
  ],
  method: {
    title: "A medical frame, followed to the letter",
    lede: "Soléa follows the WHO ICOPE strategy: monitor the intrinsic capacities of people over 65, and maintain them through daily activity.",
    arrivalLabel: "Day 2",
    arrival: "A full geriatric assessment on international scales.",
    departureLabel: "Day 11",
    departure: "A measured discharge summary, given in writing to the attending physician.",
    capacitiesTitle: "The five capacities we follow",
    capacitiesLede:
      "Each step is a capacity measured on day 2, worked on during the stay, and measured again on day 11.",
    capacities: [
      {title: "Cognition", detail: "Memory, attention, speed"},
      {title: "Mobility", detail: "Strength, balance, walking"},
      {title: "Nutrition", detail: "Intake, muscle mass"},
      {title: "Mood", detail: "Sleep, social connection"},
      {title: "Vision and hearing", detail: "Everyday sensory landmarks"},
    ],
  },
  polesSection: {
    title: "Five areas, two a day",
    lede: "The body in the morning, memory and Tunisian culture in the afternoon. Each area is led by a dedicated practitioner.",
    more: "Read more",
  },
  stay: {
    title: "Twelve days, a steady rhythm",
    lede: "Two medical moments frame the stay. Between them, the days alternate water, walking, memory, and time in the country.",
    detail: "The 12 days in detail",
    phases: [
      {
        label: "Day 1",
        title: "Arrival",
        body: "Transfer, settling in, and a Tunisian welcome dinner.",
      },
      {
        label: "Day 2",
        title: "Opening assessment",
        body: "Geriatric evaluation and personal goals.",
      },
      {
        label: "Days 3-5",
        title: "Finding the rhythm",
        body: "Hydrotherapy in the morning, cognitive awakening in the afternoon.",
      },
      {
        label: "Days 6-10",
        title: "Tunisia and technology",
        body: "A heritage outing, biofeedback, and a life story.",
      },
      {
        label: "Days 11-12",
        title: "Assessment and departure",
        body: "A measured comparison, and the life story handed over in person.",
      },
    ],
  },
  technology: {
    title: "Progress you can see on a screen",
    lede: "Two tools support cognitive awakening. They draw curves, and those curves leave with you.",
    photoCaption: "Heart coherence",
    tools: [
      {
        title: "Heart coherence",
        body: "A finger sensor shows your score in real time. Breathing becomes visible, and therefore learnable.",
      },
      {
        title: "EEG neurofeedback",
        body: "A light headband and a concentration game: attention is practised session after session.",
      },
    ],
  },
  tunisia: {
    title: "The country is part of the care",
    lede: "Two and a half hours from Paris, a mild climate all year, and a culture of hospitality that makes each day easy to live.",
    points: [
      {
        title: "The climate",
        body: "The softness of the Tunisian coast allows walking and outdoor workshops throughout the year.",
      },
      {
        title: "The Tunisian table",
        body: "Olive oil from Sfax, oily fish, market vegetables: the Mediterranean diet in its local form.",
      },
      {
        title: "The pine woods",
        body: "Pine and eucalyptus forests a few minutes from the sea, for guided forest bathing.",
      },
      {
        title: "Heritage",
        body: "Carthage, Sidi Bou Said, the medina of Tunis: the visit becomes an exercise in memory and orientation.",
      },
    ],
    photos: [
      {mediaId: "medina", caption: "Sidi Bou Said"},
      {mediaId: "table", caption: "Mediterranean table"},
      {mediaId: "pines", caption: "A walk in the pines"},
    ],
  },
  trust: {
    title: "We follow the WHO ICOPE protocols",
    lede: "Soléa applies the World Health Organization framework for the care of people over 65, from the opening assessment to the written recommendations at departure.",
    points: [
      {
        title: "Medical frame",
        body: "A team with decades of experience in the care of older people, in Tunisia and in France.",
      },
      {
        title: "Assessment",
        body: "An assessment based on international standards and measured scores, repeated in the same way on day 2 and day 11.",
      },
      {
        title: "Restoring capacity",
        body: "Stimulating and activating intrinsic capacities restores autonomy: a preventive approach at the heart of the ICOPE method.",
      },
    ],
    photoCaption: "Dr Lamia Chenik",
    portrait:
      "Dr Lamia Chenik, geriatrician, leads both assessments and signs the recommendations sent to the attending physician.",
  },
  team: {
    title: "One medical lead, five specialties",
    lede: "The Tunisian team accompanies eight guests at most per session.",
    members: [
      {name: "Dr Lamia Chenik", role: "Geriatrician, coordination", mediaId: "team-chenik"},
      {name: "Neuropsychologist", role: "Cognitive awakening", mediaId: "team-neuro"},
      {name: "Physiotherapist", role: "Balance and mobility", mediaId: "team-physio"},
      {name: "Nutritionist", role: "The longevity plate", mediaId: "team-nutrition"},
      {name: "Sophrologist", role: "Calm and sleep", mediaId: "team-sophro"},
      {name: "Biographer", role: "Life story", mediaId: "team-biographer"},
    ],
  },
  contact: {
    title: "Receive the programme and a detailed quote",
    lede: "We reply within 48 hours with the calendar of the next sessions in Tunisia.",
    points: [
      "An individual conversation before enrolment",
      "Medical follow-up present throughout the stay",
      "Measurable results given in writing on departure",
    ],
  },
  programme: {
    back: "Home",
    kicker: "12-day programme",
    title: "The full course of the stay in Tunisia",
    lede: "Mornings for the body, afternoons for cognitive awakening and Tunisian culture. Each day keeps real free time.",
    morning: "Morning",
    afternoon: "Afternoon",
    close: "Receive the calendar of upcoming sessions and a detailed quote.",
  },
  polePage: {
    back: "The 5 areas",
    index: "Area {current} of {total}",
    sessions: "The sessions",
    brings: "What you take home",
    staff: "Supervision",
    capacity: "Capacity followed",
    others: "The other areas",
  },
  poles: [
    {
      slug: "reveil-cognitif",
      title: "Cognitive awakening",
      lede: "Memory, attention, and processing speed are practised every afternoon, alone and in a group.",
      sessions: [
        {
          title: "Memory workshops",
          body: "Recalling images, shopping lists, routes through the medina: exercises drawn from daily life.",
        },
        {
          title: "Dual-task walking",
          body: "Walking and counting, walking and naming: coordinating body and thought.",
        },
        {
          title: "Neuro-games",
          body: "Short tablet sessions, with difficulty adjusted from one session to the next.",
        },
        {
          title: "Philosophy café and language immersion",
          body: "An hour of guided conversation, in French and then in Tunisian Arabic.",
        },
      ],
      outcome:
        "A cognitive score on day 2, a score on day 11, and a set of ten exercises to continue at home.",
      staff: "A neuropsychologist, present for all twelve days.",
      capacity: "Cognition: memory, attention, processing speed.",
      photoCaption: "Memory workshop",
      mediaId: "pole-cognitive",
    },
    {
      slug: "equilibre-mobilite",
      title: "Balance and mobility",
      lede: "Strength, footing, and confidence in walking are built every morning, in the water and on the sand.",
      sessions: [
        {
          title: "Aquatic course",
          body: "A heated pool, unstable supports, and joint work without strain on the knees.",
        },
        {
          title: "Tai chi and chair yoga",
          body: "Weight transfer, a steady gaze, and slow breathing.",
        },
        {
          title: "Guided coastal walk",
          body: "Forty minutes along the shore, pace measured by a sensor.",
        },
        {
          title: "Forest bathing in the pines",
          body: "A slow walk among pines, uneven ground, attention on the breath.",
        },
      ],
      outcome:
        "Walking speed and single-leg balance measured, plus a twenty-minute daily maintenance programme.",
      staff: "A physiotherapist and an occupational therapist.",
      capacity: "Mobility: strength, balance, walking speed.",
      photoCaption: "Aquatic course",
      mediaId: "pole-mobility",
    },
    {
      slug: "assiette-longevite",
      title: "The longevity plate",
      lede: "The Tunisian table becomes a tool of care: olive oil, oily fish, market vegetables.",
      sessions: [
        {
          title: "Market with the nutritionist",
          body: "Choosing seasonal produce, reading labels, working with a real budget.",
        },
        {
          title: "Cooking workshop",
          body: "Two recipes per session, prepared and then shared at lunch.",
        },
        {
          title: "Chrono-nutrition",
          body: "Spreading protein across the day, hydration, and an evening snack.",
        },
        {
          title: "Neuro-gastronomy",
          body: "A blind tasting: taste, smell, and sensory memory.",
        },
      ],
      outcome:
        "A nutrition summary, ten Mediterranean recipes, and a shopping list adapted to your region.",
      staff: "A nutritionist and the house chef.",
      capacity: "Nutrition: intake, muscle mass, hydration.",
      photoCaption: "Cooking workshop",
      mediaId: "pole-nutrition",
    },
    {
      slug: "serenite-sommeil",
      title: "Calm and sleep",
      lede: "Breathing, heart coherence, and neurofeedback give concrete landmarks for the return home.",
      sessions: [
        {
          title: "Heart coherence",
          body: "A finger sensor, a live score, three six-minute sessions a day.",
        },
        {
          title: "EEG neurofeedback",
          body: "A light headband and an attention game: concentration becomes measurable.",
        },
        {
          title: "Sophrology",
          body: "Guided relaxation at the end of the afternoon, adapted to night waking.",
        },
        {
          title: "Evening ritual",
          body: "Light, temperature, timing: preparing for sleep step by step.",
        },
      ],
      outcome: "Your heart-coherence curves, a written breathing protocol, and a bedtime routine.",
      staff: "A sophrologist and a biofeedback practitioner.",
      capacity: "Mood: sleep, social connection, morale.",
      photoCaption: "Sea-view room",
      mediaId: "pole-calm",
    },
    {
      slug: "culture-recit-de-vie",
      title: "Culture and life story",
      lede: "Writing, music, and Tunisian heritage draw on long-term memory and the pleasure of passing things on.",
      sessions: [
        {
          title: "Life-story workshop",
          body: "One session a day with a biographer: your memories take the form of a book.",
        },
        {
          title: "Heritage outing",
          body: "Carthage, Sidi Bou Said, or the medina of Tunis, with wayfinding and orientation.",
        },
        {
          title: "Music therapy",
          body: "Active listening and percussion: rhythm, memory, and coordination.",
        },
        {
          title: "Pottery and handwork",
          body: "Clay, paint, jewellery: fine motor skill at work.",
        },
      ],
      outcome: "Your bound life story, handed to you on the day of departure.",
      staff: "A biographer, a music therapist, and a cultural guide.",
      capacity: "Vision, hearing, and social connection.",
      photoCaption: "The ruins of Carthage",
      mediaId: "pole-culture",
    },
  ],
  days: [
    {
      label: "Day 1",
      title: "Welcome in Tunisia",
      morning: "Transfer from Tunis-Carthage airport, settling in, and a visit of the centre.",
      afternoon: "A Tunisian welcome dinner and a presentation of the course by the coordinating physician.",
    },
    {
      label: "Day 2",
      title: "Full geriatric assessment",
      morning: "ICOPE assessment: cognition, mobility, nutrition, mood, vision, and hearing.",
      afternoon: "Baseline measures with biofeedback and EEG, and personal goals for each area.",
    },
    {
      label: "Day 3",
      title: "Getting started",
      morning: "Aquatic course and gentle hydrotherapy.",
      afternoon: "Memory workshop and a first heart-coherence session.",
    },
    {
      label: "Day 4",
      title: "Balance and writing",
      morning: "Chair tai chi, work on footing and gaze.",
      afternoon: "Opening of the life-story workshop with the biographer.",
    },
    {
      label: "Day 5",
      title: "The Tunisian table",
      morning: "A walk in the pines, guided forest bathing.",
      afternoon: "The market, then the longevity-plate workshop.",
    },
    {
      label: "Day 6",
      title: "An outing in Tunisia",
      morning: "A heritage site, an adapted walk, air-conditioned transport.",
      afternoon: "A local lunch, then free time in Sidi Bou Said.",
    },
    {
      label: "Days 7 and 8",
      title: "Technology and attention",
      morning: "Hydrotherapy, gentle strengthening, dual-task walking.",
      afternoon: "EEG neurofeedback, biofeedback, and a calm workshop.",
    },
    {
      label: "Days 9 and 10",
      title: "Culture and passing things on",
      morning: "Chair yoga, aquatic course, coastal walk.",
      afternoon: "Pottery, music therapy, philosophy café, language immersion.",
    },
    {
      label: "Day 11",
      title: "Final measured assessment",
      morning: "The day-2 scales again, comparing the start and the end of the stay.",
      afternoon: "A restitution meeting and written recommendations for the attending physician.",
    },
    {
      label: "Day 12",
      title: "The life story is handed over",
      morning: "Breakfast, then the bound life story and the graphic summary.",
      afternoon: "Transfer to the airport, with the maintenance programme in hand.",
    },
  ],
};
