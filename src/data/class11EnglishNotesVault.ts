export interface Class11EnglishCharacter {
  name: string;
  role: string;
  characterSketch: string;
}

export interface Class11EnglishChapterVault {
  id: string;
  chapterNumber: number;
  book: 'Hornbill (Prose)' | 'Hornbill (Poetry)' | 'Hornbill (Writing Skills)' | 'Snapshots';
  genre: 'Story' | 'Poem' | 'Play' | 'Travelogue' | 'Historical Fiction' | 'Article' | 'Writing Skill';
  title: string;
  author: string;
  authorTitle: string;
  tagline: string;
  characters: Class11EnglishCharacter[];
  casualSummary: string;
  keyExamTakeaway: string;
}

export const CLASS11_ENGLISH_VAULT_CHAPTERS: Class11EnglishChapterVault[] = [
  // =========================================================================
  // HORNBILL: PROSE (CHAPTERS 1 TO 6)
  // =========================================================================
  {
    id: 'eng11-ch-1',
    chapterNumber: 1,
    book: 'Hornbill (Prose)',
    genre: 'Story',
    title: 'The Portrait of a Lady',
    author: 'Khushwant Singh',
    authorTitle: 'Author',
    tagline: 'An affectionate, poignant tribute to an elderly grandmother and the changing phases of human relationships.',
    characters: [
      {
        name: 'The Grandmother',
        role: 'Central Matriarch & Spiritual Pillar',
        characterSketch: 'A deeply religious, calm, and serene elderly woman wrapped in spotless white, whose life is anchored in prayer beads, spinning the charkha, and feeding sparrows.',
      },
      {
        name: 'Khushwant Singh (Narrator)',
        role: 'Grandson & Autobiographical Observer',
        characterSketch: 'A loving, observant young boy who grows into a university scholar; he deeply cherishes his grandmother’s quiet devotion despite cultural and educational distances.',
      },
      {
        name: 'The Grandfather (In the Portrait)',
        role: 'Ancestral Patriarch',
        characterSketch: 'Depicted in a portrait above the mantelpiece with a big turban and flowing white beard, looking over a century old as if he could only ever have grandchildren.',
      },
      {
        name: 'The Mother',
        role: 'Daughter-in-law & Practical Carer',
        characterSketch: 'A compassionate woman who attempts to feed the mourning sparrows with bread crumbs after the grandmother passes away.',
      },
      {
        name: 'The Sparrows',
        role: 'Silent Mourners & Companions',
        characterSketch: 'Hundreds of little birds who shared the grandmother’s happiest half-hour daily and gathered in eerie, silent grief around her corpse without touching a single crumb.',
      },
    ],
    casualSummary: 'Think of this story as a super emotional journey between a boy and his sweet, deeply religious grandma. Back in the village, they were best buddies—she woke him up, packed his slate, and walked him to the temple school while feeding stray dogs rotis. But once they shifted to the big city, things changed. He started taking an English bus school, learned science and music (which she secretly hated because they didn\'t teach about God), and eventually got his own room. She accepted her loneliness with quiet grace, spinning yarn and feeding hundreds of sparrows in the courtyard. When he came back after 5 years abroad, she celebrated by thumping an old drum with neighborhood women, fell ill the next day, and peacefully passed away praying. And the most heart-touching part? Thousands of sparrows sat around her body in pin-drop silence and flew away without eating a single bread crumb. It shows how love runs much deeper than just daily words.',
    keyExamTakeaway: 'Depicts the universal truth that emotional bonds remain indestructible even when modern circumstances and distance limit physical interaction.',
  },
  {
    id: 'eng11-ch-2',
    chapterNumber: 2,
    book: 'Hornbill (Prose)',
    genre: 'Story',
    title: '“We’re Not Afraid to Die... if We Can All Be Together”',
    author: 'Gordon Cook and Alan East',
    authorTitle: 'Authors & Seafarers',
    tagline: 'A thrilling real-life sea saga of survival, endurance, and extraordinary bravery in the stormy Indian Ocean.',
    characters: [
      {
        name: 'Gordon Cook (The Captain)',
        role: 'Narrator, Father & Expedition Leader',
        characterSketch: 'A determined 37-year-old businessman and skilled sailor who battles broken ribs, bleeding gums, and sinking decks with tactical grit to save his family.',
      },
      {
        name: 'Mary Cook',
        role: 'Wife & Courageous Co-Sailor',
        characterSketch: 'A steadfast, resilient partner who takes the wheel in freezing gales and maintains family morale amidst catastrophic hull breaches.',
      },
      {
        name: 'Jonathan (Jon, age 6)',
        role: 'Fearless Son',
        characterSketch: 'A brave six-year-old boy whose legendary words—"we aren’t afraid of dying if we can all be together"—reignite his father’s will to battle the ocean.',
      },
      {
        name: 'Suzanne (Sue, age 7)',
        role: 'Heroic Daughter & Artist',
        characterSketch: 'An astonishingly mature seven-year-old girl who endures a severe head bump and blackened eyes without whining to prevent worrying her fighting parents.',
      },
      {
        name: 'Larry Vigil & Herb Seigler',
        role: 'American & Swiss Hired Crewmen',
        characterSketch: 'Two seasoned, optimistic deckhands who pump freezing ocean water continuously for 36 hours like machines without losing their smiles.',
      },
    ],
    casualSummary: 'Imagine packing up your family on a 23-meter wooden yacht called Wavewalker to sail around the world, and getting hit by a monster 15-meter wave in the freezing southern Indian Ocean! The wave literally smashed the boat open, broke the captain\'s ribs, smashed his teeth, and flooded the cabins. For 36 straight hours, the dad and two crewmen Larry and Herb pumped water non-stop while the mom steered. Little 7-year-old Sue had a huge swollen bump on her head and two black eyes but kept quiet so she wouldn\'t distract her dad. And 6-year-old Jon gave his dad the ultimate pep talk: "Daddy, we aren’t afraid to die if we can all be together." Armed with that motivation, the captain used a basic sextant to find a tiny 65-km volcanic speck called Ile Amsterdam in 150,000 km of open ocean. They made it, and all 28 French scientists on the island welcomed them as heroes.',
    keyExamTakeaway: 'Shows that calm presence of mind, collective optimism, and fearless trust can defeat the most terrifying natural disasters.',
  },
  {
    id: 'eng11-ch-3',
    chapterNumber: 3,
    book: 'Hornbill (Prose)',
    genre: 'Story',
    title: 'Discovering Tut: the Saga Continues',
    author: 'A. R. Williams',
    authorTitle: 'National Geographic Journalist',
    tagline: 'Modern medical forensics, CT scan technology, and archaeological mysteries surrounding Egypt’s boy pharaoh.',
    characters: [
      {
        name: 'King Tutankhamun (Tut)',
        role: 'The Boy King & Last Pharaoh of Dynasty',
        characterSketch: 'An 18th-dynasty boy ruler who took the throne as a child, restored the worship of god Amun, and died abruptly in his late teens over 3,300 years ago.',
      },
      {
        name: 'Howard Carter',
        role: 'British Archaeologist (1922 Discovery)',
        characterSketch: 'A determined explorer who unearthed Tut\'s dazzling golden tomb after years of failure, but controversially used chisels to pry the cemented mummy loose.',
      },
      {
        name: 'Zahi Hawass',
        role: 'Secretary General of Egypt’s Antiquities',
        characterSketch: 'A passionate, anxious custodian of Egyptian heritage who spearheaded the 2005 CT scan project to solve lingering murder mysteries.',
      },
      {
        name: 'Akhenaten (Amenhotep IV)',
        role: 'The Radical / "Wacky" Predecessor',
        characterSketch: 'A religious zealot who banned god Amun, forced worship of sun-disk Aten, moved the capital to Amarna, and brought the empire to the brink of ruin.',
      },
      {
        name: 'Ray Johnson',
        role: 'Director, University of Chicago Center in Luxor',
        characterSketch: 'A scholarly historian who commented on the turbulent, eccentric collapse of Egypt’s 18th dynasty under Akhenaten’s fanatic rule.',
      },
    ],
    casualSummary: 'This chapter reads like a real-life crime and history documentary. King Tut was just an adolescent when he died mysteriously over 3,300 years ago, ending ancient Egypt’s wealthiest royal bloodline. When British explorer Howard Carter cracked open his tomb in 1922, he found pure gold coffins and breathtaking treasures, but the ritual oils had turned rock-hard, gluing Tut to the gold base. Carter literally had to chisel the joints apart to prevent grave robbers from stealing the gold. Fast forward to 2005: scientists rolled a portable million-dollar CT scanner into the Valley of the Kings. Despite sand jamming the cooler fan (leading guards to joke about the Pharaoh’s curse!), they captured 1,700 digital cross-section X-ray slices. The scans showed Tut\'s neck vertebrae, skull, and confirmed his front ribs and breastbone were missing, debunking wild murder theories and letting the young pharaoh rest in peace under the stars of Orion.',
    keyExamTakeaway: 'Highlights how advanced non-invasive diagnostic imaging (CT scan) transforms modern archaeology from treasure-hunting into respectful scientific investigation.',
  },
  {
    id: 'eng11-ch-4',
    chapterNumber: 4,
    book: 'Hornbill (Prose)',
    genre: 'Article',
    title: 'The Ailing Planet: the Green Movement’s Role',
    author: 'Nani Palkhivala',
    authorTitle: 'Eminent Jurist & Environmentalist',
    tagline: 'A compelling legal and ecological plea regarding the Earth’s declining health and our generational trusteeship.',
    characters: [
      {
        name: 'Nani Palkhivala (The Author)',
        role: 'Constitutional Jurist & Ecological Advocate',
        characterSketch: 'An eloquent intellectual who presents Earth as a patient in declining health, urging humanity to adopt an ecological, holistic worldview.',
      },
      {
        name: 'Lester R. Brown',
        role: 'Author of "The Global Economic Prospect"',
        characterSketch: 'A pioneering environmental economist who identified the four core biological pillars: fisheries, forests, grasslands, and croplands.',
      },
      {
        name: 'Mr. L.K. Jha',
        role: 'Distinguished Indian Diplomat',
        characterSketch: 'A key member of the Brandt Commission who warned the world against leaving behind a scorched planet of advancing deserts for future generations.',
      },
      {
        name: 'Edgar S. Woolard',
        role: 'Chairman of DuPont',
        characterSketch: 'An enlightened corporate CEO who appointed himself "Chief Environmental Officer" to prove that industry must lead environmental conservation.',
      },
      {
        name: 'Margaret Thatcher',
        role: 'British Prime Minister',
        characterSketch: 'Quoted for her memorable statement that no human generation owns a freehold on Earth—we only have a life tenancy with a full repairing lease.',
      },
    ],
    casualSummary: 'Back in 1994, top lawyer Nani Palkhivala wrote this hard-hitting article about how Mother Earth is essentially a sick patient on life support. He explains that the Green Movement (born in New Zealand in 1972) shifted humanity\'s mindset: we are not the masters of Earth; we are partners with it! He points out that the 4 biological systems that feed us and power all industry—fisheries, forests, grasslands, and croplands—are being completely destroyed. People are overfishing, cutting down forests for cooking wood (where the firewood costs more than the food inside the pot!), and letting deserts swallow fertile land. He warns that out-of-control population growth (1 million added every 4 days) is keeping poverty alive. His famous takeaway? We haven\'t inherited this planet from our parents—we\'ve borrowed it from our children, so we’d better take care of it before it\'s too late.',
    keyExamTakeaway: 'Sustainable development and population control are non-negotiable moral duties for the survival of planet Earth.',
  },
  {
    id: 'eng11-ch-5',
    chapterNumber: 5,
    book: 'Hornbill (Prose)',
    genre: 'Historical Fiction',
    title: 'The Adventure',
    author: 'Jayant Narlikar',
    authorTitle: 'Astrophysicist & Sci-Fi Author',
    tagline: 'A mind-bending intersection of Maratha history, Catastrophe Theory, and Quantum Many-Worlds.',
    characters: [
      {
        name: 'Professor Gangadharpant Gaitonde',
        role: 'Eminent Pune Historian',
        characterSketch: 'A dignified scholar whose mind takes a quantum leap into an alternate India after a car crash, where the Marathas won the Battle of Panipat.',
      },
      {
        name: 'Professor Rajendra Deshpande',
        role: 'Theoretical Physicist & Mathematical Analyst',
        characterSketch: 'A brilliant scientist friend who uses Catastrophe Theory and Quantum Non-Determinism to logically deconstruct Gaitonde’s surreal parallel timeline.',
      },
      {
        name: 'Khan Sahib',
        role: 'Pathan Merchant on Jijamata Express',
        characterSketch: 'A lively Muslim cloth trader traveling to Peshawar via British-controlled Bombay, who gives Gaitonde his first taste of the alternate reality.',
      },
      {
        name: 'Vinay Gaitonde',
        role: 'Gaitonde’s Non-Existent Son in Parallel Reality',
        characterSketch: 'The son whom Professor Gaitonde seeks in Forbes Building, only to discover he was never born in this alternate timeline.',
      },
      {
        name: 'Sadashivrao Bhau & Vishwasrao',
        role: 'Historical Maratha Leaders',
        characterSketch: 'Maratha commanders who, in the parallel timeline, saw a bullet narrowly miss Vishwasrao’s ear, inspiring their troops to rout Abdali and keep India free.',
      },
    ],
    casualSummary: 'This is an awesome science-fiction story blending Indian history with quantum physics! Professor Gaitonde is a historian heading to Bombay to deliver his 1,000th speech on the 1761 Battle of Panipat. On the road, his car hits a truck and he blacks out. When he wakes up, he is on a train called Jijamata Express, but India looks totally different: British officers check permits at a border station called Sarhad, and the East India Company is still running Bombay! He rushes to the library at Town Hall and finds his own history book with a shocking alternate chapter: during the Battle of Panipat, the bullet barely missed young Maratha prince Vishwasrao by a sesame-seed margin! The Marathas won, routed Ahmad Shah Abdali, kept the Mughals as puppet kings, and India became a self-respecting democratic powerhouse that was never colonized! When he attends a speech at Azad Maidan and insists on sitting in the empty presidential chair, the crowd angrily pelts him with tomatoes and throws him out. He wakes up in a hospital back in our world with a torn page from the alternate history book in his pocket! His physicist friend Rajendra explains that his collision caused a quantum transition between two parallel realities.',
    keyExamTakeaway: 'Illustrates how small microscopic bifurcation points can trigger vastly different macroscopic historical realities based on quantum mechanics.',
  },
  {
    id: 'eng11-ch-6',
    chapterNumber: 6,
    book: 'Hornbill (Prose)',
    genre: 'Travelogue',
    title: 'Silk Road',
    author: 'Nick Middleton',
    authorTitle: 'Geographer & Travel Writer',
    tagline: 'A panoramic Himalayan travelogue charting an arduous pilgrimage trek to Mount Kailash.',
    characters: [
      {
        name: 'Nick Middleton (The Author)',
        role: 'Narrator & British Geographer',
        characterSketch: 'An enthusiastic academic undertaking the sacred Kailash Kora along ancient trade routes, battling altitude sickness, freezing dust, and loneliness.',
      },
      {
        name: 'Tsetan',
        role: 'Tibetan Driver, Guide & Fixer',
        characterSketch: 'A resourceful, cheerful Tibetan companion whose skillful 4WD maneuvers conquer snowdrifts, steep hairpin turns, and flat tyres with ease.',
      },
      {
        name: 'Daniel',
        role: 'Companion & Interpreter',
        characterSketch: 'A helpful friend who accompanies Nick from Ravu through the mountain passes before catching a passenger truck back to Lhasa from Hor.',
      },
      {
        name: 'Lhamo',
        role: 'Tibetan Nomad Girl at Ravu',
        characterSketch: 'A kind-hearted tent-dweller who gifts Nick a long-sleeved drokba sheepskin coat to protect him from biting mountain winds.',
      },
      {
        name: 'The Tibetan Doctor at Darchen',
        role: 'Traditional Healer',
        characterSketch: 'A humble practitioner wearing a thick woolly pullover who diagnoses Nick’s altitude chest congestion and cures him with 15 screws of herbal medicine.',
      },
      {
        name: 'Norbu',
        role: 'Tibetan Academic from Beijing',
        characterSketch: 'An out-of-shape, jolly professor at the Chinese Academy of Social Sciences who has written papers on Kailash Kora for years and becomes Nick\'s ideal trek partner.',
      },
    ],
    casualSummary: 'Nick Middleton travels along the legendary high-altitude Silk Road in Tibet to complete the holy "kora" (pilgrimage walk) around Mount Kailash. He starts from Ravu wearing a drokba sheepskin coat gifted by Lhamo. His driver Tsetan dodges ferocious black Tibetan mastiffs guarding nomad tents and drives fearlessly through icy, snow-blocked passes at 5,500 meters altitude! After a dusty stop at Hor (which is a depressing garbage dump beside the sacred Lake Manasarovar), they arrive in Darchen. Here, Nick catches a terrible chest cold—his nostrils get totally blocked, he feels like his chest is crushed, and he is terrified that if he falls asleep, he\'ll never wake up. Next morning, Tsetan takes him to a monastery-like medical college where a Tibetan doctor prescribes a 5-day course of brown herbal powders and pellets that look like sheep dung but taste like cinnamon. It works like magic! Feeling better, Nick is worried because Darchen has zero pilgrims and he doesn\'t want to trek alone. In a dingy plastic-sheet cafe, he meets Norbu—a chubby Tibetan academic from Beijing who has written papers about the kora for years but never actually done it. They laugh, hit it off, agree to hire yaks for their luggage, and team up as the ultimate dynamic duo!',
    keyExamTakeaway: 'Captures the raw beauty of Tibetan topography alongside the human warmth, physical challenges, and unexpected humor of Himalayan journeys.',
  },

  // =========================================================================
  // HORNBILL: POETRY (CHAPTERS 7 TO 11)
  // =========================================================================
  {
    id: 'eng11-ch-7',
    chapterNumber: 7,
    book: 'Hornbill (Poetry)',
    genre: 'Poem',
    title: 'A Photograph',
    author: 'Shirley Toulson',
    authorTitle: 'Poet',
    tagline: 'A poignant, elegiac reflection on maternal loss, transience of human life, and the silent grief of memory.',
    characters: [
      {
        name: 'The Poet (Shirley Toulson)',
        role: 'Grieving Daughter & Speaker',
        characterSketch: 'A daughter contemplating her deceased mother’s childhood photograph, enveloped by a profound, wordless silence of grief.',
      },
      {
        name: 'The Mother',
        role: 'The Central Presence in the Photograph',
        characterSketch: 'Captured as a joyful 12-year-old girl on a windy beach; later as a grown woman who laughed nostalgically at her funny childhood beach outfit.',
      },
      {
        name: 'Betty & Dolly',
        role: 'Younger Girl Cousins',
        characterSketch: 'The two little girls holding either of the mother’s hands while paddling in the shallow ocean surf.',
      },
      {
        name: 'The Uncle',
        role: 'The Photographer Behind the Lens',
        characterSketch: 'The patient family member who stood with the camera capturing the three smiling girls on the windy beach.',
      },
    ],
    casualSummary: 'The poet looks at an old cardboard snapshot of her mother when she was just a 12-year-old girl, standing on a windy beach holding hands with her two younger cousins Betty and Dolly. All three are smiling through their wet hair at their uncle who took the photo. Decades later, the mother would look at that very picture and laugh at how funny their beach clothes were. The sea holiday was the mother\'s nostalgic past, and the mother\'s sweet laughter was the poet\'s past. Now, the mother has been dead for nearly 12 years—just as long as the little girl in the snapshot had lived! The sea hasn\'t changed a bit over all these years, but human lives have slipped away. The poet is left with no words at all: the silence of the loss silences everything.',
    keyExamTakeaway: 'Contrasts the eternal permanence of nature (the unchanging sea) with the fragile, transient mortality of human life.',
  },
  {
    id: 'eng11-ch-8',
    chapterNumber: 8,
    book: 'Hornbill (Poetry)',
    genre: 'Poem',
    title: 'The Laburnum Top',
    author: 'Ted Hughes',
    authorTitle: 'Poet',
    tagline: 'A vibrant poetic metaphor of life, maternal love, and the dynamic energy that awakens a quiet world.',
    characters: [
      {
        name: 'The Laburnum Tree',
        role: 'The Silent Stage & Canopy',
        characterSketch: 'A yellow-flowered tree standing completely still, quiet, and lifeless in the golden September sunlight with yellowing leaves.',
      },
      {
        name: 'The Goldfinch Mother',
        role: 'The Catalyst of Life & "Engine" Stoker',
        characterSketch: 'A sleek, alert, and abrupt yellow mother bird with a barred face identity mask who arrives like a spark to feed her brood.',
      },
      {
        name: 'The Young Chicks',
        role: 'The Hidden Engine Family',
        characterSketch: 'The hungry nestlings hidden in the foliage whose frantic chirruping and wing-tremors make the entire tree shake with joy.',
      },
    ],
    casualSummary: 'The poem opens with a laburnum tree sitting completely silent, still, and almost dead in the yellow September sun, with its leaves turning yellow and seeds fallen. Suddenly, out of nowhere, a sleek yellow goldfinch bird lands on a branch tip with a sharp chirp! Alert like a lizard, she slips into the dense branches where her nest is hidden. Instantly, the whole tree comes alive like an engine starting up—chattering, wing-flutters, and trills shaking the branches as she feeds her hungry babies. She fuels up her family engine, flirts out to a branch tip showing her barred face mask, whispers an eerie whistle, and shoots off into the infinite sky. And the moment she vanishes, the laburnum tree sinks right back into silence.',
    keyExamTakeaway: 'Celebrates how maternal devotion transforms cold stillness into an explosion of radiant vitality and joy.',
  },
  {
    id: 'eng11-ch-9',
    chapterNumber: 9,
    book: 'Hornbill (Poetry)',
    genre: 'Poem',
    title: 'The Voice of the Rain',
    author: 'Walt Whitman',
    authorTitle: 'Poet',
    tagline: 'A philosophical dialogue between a poet and the rain, celebrating cyclic renewal and the eternal nature of art.',
    characters: [
      {
        name: 'The Poet (Walt Whitman)',
        role: 'Curious Inquirer',
        characterSketch: 'A gentle, romantic observer of nature who poses a spontaneous question to the soft-falling shower and translates its response.',
      },
      {
        name: 'The Rain',
        role: 'The "Poem of Earth"',
        characterSketch: 'The divine, cyclic voice of nature that rises unseen from water and land, forms clouds, and returns to wash droughts and wake sleeping seeds.',
      },
    ],
    casualSummary: 'The poet is out walking and casually asks the soft drizzle, "Who are you?" Strange enough, the rain actually answers! It announces: "I am the Poem of Earth." It describes how it rises invisibly from land and deep oceans into the sky, changes into clouds, and then pours back down to wash away droughts, dirt, and dust layers across the globe. It awakens hidden, unborn seeds beneath the soil and gives new life to the very earth that gave birth to it. Whitman beautifully compares the rain to a song: an artist sings a melody from the heart, it wanders out into the world, and whether anyone listens or appreciates it, it eventually circles back to the singer with pure love and fulfillment.',
    keyExamTakeaway: 'Parallels the scientific water cycle with the emotional cycle of artistic creation, showing both bring eternal nourishment to Earth.',
  },
  {
    id: 'eng11-ch-10',
    chapterNumber: 10,
    book: 'Hornbill (Poetry)',
    genre: 'Poem',
    title: 'Childhood',
    author: 'Markus Natten',
    authorTitle: 'Poet',
    tagline: 'A reflective introspection on growing up, rationalism, adult hypocrisy, and the loss of innocent wonder.',
    characters: [
      {
        name: 'The Poet (Markus Natten)',
        role: 'Reflective Speaker',
        characterSketch: 'A questioning individual who traces his transition from naive childhood into rational, independent adulthood.',
      },
      {
        name: 'The Adults',
        role: 'The Hypocritical Role Models',
        characterSketch: 'Grown-ups whose outward lectures about love and kindness starkly contradict their selfish, unloving actions.',
      },
      {
        name: 'The Infant',
        role: 'The Sanctuary of Pure Innocence',
        characterSketch: 'The baby whose radiant, untainted face shelters the lost, forgotten magic of genuine childhood.',
      },
    ],
    casualSummary: 'The poet keeps asking himself a deep question: "When did my childhood go?" Was it when he turned 12 and realized that Heaven and Hell don\'t exist on any geography map? Was it when he realized adults are total hypocrites who preach love all the time but treat each other poorly? Or was it when he discovered that his mind is completely his own, and he can think his own independent thoughts instead of blindly copying others? In the final stanza, he stops asking WHEN and asks WHERE it went. His lovely realization: childhood slipped away to some forgotten place that is hidden in the innocent, glowing face of a baby.',
    keyExamTakeaway: 'Growing up brings rational thinking and individuality, but at the painful cost of losing childlike innocence and pure trust.',
  },
  {
    id: 'eng11-ch-11',
    chapterNumber: 11,
    book: 'Hornbill (Poetry)',
    genre: 'Poem',
    title: 'Father to Son',
    author: 'Elizabeth Jennings',
    authorTitle: 'Poet',
    tagline: 'A moving monologue on the universal generation gap, emotional estrangement, and the longing for reconciliation.',
    characters: [
      {
        name: 'The Father',
        role: 'The Pained Speaker & Longing Parent',
        characterSketch: 'An elderly, heartbroken father who shares the same roof with his grown son but feels as though they are strangers separated by an invisible wall.',
      },
      {
        name: 'The Son',
        role: 'The Distant, Independent Youth',
        characterSketch: 'A grown boy who has built his own private world, struggling with confusing anger and grief while remaining emotionally closed to his father.',
      },
    ],
    casualSummary: 'This poem hits hard on the classic generation gap. A father and his grown son live in the exact same house, yet the dad feels like he knows zero about his own boy. They speak like complete strangers. The dad wonders where he went wrong: did he plant his seed of love in a field that isn\'t his? He would love it if his son came back like the biblical prodigal son, admitting mistakes so he could forgive him and rebuild their bond. Instead, they both stand with outstretched empty hands—both hurting, both frustrated, both angry because of unspoken grief, and both waiting for the other person to make the first move.',
    keyExamTakeaway: 'Highlights the tragic emotional silence between parents and growing children, emphasizing that love requires active communication and empathy.',
  },

  // =========================================================================
  // HORNBILL: WRITING SKILLS (CHAPTERS 12 TO 17)
  // =========================================================================
  {
    id: 'eng11-ch-12',
    chapterNumber: 12,
    book: 'Hornbill (Writing Skills)',
    genre: 'Writing Skill',
    title: 'Note Making',
    author: 'NCERT English Faculty',
    authorTitle: 'Educator',
    tagline: 'Mastering the essential academic skill of condensing information into structured, logical, and abbreviated notes.',
    characters: [
      {
        name: 'The Note-Maker (Student / Scholar)',
        role: 'Information Architect',
        characterSketch: 'An active reader who extracts key ideas, discards grammatical fillers, and uses symbols and abbreviations to create crisp study outlines.',
      },
      {
        name: 'The Evaluator / Reader',
        role: 'Academic Assessor',
        characterSketch: 'Looks for logical indentation, clarity, standardized abbreviations with a key, and meaningful phrases rather than full sentences.',
      },
    ],
    casualSummary: 'Note-making is basically your ultimate cheat-code for revision! Instead of re-reading a 20-page chapter before exams, you scan the text, underline the juicy points, and organize them into main headings and subheadings (using neat decimal numbering like 1.1, 1.2). The golden rule? Never write full sentences! Use phrases, symbols (&, %, w/o), and abbreviations (dept, govt, sci), and include a neat little Key to Abbreviations box at the bottom. Anyone glancing at your notes should understand the whole chapter in under two minutes.',
    keyExamTakeaway: 'Always include a catchy Title, organized indentation (1, 1.1, 1.1.1), at least 4–5 abbreviations with a Key, and write in phrase form.',
  },
  {
    id: 'eng11-ch-13',
    chapterNumber: 13,
    book: 'Hornbill (Writing Skills)',
    genre: 'Writing Skill',
    title: 'Summarising',
    author: 'NCERT English Faculty',
    authorTitle: 'Educator',
    tagline: 'Transforming extended passages into concise, coherent paragraphs that retain the core thesis in one-third length.',
    characters: [
      {
        name: 'The Summariser',
        role: 'Content Editor',
        characterSketch: 'A disciplined writer who strips away repetitive examples and wordy prose to capture the heart of the text in connected sentences.',
      },
      {
        name: 'The Original Author',
        role: 'Source of Ideas',
        characterSketch: 'Whose central thesis, primary facts, and logical arguments must remain intact without personal distortion by the summariser.',
      },
    ],
    casualSummary: 'Summarising is note-making’s best friend. While note-making uses bullet points and short phrases, a summary turns those bullet points into clean, smooth sentences. The standard rule of thumb is to shrink the passage down to about one-third of its original word count. You strip out all the extra examples, stories, quotes, and fluff, and write only the core ideas using good connectors (like however, moreover, therefore). Keep it tight, keep it accurate, and never add your own opinions.',
    keyExamTakeaway: 'Aim for roughly one-third length of original text, use smooth transitions, maintain third-person perspective, and avoid personal commentary.',
  },
  {
    id: 'eng11-ch-14',
    chapterNumber: 14,
    book: 'Hornbill (Writing Skills)',
    genre: 'Writing Skill',
    title: 'Sub-titling',
    author: 'NCERT English Faculty',
    authorTitle: 'Educator',
    tagline: 'Chunking long texts with meaningful, theme-revealing section headings to break monotony and enhance clarity.',
    characters: [
      {
        name: 'The Text Curator / Editor',
        role: 'Structural Organizer',
        characterSketch: 'Identifies shifts in sub-topics across long articles and crafts precise, eye-catching headings that guide the reader at a glance.',
      },
      {
        name: 'The City Planners of Curitiba (Example)',
        role: 'Innovative Urban Leaders',
        characterSketch: 'Visionary Brazilian administrators who pioneered low-cost bus transit and flood-control parks to revitalize old urban centers.',
      },
    ],
    casualSummary: 'Think of sub-titling like adding chapter timestamps to a long video or organizing your playlist. When you read a massive, dense article (like the Curitiba urban transit story in NCERT), reading one giant block of text is exhausting. Sub-titling breaks the text into 3 to 4 natural thematic sections and gives each one a punchy, informative title (like "Urban Decay", "A Low-Cost Transit Solution", "Flood Lakes as Parks"). It makes reading effortless and organized.',
    keyExamTakeaway: 'A good sub-title must be short, relevant, capture the main idea of that specific section, and maintain consistent grammatical style.',
  },
  {
    id: 'eng11-ch-15',
    chapterNumber: 15,
    book: 'Hornbill (Writing Skills)',
    genre: 'Writing Skill',
    title: 'Essay Writing',
    author: 'NCERT English Faculty',
    authorTitle: 'Educator',
    tagline: 'Crafting unified, coherent, and proportionate multi-paragraph essays through structured brainstorming.',
    characters: [
      {
        name: 'The Essayist / Student',
        role: 'Argument Builder',
        characterSketch: 'A clear communicator who brainstorms ideas via mind-maps, outlines points, and structures essays with unity, balance, and flow.',
      },
      {
        name: 'The Duke of Wellington (In sample essay)',
        role: 'Historical Reference Figure',
        characterSketch: 'Famously credited with saying "The Battle of Waterloo was won on the playing fields of Eton", illustrating the value of sports in building character.',
      },
    ],
    casualSummary: 'Writing a great essay isn\'t about rambling or using huge dictionary words—it’s about having a clean game plan. You start with brainstorming (like drawing a circle with branches for "Hobbies" or "Sports"), pick your best ideas, and group them. Then build your 4–5 paragraph layout: a punchy Introduction that states your topic, Body Paragraphs where each paragraph handles one main argument with examples, and a balanced Conclusion that wraps everything up with a thoughtful final thought. Keep it focused, keep it logical, and don\'t wander off-topic.',
    keyExamTakeaway: 'Remember the four pillars of essay writing: Unity (single focus), Coherence (logical transitions), Relevance (no off-topic fluff), and Proportion (balanced weight to major points).',
  },
  {
    id: 'eng11-ch-16',
    chapterNumber: 16,
    book: 'Hornbill (Writing Skills)',
    genre: 'Writing Skill',
    title: 'Letter Writing',
    author: 'NCERT English Faculty',
    authorTitle: 'Educator',
    tagline: 'Mastering modern Full-Block formal correspondence, editorial complaints, job applications, and CV formatting.',
    characters: [
      {
        name: 'The Applicant / Formal Writer',
        role: 'Professional Correspondent',
        characterSketch: 'Writes clear, left-aligned formal letters with precise subject lines, courteous tone, and professional curriculum vitae attached.',
      },
      {
        name: 'The Recipient (Editor, Manager, Official)',
        role: 'Target Addressee',
        characterSketch: 'A busy professional who values concise, polite letters stating the problem, necessary action, and background details immediately.',
      },
    ],
    casualSummary: 'Letter writing is how things get done in the real world! For formal letters (job applications, complaints to editors, queries to tourism boards), use the modern Full-Block format: everything starts at the left margin, and no commas after addresses. Include Sender\'s Address, Date, Receiver\'s Address, Subject, Salutation ("Dear Sir/Madam"), 3 tight paragraphs (Why you\'re writing, details, and expected action), and end with "Yours faithfully" or "Yours sincerely." For job applications, always attach a clean Bio-Data / CV listing your education, experience, and references. For informal letters to family, keep it warm and relaxed.',
    keyExamTakeaway: 'Strictly adhere to left alignment, clear subject lines, avoid hanging participles like "Thanking you", and include a structured CV table for job applications.',
  },
  {
    id: 'eng11-ch-17',
    chapterNumber: 17,
    book: 'Hornbill (Writing Skills)',
    genre: 'Writing Skill',
    title: 'Creative Writing',
    author: 'NCERT English Faculty',
    authorTitle: 'Educator',
    tagline: 'Unlocking imagination through sensory imagery, figurative comparisons, perspective shifts, and emotional resonance.',
    characters: [
      {
        name: 'The Creative Storyteller / Poet',
        role: 'Imaginative Creator',
        characterSketch: 'An artist who sees beyond literal facts, using metaphors (like comparing a town to a living creature), similes, and rhythmic prose.',
      },
      {
        name: 'The Engaged Reader',
        role: 'Experiential Participant',
        characterSketch: 'Steps into the fictional world, feeling fear, wonder, humor, and curiosity through the writer’s evocative word choices.',
      },
    ],
    casualSummary: 'Factual writing tells you what happened, but creative writing makes you feel it! It\'s about looking at boring, everyday things and describing them in fresh, surprising ways. For example, instead of saying "The town had many streets", John Steinbeck wrote that "A town is like an animal with a nervous system and shoulders." Use vivid sensory words, metaphors, catchy similes ("white as a dressing gown"), and play with sentence pacing. Don\'t just describe events—paint pictures that stick in the reader\'s mind.',
    keyExamTakeaway: 'Focus on novelty of ideas, sensory imagery (sight, sound, touch), strong figurative language, and creating a distinct emotional tone.',
  },

  // =========================================================================
  // SNAPSHOTS: SUPPLEMENTARY READER (CHAPTERS 18 TO 22)
  // =========================================================================
  {
    id: 'eng11-ch-18',
    chapterNumber: 18,
    book: 'Snapshots',
    genre: 'Story',
    title: 'The Summer of the Beautiful White Horse',
    author: 'William Saroyan',
    authorTitle: 'Author',
    tagline: 'A nostalgic, humorous tale of Armenian cousins, a stolen white horse, and unbroken family honor.',
    characters: [
      {
        name: 'Aram',
        role: 'Narrator & 9-Year-Old Boy',
        characterSketch: 'A wide-eyed, horse-loving boy from the impoverished Garoghlanian tribe whose dreams of riding clash with his family\'s strict code of honesty.',
      },
      {
        name: 'Mourad',
        role: 'Aram’s "Crazy" Cousin',
        characterSketch: 'A daring, free-spirited lad with a special "way with animals"; he steals a white horse just to ride it with joy and gently cures hurt birds.',
      },
      {
        name: 'Uncle Khosrove',
        role: 'The Roaring Eccentric Uncle',
        characterSketch: 'A giant, irritable man with a huge moustache who silences every crisis by shouting: "It is no harm; pay no attention to it!"—even when his house is burning.',
      },
      {
        name: 'John Byro',
        role: 'Assyrian Farmer & Horse Owner',
        characterSketch: 'A lonely, trusting farmer whose stolen horse is found with the boys, but who chooses to trust their family\'s honor rather than accuse them.',
      },
      {
        name: 'Zorab',
        role: 'Mourad’s Practical Father',
        characterSketch: 'A sensible, hardworking man demonstrating that a father can father a son\'s body without passing on his wild, capricious spirit.',
      },
    ],
    casualSummary: 'Nine-year-old Aram is asleep when his cousin Mourad taps on his window at 4 AM sitting on a magnificent white horse! The Garoghlanian family is dead-poor, but they are world-famous for eleven centuries of rock-solid honesty—no one in their tribe could ever steal. But the boys rationalize it: "Taking a horse for a morning ride isn’t stealing unless we try to sell it!" For weeks, they hide the horse in a deserted vineyard barn and ride it at dawn. Mourad rides like a pro, but the horse constantly throws poor Aram into grape bushes! One day, the actual owner, farmer John Byro, bumps into them walking the horse. He looks at its teeth, realizes it’s his exact horse, but says: "I know your parents and your family\'s fame for honesty. If I didn\'t, I\'d swear this is my horse." Touched to the core by Byro’s noble faith in them, the boys sneak the horse back into Byro\'s barn the very next morning. That afternoon, Byro visits, happily noting the horse is stronger and better-tempered than ever!',
    keyExamTakeaway: 'Trust and family honor can inspire conscience and integrity far more effectively than suspicion, accusations, or punishment.',
  },
  {
    id: 'eng11-ch-19',
    chapterNumber: 19,
    book: 'Snapshots',
    genre: 'Story',
    title: 'The Address',
    author: 'Marga Minco',
    authorTitle: 'Author',
    tagline: 'A poignant post-war narrative of loss, grief, and the hollow emptiness of material possessions.',
    characters: [
      {
        name: 'The Narrator (Mrs. S’s Daughter)',
        role: 'Protagonist & War Survivor',
        characterSketch: 'A lonely, traumatized Jewish young woman returning to post-liberation Holland to track down her late mother\'s cherished possessions.',
      },
      {
        name: 'Mrs. S',
        role: 'The Late Mother',
        characterSketch: 'A refined, trusting woman who innocently handed over all her valuable antiques, silverware, and crockery to Mrs. Dorling for safekeeping during the war.',
      },
      {
        name: 'Mrs. Dorling',
        role: 'Cold, Opportunistic Acquaintance',
        characterSketch: 'A broad-backed, selfish woman at Number 46 Marconi Street who appropriated Mrs. S’s treasures and coldly shuts the door on the surviving daughter.',
      },
      {
        name: 'Mrs. Dorling’s Daughter (Age 15)',
        role: 'Innocent Teenager',
        characterSketch: 'A polite, hospitable girl who serves the narrator tea using the very antique silver and tea-set that once belonged to the narrator\'s mother.',
      },
    ],
    casualSummary: 'After World War II, a young woman visits Number 46 Marconi Street in Holland. Before the war, when things got dangerous for Jews, an acquaintance named Mrs. Dorling convinced her mother to let her "safeguard" all their fine silverware, antique plates, and tablecloths. When the narrator visits after the war (her mother now dead), Mrs. Dorling is cold, pretends not to recognize her, and shuts the door in her face while shamelessly wearing her mother\'s green cardigan! The narrator visits a second time when Dorling is out, and Dorling\'s 15-year-old daughter lets her in. In the living room, the narrator is horrified: all her family\'s beautiful possessions—the Hanukkah candle-stand, the burn-marked tablecloth, the silver spoons—are tasteless, dusty, and out of place in a stranger\'s house. Realizing these objects have lost their meaning and soul without the people who loved them, she walks away without taking anything, deciding that forgetting Number 46 Marconi Street will be the easiest thing to leave behind.',
    keyExamTakeaway: 'Material possessions lose all emotional value when severed from the memories and loved ones that made them precious; moving forward requires letting go.',
  },
  {
    id: 'eng11-ch-20',
    chapterNumber: 20,
    book: 'Snapshots',
    genre: 'Play',
    title: 'Mother’s Day',
    author: 'J.B. Priestley',
    authorTitle: 'Playwright',
    tagline: 'A witty, satirical family comedy championing the dignity, rights, and unappreciated labor of mothers.',
    characters: [
      {
        name: 'Mrs. Annie Pearson',
        role: 'The Exploited, Loving Mother',
        characterSketch: 'A mild-mannered, overburdened homemaker who is treated like an unpaid servant by her selfish family until she undergoes a bold magical transformation.',
      },
      {
        name: 'Mrs. Fitzgerald',
        role: 'Assertive Neighbor & Fortune Teller',
        characterSketch: 'A dominant, smoking woman who learned Eastern magic in the Orient; she swaps bodies with Annie to teach the ungrateful family a harsh lesson.',
      },
      {
        name: 'George Pearson',
        role: 'Pompous, Self-Important Husband',
        characterSketch: 'A solemn man of fifty who spends his evenings at the club where members secretly laugh at him and call him "Pompy-ompy Pearson."',
      },
      {
        name: 'Doris Pearson',
        role: 'Spoiled 20-Year-Old Daughter',
        characterSketch: 'A pretty but demanding young woman who expects her mother to iron her yellow silk dress and serve tea while dating buck-toothed Charlie Spence.',
      },
      {
        name: 'Cyril Pearson',
        role: 'Entitled, Demanding Son',
        characterSketch: 'A brash young man who treats his home like a hotel, demanding food and clothes mending on demand without ever expressing gratitude.',
      },
    ],
    casualSummary: 'A super funny, satisfying play about what happens when a pushed-around mom finally fights back! Annie Pearson cooks, cleans, irons, and serves her husband George and grown kids Doris and Cyril, but they treat her like dirt and run out every evening. Her tough-as-nails neighbor Mrs. Fitzgerald uses Eastern magic to swap personalities! Now, Mrs. Fitzgerald\'s bold, smoking, beer-drinking spirit is inside Mrs. Pearson\'s body. When Doris demands her yellow dress ironed, "Mom" refuses, sips beer, and mocks her boyfriend Charlie Spence until Doris cries! When Cyril barks for tea, she tells him to get lost and calls him a spoilt brat. When George struts in, she tells him everyone at his club calls him "Pompy-ompy Pearson" and laughs at him behind his back! The entire family is stunned and terrified. Once they swap back into their own bodies, the family is completely humbled, polite, and eager to help make dinner and play a nice family game of rummy.',
    keyExamTakeaway: 'Homemakers deserve equal respect, gratitude, and designated time off; unappreciated selflessness often breeds thoughtless family entitlement.',
  },
  {
    id: 'eng11-ch-21',
    chapterNumber: 21,
    book: 'Snapshots',
    genre: 'Story',
    title: 'Birth',
    author: 'A.J. Cronin',
    authorTitle: 'Physician & Novelist',
    tagline: 'A gripping, heroic medical emergency illustrating professional devotion, resilience, and the miracle of life.',
    characters: [
      {
        name: 'Dr. Andrew Manson',
        role: 'Dedicated Young Physician',
        characterSketch: 'A newly graduated, weary doctor in Blaenelly whose instinct, stubborn refusal to accept defeat, and desperate CPR revive a seemingly stillborn baby.',
      },
      {
        name: 'Joe Morgan',
        role: 'Anxious Miner & Expectant Father',
        characterSketch: 'A burly coal miner who has waited twenty agonizing years for his first child, pacing the dark pavement outside Blaina Terrace with tense hope.',
      },
      {
        name: 'Susan Morgan',
        role: 'The Expectant Mother',
        characterSketch: 'A middle-aged woman who undergoes a dangerous, complicated labor and collapses near death under ether anesthesia.',
      },
      {
        name: 'Mrs. Morgan’s Mother',
        role: 'The Wise 70-Year-Old Grandmother',
        characterSketch: 'A tall, grey-haired woman in a black dress whose silent, prayerful eyes watch the doctor intensely, longing for her grandchild.',
      },
      {
        name: 'The Midwife / Nurse',
        role: 'Pessimistic Assistant',
        characterSketch: 'A stout, elderly woman who hurriedly stuffs the limp, stillborn baby under the bed in soggy newspapers, believing it is hopeless.',
      },
      {
        name: 'The Newborn Baby Boy',
        role: 'The Revived Infant',
        characterSketch: 'Born limp, white, and suffocated by asphyxia pallida; brought back to life through Andrew’s relentless hot-and-cold water therapy and chest rubbing.',
      },
    ],
    casualSummary: 'Late at night in a small Welsh mining town, young doctor Andrew Manson is called by coal miner Joe Morgan, whose wife Susan is delivering their first baby after 20 years of marriage! At dawn, the baby is born completely still and lifeless, while Susan is near death from anesthesia. Andrew saves the mother first with an urgent injection, then asks where the baby is. The nurse had already stuffed the stillborn infant under the bed in old newspapers! The baby is white and limp—suffering from asphyxia pallida (suffocation). Andrew refuses to give up. He calls for two basins—one steaming hot, one freezing cold—and frantically dunks the baby between them like a mad juggler! When that doesn’t work, he rubs the little body with a rough towel, rhythmically pumping the tiny chest with his bare hands. After half an hour of desperate labor, the baby\'s chest heaves, a bubble of mucus forms at its nostril, and it lets out a loud cry! Exhausted, Andrew walks out into the dawn whispering: "I’ve done something real at last."',
    keyExamTakeaway: 'True heroism in medicine lies in never giving up, combining scientific knowledge with passionate determination to save human life.',
  },
  {
    id: 'eng11-ch-22',
    chapterNumber: 22,
    book: 'Snapshots',
    genre: 'Poem',
    title: 'The Tale of Melon City',
    author: 'Vikram Seth',
    authorTitle: 'Poet & Novelist',
    tagline: 'A hilarious, sharp political satire mocking blind literalism, absurd bureaucracy, and laissez-faire governance.',
    characters: [
      {
        name: 'The "Just and Placid" King',
        role: 'The Absurd Monarch',
        characterSketch: 'A foolish ruler whose rigid obsession with literal justice and keeping the mob happy leads him to accidentally hang himself.',
      },
      {
        name: 'The Chief of Builders & Workmen',
        role: 'Blame-Shifting Contractors',
        characterSketch: 'The builder blames the laborers, the laborers blame the brick masons, and the masons blame the architect in a hilarious chain of buck-passing.',
      },
      {
        name: 'The Architect',
        role: 'Clever Designer',
        characterSketch: 'Turns the tables on the king by reminding him that the monarch himself made last-minute amendments to the blueprints that lowered the arch!',
      },
      {
        name: 'The Wisest Man in the Kingdom',
        role: 'Ancient, Blind "Sage"',
        characterSketch: 'A decrepit man carried into court who foolishly decrees that the stone arch itself must be executed because it knocked off the crown.',
      },
      {
        name: 'The Idiot at the City Gate',
        role: 'Accidental Kingmaker',
        characterSketch: 'A fool who loves melons and answers "A melon" to every question, leading the ministers to crown a literal melon as their king.',
      },
      {
        name: 'The Ministers & Townsfolk',
        role: 'Pragmatic Citizens',
        characterSketch: 'Practical people who gladly accept a melon king because it leaves them in peace and total laissez-faire liberty without interference.',
      },
    ],
    casualSummary: 'A funny rhyming satire by Vikram Seth! A "just and placid" king orders a victory arch built over the main road, but when he rides under it, the low arch knocks off his crown! Embarrassed, the king orders the builder hanged. The builder blames the laborers, the laborers blame the masons, the masons blame the architect, and the architect points out that the King personally edited the blueprints! The flustered King summons the "wisest man in the land"—an ancient blind man who says the ARCH must be hanged! But a minister protests that hanging something that touched the royal head is disrespectful. By now, the unruly crowd demands someone be hanged. So the King orders a noose brought out: whoever fits the height of the noose will be executed. Every citizen is measured, and only ONE man is tall enough—the King himself! So the King is hanged by his own royal decree! The ministers then decree that the next person who walks through the city gate will choose the new king. A fool walks in who only ever says "A melon" (because he loves melons). So the ministers solemnly place a melon on the throne, crown it King, and the people live happily ever after under total peace, liberty, and laissez-faire!',
    keyExamTakeaway: 'Satirizes thoughtless governance where rulers follow mindless procedures to appease crowds, showing that people often prefer a harmless melon to a foolish tyrant.',
  },
];
