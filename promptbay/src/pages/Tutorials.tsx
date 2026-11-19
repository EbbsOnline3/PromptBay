import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen, Image, FileText, Video, ChevronDown,
  ArrowLeft, Zap, Target, User, Globe, Camera, Users as UsersIcon, Skull,
  CheckCircle, X, ExternalLink, Package
} from 'lucide-react';
import { Library } from 'lucide-react';

type TutorialTab = 'story' | 'image' | 'flyer' | 'video' | 'bible';

interface TutorialField {
  label: string;
  wrong: string;
  right: string;
  impact: string;
}

interface TutorialSection {
  section: string;
  icon: React.FC<{ className?: string }>;
  description: string;
  fields: TutorialField[];
}

const storyTutorial: TutorialSection[] = [
  {
    section: 'Core Concept',
    icon: Target,
    description: 'The foundation of your story. These fields tell the AI what kind of story to write, who it\'s for, and what genre rules to follow.',
    fields: [
      {
        label: 'Logline',
        wrong: 'A man goes on a journey.',
        right: 'A terminally ill hitman must protect the daughter he never knew from his former employers before the poison in his blood kills him.',
        impact: 'The logline is the DNA of your entire story. A vague logline gives the AI nothing to work with — it will generate a generic, aimless narrative. A specific logline with irony (hitman protecting a child), stakes (terminal poison), and conflict (former employers) gives the AI a complete blueprint. Every scene it writes will serve this central premise.',
      },
      {
        label: '"What If?" Question',
        wrong: 'What if someone had powers?',
        right: 'What if memories could be inherited, and you suddenly remembered a murder your grandmother committed — but the memory feels like it happened yesterday?',
        impact: 'This is the philosophical hook. A weak "what if" produces a story we\'ve seen a thousand times. A strong one with a moral dilemma (inherited guilt, false memories) gives the AI a unique angle to explore in every chapter. It\'s the difference between "another superhero story" and "a meditation on inherited trauma."',
      },
      {
        label: 'Genre(s)',
        wrong: 'Fantasy.',
        right: 'Grimdark Gaslamp Fantasy + Psychological Horror + Tragic Romance (slow burn).',
        impact: 'A single genre tells the AI to follow one set of tropes — predictable. Blending genres with specific subgenre labels (not just "horror" but "psychological horror," not just "romance" but "tragic slow-burn romance") creates a unique tonal mix. The AI will weave gaslamp aesthetics with psychological dread and doomed love — something no single-genre prompt can achieve.',
      },
      {
        label: 'Subgenre Blend',
        wrong: 'A mix of things.',
        right: 'Gothic romance meets cosmic horror — beauty and decay intertwined. The love story is real, but the universe is indifferent and slowly unraveling.',
        impact: 'This field lets you describe the emotional and thematic blend beyond just genre labels. Without it, the AI might awkwardly staple genres together. With it, the AI understands the philosophical thread connecting them — in this case, love as both salvation and doom.',
      },
      {
        label: 'Target Audience & Maturity Rating',
        wrong: 'Adults.',
        right: 'New Adult (18-25) readers who grew up on dark fantasy but want emotional depth. Rating: R — mature themes, violence, intimacy, no explicit content.',
        impact: 'Audience determines vocabulary complexity, thematic depth, and pacing. Without it, the AI might write at a middle-grade level for an adult story. Maturity rating sets boundaries — "R for themes but no explicit content" tells the AI to be mature without being gratuitous.',
      },
    ],
  },
  {
    section: 'Protagonist Deep Dive',
    icon: User,
    description: 'The protagonist is the reader\'s avatar. Every detail you provide makes them feel like a real person rather than a plot device.',
    fields: [
      {
        label: 'Full Name (with meaning)',
        wrong: 'John Smith.',
        right: 'Maya Kessler — "Kessler" means kettle maker in German. She\'s always about to boil over but never does. Her mother named her after the Mayan goddess of illusion.',
        impact: 'A name with meaning gives the AI subtext to work with. When the AI knows "Kessler" means "about to boil over," it writes her anger differently — restrained, simmering, dangerous. A plain name is just a label.',
      },
      {
        label: 'Exact Age',
        wrong: 'Around 30.',
        right: '34 years, 7 months, and 3 days — her birthday is in 4 days and she\'s dreading it because her mother died at 34.',
        impact: 'An exact age with context creates urgency. "Around 30" is forgettable. "34 years, 7 months — birthday in 4 days, mother died at 34" creates a countdown, a psychological pressure cooker. The AI will use this in every scene leading up to that birthday.',
      },
      {
        label: 'Physical Appearance',
        wrong: 'Tall, brown hair, blue eyes.',
        right: '5\'7", lean but not athletic — the body of someone who forgets to eat. Dark brown almond eyes, bloodshot from insomnia. A 2mm chickenpox scar on right cheekbone. Slight slouch from years hunched over a desk. Left foot turns slightly out when she walks — an old ankle break that never healed right. Charcoal grey wool coat missing the bottom button. Scuffed black Chelsea boots with a worn-down left heel.',
        impact: 'Generic appearance = generic character. Every scar, posture detail, and worn-out boot tells a backstory. The AI uses these: the chickenpox scar becomes a point of vulnerability, the missing button shows she can\'t afford to fix things, the uneven walk creates a recognizable silhouette. The reader can SEE her.',
      },
      {
        label: 'Voice — Accent, Pitch, Cadence',
        wrong: 'Normal voice.',
        right: 'South Boston Irish, working-class, dropped Rs. Gravelly low voice from years of smoking — quit 3 years ago but the damage is done. Speaks slowly, deliberately. Rarely raises volume — when she gets quiet, that\'s when you should be scared. Mouth moves minimally, like every word costs her something.',
        impact: 'Voice is character. Without it, all dialogue sounds like the author. With it, Maya\'s dialogue has a rhythm and sound distinct from every other character. The AI writes her lines with dropped Rs, short sentences, and the weight of someone who measures every word.',
      },
      {
        label: 'Pet Phrases / Verbal Tics',
        wrong: 'She talks normally.',
        right: 'Starts sentences with "Look..." when she\'s about to lie. Says "fair enough" when she disagrees but won\'t argue. Calls everyone "kid" regardless of age — a defense mechanism. Never says "I love you" — says "you\'ll do" instead.',
        impact: 'These tics make dialogue authentic. When the AI writes "Look..." you know she\'s about to deceive. "Fair enough" signals suppressed conflict. These patterns create subtext — what she says vs what she means.',
      },
      {
        label: 'Vocabulary Level',
        wrong: 'Normal.',
        right: 'High school dropout but reads constantly — vocabulary is uneven. Uses words like "ameliorate" but mispronounces them. Swears creatively — "Jesus H. Christ on a cracker." Never uses corporate jargon — allergic to it.',
        impact: 'Vocabulary reveals education, class, and personality. The AI won\'t put words in her mouth she wouldn\'t use. Mispronounced big words show she\'s self-taught. Creative swearing shows intelligence channeled into irreverence.',
      },
      {
        label: 'Core Fear',
        wrong: 'Death.',
        right: 'Being forgotten — not just dying, but dying and leaving no mark. That her entire existence was a rounding error. She keeps a journal not to be read, but as proof she was here.',
        impact: 'This is the engine of every decision she makes. The AI will have her take risks not because she\'s brave, but because obscurity is worse than death. Every choice traces back to this fear — it\'s the spine of her character arc.',
      },
      {
        label: 'Core Desire',
        wrong: 'To be happy.',
        right: 'To be remembered. She thinks writing a bestselling memoir will do it — but what she actually needs is one person who truly sees her. The memoir is the wrong solution to the right problem.',
        impact: 'The desire-fear pairing creates dramatic irony. She chases fame when she needs connection. The AI writes her pursuing the wrong thing, and the story becomes about her realizing what she actually needs.',
      },
      {
        label: 'Deepest Shame',
        wrong: 'She made a mistake once.',
        right: 'At 16, she started a kitchen fire that killed the family dog. She let her younger brother take the blame. He went to juvie for arson. She never confessed. He still doesn\'t know. She visits him every month and has never told him why.',
        impact: 'This is the wound that defines her. The AI will write her as someone carrying invisible weight. When someone mentions "family" or "fire" or "dogs," she flinches. It\'s never stated aloud but colors everything.',
      },
      {
        label: 'Secret They\'ll Never Tell',
        wrong: 'She has a secret.',
        right: 'She can read but pretends she can\'t read well — it makes people underestimate her. She\'s actually read over 400 books. She lets people explain things to her slowly because it gives her power.',
        impact: 'This secret creates dramatic irony for the reader. When a character condescends to her, the reader knows she\'s playing them. The AI writes scenes where her apparent weakness is actually her greatest weapon.',
      },
      {
        label: 'Major Flaw',
        wrong: 'She works too hard.',
        right: 'Pathological inability to ask for help. Would rather bleed out in a parking lot than call 911. Once walked 6 miles on a broken ankle because she "didn\'t want to bother anyone." This isn\'t strength — it\'s a trauma response that will destroy her if she doesn\'t overcome it.',
        impact: 'This is the flaw the plot must test. Every scene puts her in situations where she needs help. The AI creates conflict by forcing her to choose: accept help and grow, or refuse and suffer. The climax depends on whether she finally reaches out.',
      },
      {
        label: 'Unique Strength / Skill',
        wrong: 'She\'s smart.',
        right: 'Can read micro-expressions — knows when anyone is lying within 3 seconds of meeting them. This has made her deeply paranoid and unable to trust. She sees every twitch, every glance away, every micro-shrug. It\'s exhausting.',
        impact: 'A specific skill is a plot tool. The AI uses this: she catches lies in dialogue, notices inconsistencies in alibis, spots the traitor before anyone else. But it\'s also her curse — she can\'t turn it off, so she sees deception everywhere, even where there is none.',
      },
      {
        label: 'Occupation',
        wrong: 'She has a job.',
        right: 'Night-shift janitor at the city morgue. Chose it specifically so she wouldn\'t have to talk to living people. The dead don\'t lie, don\'t judge, don\'t leave. She knows all their names. She talks to them while she mops.',
        impact: 'Occupation is worldbuilding. A janitor at a morgue tells us she\'s isolated, comfortable with death, and working below her capacity. The AI uses the morgue as a recurring setting — cold, quiet, fluorescent — a reflection of her internal state.',
      },
      {
        label: 'Living Situation',
        wrong: 'An apartment.',
        right: 'A basement studio with a single barred window at sidewalk level. She watches feet walk past — categorizes them by shoe wear. "The man in the worn-down loafers is late on rent. The woman in new running shoes is having an affair — she only runs at 11 PM." The radiator clanks. The ceiling leaks when the upstairs neighbor showers. She\'s never met the upstairs neighbor.',
        impact: 'Living situation reveals economic status and daily life. The AI writes scenes here with sensory detail — the sound of footsteps above, the barred window framing legs, the leak marking time. It\'s not just a location; it\'s a lens on her worldview.',
      },
      {
        label: 'Defining Backstory Moment 1 — The Wound',
        wrong: 'Something bad happened when she was young.',
        right: 'Age 16: The fire. She was making toast at 2 AM — couldn\'t sleep. The toaster sparked, the curtain caught. The dog, Rusty, was in the kitchen. She ran. She told everyone her brother did it because she was scared. He was 14. He served 18 months. She watched him get handcuffed and said nothing.',
        impact: 'This is the original sin. The AI references it obliquely — she can\'t eat toast, she flinches at sirens, she over-tips firefighters. It\'s the reason she can\'t ask for help. The reason she became a janitor. Every present-day choice echoes this moment.',
      },
      {
        label: 'Defining Backstory Moment 2 — The First Love',
        wrong: 'She had a boyfriend once.',
        right: 'Age 23: Lena. A paramedic who brought a DOA to the morgue at 4 AM. Lena laughed at Maya\'s dark jokes instead of being horrified. For 8 months, Lena loved her. Then Lena asked Maya to move in together. Maya ghosted her. Didn\'t return calls. Didn\'t explain. Lena stopped trying after 3 weeks. Maya still has Lena\'s hoodie. It still smells like her.',
        impact: 'This shows she was capable of being loved — and sabotaged it. The AI uses the hoodie as a Chekhov\'s gun. When Maya finally reaches out for help in the climax, she puts on the hoodie first. It\'s her armor and her reminder of what she lost by being unable to need someone.',
      },
      {
        label: 'Defining Backstory Moment 3 — The Greatest Failure',
        wrong: 'She failed at something important.',
        right: 'Age 31: She could have testified to free a wrongfully convicted man. She had evidence — a time-stamped photo proving he was elsewhere. She didn\'t come forward because it would have exposed her location to someone dangerous from her past. The man served 5 more years. When he was finally exonerated, he was 67. He died 3 months later. She has his obituary taped to her fridge.',
        impact: 'This is the moment she chose self-preservation over justice. The obituary on the fridge is a daily reminder. The AI uses this: when the climax asks her to sacrifice herself for someone else, this memory is what she has to overcome. She failed once. Will she fail again?',
      },
    ],
  },
  {
    section: 'Supporting Characters',
    icon: UsersIcon,
    description: 'Supporting characters serve the protagonist\'s journey. Each needs a distinct physical signature, psychological tic, and hidden agenda.',
    fields: [
      {
        label: 'Name, Role, Physical Signature',
        wrong: 'Bob, a friend.',
        right: 'Elena Vasquez, 29. Role: Trickster Mentor — she teaches Maya how to survive but always has an angle. Physical: A glass left eye that doesn\'t quite track — always polished to a high shine. Wears exclusively vintage band t-shirts for bands she\'s never listened to.',
        impact: 'A physical signature makes characters instantly recognizable. The AI mentions the glass eye in every scene — it catches light, it unnerves people, it\'s a conversation starter Elena exploits. The band t-shirts are a lie she tells the world — mirroring Maya\'s own deceptions.',
      },
      {
        label: 'Psychological Tic + Hidden Agenda',
        wrong: 'He\'s helpful but has a secret.',
        right: 'Tic: Compulsive truth-teller — will tell you the brutal truth even when it hurts, especially when it hurts. Uses "honesty" as a weapon. Agenda: She knows who set the fire that killed Rusty. She\'s been waiting for Maya to confess for 3 years. If Maya doesn\'t tell the truth by her brother\'s next birthday, Elena will.',
        impact: 'The tic creates tension in every conversation — you never know what painful truth Elena will drop. The agenda ties directly to Maya\'s deepest shame. Elena isn\'t just a sidekick; she\'s a ticking clock on Maya\'s redemption.',
      },
    ],
  },
  {
    section: 'Antagonist / Antagonistic Force',
    icon: Skull,
    description: 'The antagonist must be the hero of their own story. A humanizing detail makes them chilling, not cartoonish.',
    fields: [
      {
        label: 'Type, Name, Justification',
        wrong: 'Evil CEO wants power.',
        right: 'Type: Institution — The Agency. Name: Director Miriam Cole (no relation — she took Marcus\'s last name as a psychological tactic). Justification: "I clean up messes. Marcus Cole is a mess. He knew the rules when he signed up. You don\'t get to retire from this work. You don\'t get to have a daughter. You don\'t get to be human. That was the deal."',
        impact: 'The antagonist who believes they\'re right is terrifying. Miriam isn\'t cackling — she\'s efficient. She folds origami during interrogations. She sends birthday cards to the families of agents she\'s had killed. The AI writes her with cold, bureaucratic evil — scarier than any monster.',
      },
      {
        label: 'Mundane Habit + Fatal Flaw',
        wrong: 'She has quirks.',
        right: 'Habit: Eats the exact same sandwich at exactly 12:17 PM every day — rye bread, turkey, no crusts, cut diagonally. Flaw: Cannot tolerate being laughed at. Will abandon a perfect plan to punish mockery. Once reassigned an entire task force to Siberia because an analyst smirked during her presentation.',
        impact: 'The habit humanizes her — she\'s a creature of routine, maybe even OCD. The flaw is the chink in her armor. The AI uses this: Maya defeats her not by being stronger, but by making her look ridiculous in front of her subordinates. Miriam self-destructs.',
      },
    ],
  },
];

const imageTutorial: TutorialSection[] = [
  {
    section: 'Subject & Focus',
    icon: Target,
    description: 'The main subject is the heart of your image. Every detail you add makes the AI\'s output more precise and emotionally resonant.',
    fields: [
      {
        label: 'Main Subject',
        wrong: 'A warrior.',
        right: 'A female mercenary, 40s, bone-tired, with a broken nose poorly set and a jaw wired shut on one side. Wearing scavenged armor that doesn\'t quite fit — the shoulder pauldron is from a different set, held on with leather straps she tied herself.',
        impact: '"A warrior" gives the AI infinite possibilities — most of them generic. The detailed description constrains the AI to a specific person with history. The mismatched armor tells a story of survival and scarcity. The wired jaw tells us she\'s been through something terrible recently. Every detail narrows the AI\'s focus.',
      },
      {
        label: 'Action / Pose (mid-motion)',
        wrong: 'Standing.',
        right: 'Mid-motion: clenching a locket so hard the knuckles whiten, the chain cutting into her palm. A single drop of blood forming where the chain breaks skin. Her other hand is reaching for a knife — frozen in the moment before violence.',
        impact: 'Static poses are dead. Mid-motion creates tension — we\'re catching her between decisions. The bleeding hand shows emotional intensity (she\'s gripping too hard). The reaching hand implies immediate danger. The AI creates a frame that feels like a film still, not a portrait.',
      },
      {
        label: 'Expression',
        wrong: 'Sad.',
        right: 'Grief masked by fury — eyes wet but jaw set. A smile that doesn\'t reach the eyes. The left lip corner twitches — she\'s about to cry or about to kill someone. Even she doesn\'t know which.',
        impact: '"Sad" is one note. The layered expression tells a story — she\'s fighting her own emotions. The AI renders micro-expressions: the wet eyes, the forced smile, the twitching lip. Viewers feel the internal war without being told.',
      },
      {
        label: 'Gaze Direction',
        wrong: 'Looking forward.',
        right: 'Looking past the viewer, locked on a distant fire. Eyes unfocused — she\'s seeing a memory, not the present. The fire reflects in her pupils.',
        impact: 'Gaze direction creates narrative. She\'s not looking at us — she\'s looking at something we can\'t see. The fire reflection in her eyes connects her to the event. The AI uses this to create depth — the viewer wonders what she\'s remembering.',
      },
    ],
  },
  {
    section: 'Character Appearance Granularity',
    icon: User,
    description: 'Go beyond basic description. Age signs, body type origins, and prop backstories make characters feel lived-in.',
    fields: [
      {
        label: 'Hair + Eyes + Body Type',
        wrong: 'Long dark hair, brown eyes, thin.',
        right: 'Hair: Elbow-length black hair, unwashed for days, knotted with a crow feather caught in a tangle near the left temple. Eyes: Dark brown, bloodshot, right eye slightly more hooded than left — old nerve damage. Body: Ectomorph with knobby wrists — the body of someone who runs on adrenaline and forgets to eat.',
        impact: 'Every detail adds backstory. The crow feather suggests she\'s been outdoors, maybe in a forest. The nerve damage implies past trauma. The body type with context ("runs on adrenaline") tells us about her lifestyle, not just her genetics.',
      },
      {
        label: 'Clothing & Wear',
        wrong: 'Armor and boots.',
        right: 'Patched leather jerkin — the hem is unraveling on the left side. A wine stain over the heart that was unsuccessfully scrubbed. Wooden toggle buttons, one missing — replaced by a bent nail. The jerkin was expensive once. That was a long time ago.',
        impact: 'Clothing condition tells economic history. The bent nail replacement shows resourcefulness and poverty. The old wine stain and unraveling hem show neglect. The AI renders these details — the viewer understands she was once prosperous and has fallen.',
      },
      {
        label: 'Props with Backstory',
        wrong: 'She has a necklace.',
        right: 'A brass compass with cracked glass, permanently pointing south — it was her father\'s. A wedding ring melted on one side — she held it in a fire to prove she could withstand pain. A leather-bound journal sticking out of her pack, pages yellowed, edges burned.',
        impact: 'Props are silent storytellers. The broken compass = lost direction. The melted ring = self-destructive tendencies. The burned journal = something she tried to destroy but couldn\'t. The AI includes these details, and the viewer pieces together her history.',
      },
    ],
  },
  {
    section: 'Environment & Lighting',
    icon: Globe,
    description: 'The world around your subject is a character. Lighting creates emotion before the viewer even processes the subject.',
    fields: [
      {
        label: 'Location + Atmosphere',
        wrong: 'A dark forest.',
        right: 'A petrified forest where trees have turned to white salt, glowing faintly under twin moons. No wind. Absolute silence except for the crunch of salt underfoot. Fog so thick it blurs outlines beyond 3 feet. The air tastes metallic — like licking a battery.',
        impact: '"A dark forest" could be anything. The salt forest is specific and impossible — it creates wonder and unease. Twin moons tell us this isn\'t Earth. The metallic taste adds sensory depth. The AI builds a world that feels alien but tangible.',
      },
      {
        label: 'Key Light + Rim Light + Fill Light',
        wrong: 'It\'s well-lit.',
        right: 'Key: Bioluminescent mold growing on the salt trees, casting cold cyan light upward — under-lighting the subject\'s face unnaturally. Rim: The twin moons behind her creating a silver edge on her hair. Fill: None — deep shadows on the unlit side of her face, half-hidden in darkness.',
        impact: 'Three-point lighting tells the AI exactly how to illuminate. The under-lighting creates horror-movie shadows on her face. The rim light separates her from the dark background. No fill light means half her face is mystery — the viewer leans in, unsettled.',
      },
      {
        label: 'Color Palette + Harmony',
        wrong: 'Dark colors.',
        right: 'Palette: Bone white (salt trees), cold cyan (mold glow), deep indigo (sky), and a single slash of crimson — a blood stain on her collar. Harmony: Split-complementary — the cyan and indigo are cool and alien; the crimson is the only warm color in the entire frame.',
        impact: 'A limited palette with one accent color creates visual hierarchy. The AI makes everything cool and dead except the blood stain — the viewer\'s eye goes straight to it. Color harmony ensures the image feels cohesive, not chaotic.',
      },
    ],
  },
];

const flyerTutorial: TutorialSection[] = [
  {
    section: 'Event Identity',
    icon: FileText,
    description: 'The foundation of your flyer. Every design decision flows from these core details.',
    fields: [
      {
        label: 'Event Name + Vibe',
        wrong: 'Vibe: Fun event.',
        right: 'Event: "Rally for Change 2026 — A New Dawn for Our District." Vibe: Militant Optimism — not naive hope, but the kind of hope that carries a weapon. Urgent but not desperate. Determined.',
        impact: 'A vibe word sets the emotional direction for every design choice. "Militant Optimism" tells the AI: bold fonts, strong diagonals, clenched fists, dawn lighting. "Fun event" tells the AI nothing. The vibe is the creative brief in one phrase.',
      },
      {
        label: 'Target Audience Persona',
        wrong: 'Everyone.',
        right: 'A 45-year-old suburban voter who feels unheard. Drives a 10-year-old sedan. Reads local news on their phone during lunch. Hasn\'t voted in the last two elections because "it doesn\'t matter." Needs to believe it matters this time.',
        impact: 'The persona determines everything: language complexity, imagery, emotional appeal. The AI won\'t use Gen Z slang or corporate jargon — it will use language that resonates with a disillusioned middle-aged voter. The flyer speaks directly to one person, not "everyone."',
      },
    ],
  },
  {
    section: 'Typography — The Voice',
    icon: FileText,
    description: 'Fonts are the voice of your flyer. They speak before anyone reads a word.',
    fields: [
      {
        label: 'Heading Font + Tracking',
        wrong: 'A nice bold font.',
        right: 'Heading: Bebas Neue (or similar bold, squarish sans-serif), all caps, tightly tracked (-25) for urgency. The letters should feel compressed, like they\'re pushing against each other to be heard.',
        impact: 'A font choice with tracking specs gives the AI precise instructions. Tight tracking on a bold sans-serif creates density and urgency — perfect for a rally. "A nice bold font" could be anything from Comic Sans to Impact — the AI guesses, and usually guesses wrong.',
      },
      {
        label: 'Font Pairing',
        wrong: 'Use different fonts.',
        right: 'Heading: Brutalist bold sans-serif (impact, urgency). Subheading: Delicate italic serif like Playfair Display (elegance, contrast). Body: Clean humanist sans-serif like Source Sans Pro at 10pt (legibility at reading distance).',
        impact: 'Font pairing creates visual hierarchy. The contrast between brutal heading and elegant subheading creates tension — matching the "Militant Optimism" vibe. The body font prioritizes readability. Without pairing specs, the AI might use one font for everything — flat and uninteresting.',
      },
      {
        label: 'Special Typographic Moment',
        wrong: 'Make one word stand out.',
        right: 'The word "DAWN" in the headline should break all rules — handwritten script in gold, 150% the size of surrounding letters, slightly rotated 3 degrees clockwise. It should look like someone wrote it directly on the printed flyer.',
        impact: 'A typographic moment is the visual hook. One word that breaks the grid grabs attention. The handwritten "DAWN" contrasts with the brutalist headlines — hope breaking through militancy. The AI creates a focal point that pulls the eye.',
      },
    ],
  },
];

const videoTutorial: TutorialSection[] = [
  {
    section: 'Core Narrative & Shot Breakdown',
    icon: Video,
    description: 'Every video clip needs a clear arc. The start and end frames bookend the story; the action fills the space between.',
    fields: [
      {
        label: 'Narrative Concept',
        wrong: 'Someone walks through a forest.',
        right: 'A woman discovers a glowing seed in a frozen garden. She plants it in her own chest. Over 8 seconds, roots of golden light spread beneath her skin — beautiful and terrifying. She doesn\'t scream. She watches it happen like she expected it.',
        impact: 'A strong concept gives the AI a complete arc: discovery → decision → transformation → reaction. The detail "she doesn\'t scream — she expected it" adds mystery. The AI knows this isn\'t an accident; it\'s a ritual. Every frame serves this narrative.',
      },
      {
        label: 'Start Frame + End Frame',
        wrong: 'Start: She\'s in a garden. End: Something happens.',
        right: 'Start Frame: Extreme close-up on frozen soil. A single seed, glowing faintly gold, half-buried in frost. A woman\'s hand enters frame — scarred, trembling slightly. End Frame: Wide shot. The woman stands in the center of the dead garden. Vines of light pulse under her skin, illuminating her veins. The frost around her feet has melted in a perfect circle. She looks up — directly at the viewer — and her eyes are now solid gold.',
        impact: 'Precise start and end frames bookend the transformation. The AI fills the 8 seconds between them with a logical sequence. The end frame answers the start frame: the seed was planted, it grew, it changed her. The gold eyes and melted frost show environmental consequence.',
      },
    ],
  },
  {
    section: 'Camera & Movement',
    icon: Camera,
    description: 'Camera movement is emotion in motion. Every choice — speed, direction, angle — communicates feeling.',
    fields: [
      {
        label: 'Movement Type + Speed + Direction',
        wrong: 'Move the camera slowly.',
        right: 'Movement: Smooth dolly in (slow push). Speed: Glacial creep — so slow the viewer doesn\'t notice it at first. Direction: Push in on her eyes over the full 8 seconds. Start at wide shot, end at extreme close-up on her left eye as the gold light reaches her pupil.',
        impact: 'A slow dolly in builds unbearable tension. The viewer subconsciously feels the camera moving but can\'t detect it. By the end, we\'re inside her eye — intimate and invasive. "Move slowly" gives the AI no trajectory. The specific direction and endpoint create a deliberate emotional arc.',
      },
      {
        label: 'Camera Angle',
        wrong: 'A good angle.',
        right: 'Angle: Start at eye-level (equality — we\'re witnessing, not judging). As the roots spread, gradually shift to low angle (the transformation is making her powerful, intimidating). By the final frame: slight Dutch tilt (something is fundamentally wrong — she\'s no longer entirely human).',
        impact: 'An angle that changes over time tells the story through the camera itself. Eye-level = we relate to her. Low angle = she\'s becoming something more. Dutch tilt = uncanny valley. The AI uses the camera as a narrator, not just a window.',
      },
    ],
  },
  {
    section: 'Continuity Lock (Multi-Clip)',
    icon: Video,
    description: 'The secret to seamless multi-clip sequences. Describe the exact visual one clip ends on so the next can begin perfectly.',
    fields: [
      {
        label: 'End Frame State (becomes next clip\'s Start Frame)',
        wrong: 'She\'s in the room.',
        right: 'End Frame Clip 2: Medium shot. Maya\'s profile, lit by window light from screen left — cool white-blue, morning. Phone face-down on the coffee table in foreground (screen dark). The blue ceramic mug ("World\'s Okayest Sister") visible on the table behind her. A single tear, half-formed, on her lower right lash. Expression: unreadable. The radiator hisses once. Dust motes frozen in the sunbeam.',
        impact: 'Without this level of detail, Clip 3 starts from scratch — the phone is suddenly in a different position, the lighting is warmer, the mug is gone. The viewer feels the disconnect. With it, Clip 3 begins from the exact same moment — the AI matches the phone position, the mug, the tear, the dust motes. Continuity is the difference between amateur and professional video.',
      },
    ],
  },
];

const bibleTutorial: TutorialSection[] = [
  {
    section: 'What is the Continuity Bible?',
    icon: Library,
    description: 'The Continuity Bible is your personal database of characters, locations, and props. Define them once, use them everywhere. This is what makes PromptBay different from every other prompt tool.',
    fields: [
      {
        label: 'The Problem It Solves',
        wrong: 'Without Bible: You describe Maya in the Story Generator as "5\'7", lean, chickenpox scar on right cheekbone, charcoal grey coat." Then you switch to Video Generator and describe her as "a woman in her 30s." The AI generates two different people. Your story has two different Mayas.',
        right: 'With Bible: You create Maya ONCE in the Bible with her full description. Then in Story, Image, and Video generators, you select "Maya" from a dropdown. Every prompt includes the exact same description. The AI generates the same person every time.',
        impact: 'Without the Bible, consistency is impossible across multiple generations. Each prompt is an island. With the Bible, your entire project shares one source of truth. Change Maya\'s description in the Bible, and every future generation updates automatically.',
      },
      {
        label: 'What You Can Store',
        wrong: 'Just character names.',
        right: 'Characters: Full physical description, outfit blocks (different clothes for different scenes), seed numbers for Stable Diffusion, reference images. Locations: Room dimensions, wall colors, floor types, lighting conditions at different times of day, fixed props that never move, atmosphere descriptions, camera blocking zones. Props: Detailed descriptions, which character owns them, their significance to the story, which scenes they appear in.',
        impact: 'The Bible stores everything that needs to stay consistent. A location isn\'t just a name — it\'s the exact wallpaper color, the way light falls at 7 AM vs 4 PM, the permanent coffee stain on the rug. When you select that location in the Video Generator, ALL of that detail is injected into your prompt automatically.',
      },
    ],
  },
  {
    section: 'Characters — The Immutable Person',
    icon: User,
    description: 'A character in the Bible is a complete, unchanging blueprint. Every generator that uses this character gets the exact same person.',
    fields: [
      {
        label: 'Full Physical Description',
        wrong: 'Name: Maya. Description: Woman, 30s, dark hair.',
        right: 'Name: Maya Kessler. Description: 5\'7", lean but not athletic — the body of someone who forgets to eat. Dark brown almond eyes, bloodshot from insomnia. A 2mm chickenpox scar on right cheekbone. Slight slouch from years hunched over a desk. Left foot turns slightly out when she walks — an old ankle break that never healed right. Always has ink stains on the web of her right thumb.',
        impact: 'When you select "Maya Kessler" in the Video Generator, the prompt automatically includes: "[CHARACTER: MAYA KESSLER] 5\'7", lean, bloodshot almond eyes, chickenpox scar on right cheekbone, slight slouch, walks with left foot turned out, ink stains on right thumb." Every. Single. Time. The AI never forgets her scar or her limp or her ink stains.',
      },
      {
        label: 'Outfit Blocks',
        wrong: 'She wears clothes.',
        right: 'Block A (Default - Apartment Scenes): Charcoal grey wool coat (double-breasted, missing the bottom button), black turtleneck (pilled at the collar), dark jeans, scuffed black Chelsea boots with a worn-down left heel.\n\nBlock B (Formal - Funeral Scene): Navy blazer that\'s slightly too big (borrowed), white shirt buttoned to the neck (uncomfortable), same scuffed boots (she doesn\'t own formal shoes).\n\nBlock C (Action - Warehouse Confrontation): Black hoodie (hood up), fingerless gloves, the same jeans, combat boots she stole from evidence lockup.',
        impact: 'Outfit blocks solve the "what is she wearing?" problem across scenes. In the Video Generator, each clip selects the appropriate outfit block. Clip 1 (apartment) uses Block A. Clip 3 (funeral) uses Block B. The AI renders her in the correct clothes for each context without you re-describing her every time.',
      },
      {
        label: 'Seed Number (for Stable Diffusion)',
        wrong: 'No seed — every generation creates a slightly different face.',
        right: 'Seed: 2876543210. This number is fed to Stable Diffusion to lock the face. Every image generated with this seed + the same description will produce the same facial structure. Different angles, different lighting, different expressions — but recognizable as the same person.',
        impact: 'A seed number is the difference between "a woman who kind of looks like Maya" and "Maya." Without it, each generation produces a different face. With it, you can generate Maya in 50 different scenes — fighting, crying, laughing — and she looks like the same person in every single one.',
      },
      {
        label: 'Reference Image',
        wrong: 'No reference — the AI invents a face from text alone.',
        right: 'Upload a photo, sketch, or previous AI generation that represents your character. The Bible stores this image. When you generate new images, the AI uses this as a visual anchor alongside the text description.',
        impact: 'A reference image + text description + seed number = the strongest possible consistency lock. The AI has three sources telling it what Maya looks like. Even across different models (Midjourney, DALL·E, Stable Diffusion), the reference image keeps her recognizable.',
      },
    ],
  },
  {
    section: 'Locations — The Set That Never Shifts',
    icon: Globe,
    description: 'A location in the Bible is a complete sensory blueprint. Every clip set in Maya\'s apartment will have the same wallpaper, the same lighting, the same props.',
    fields: [
      {
        label: 'Dimensions, Walls, Floor',
        wrong: 'Location: Apartment.',
        right: 'Name: Maya\'s Apartment - Living Room. Dimensions: 12x15 feet, ceiling height 8 feet, feels cramped. East-facing window. Walls: Faded sage green paint, a vertical crack running from the light switch to the baseboard on the north wall, a faint water stain shaped like a teardrop near the ceiling. Floor: Original 1920s oak parquet, polyurethane worn to matte in a path from door to kitchen, a red Turkish kilim rug (faded, fringe frayed on one side) centered under the coffee table.',
        impact: 'When a video clip is set in "Maya\'s Apartment," the AI prompt includes the wall color, the crack, the water stain, the worn parquet path, the frayed rug. Every clip set here will have the same room. The viewer subconsciously registers the consistency — it feels like a real place, not a different set each time.',
      },
      {
        label: 'Lighting Conditions by Time of Day',
        wrong: 'It\'s lit normally.',
        right: 'Morning (7:15 AM - Default): Cool white-blue light from the east window, casting horizontal stripe shadows through the half-closed blinds across the sofa. No artificial lights.\n\nEvening (6:00 PM): The window is dark. A single brass floor lamp (1960s, pleated cream shade) in the corner provides warm amber light. Shadows are deep on the unlit side of the room.\n\nNight (2:00 AM): Only the microwave clock illuminates the kitchen. Everything else is near-black. The streetlight outside casts a sodium-orange rectangle on the ceiling.',
        impact: 'Lighting changes the mood completely. The same room at 7 AM feels anxious and exposed. At 6 PM it feels intimate. At 2 AM it feels dangerous. By defining lighting per time of day, you can set a clip at any hour and the AI knows exactly how to light it. The room itself becomes a narrative tool.',
      },
      {
        label: 'Fixed Props (Never Move)',
        wrong: 'There\'s furniture.',
        right: 'Fixed Props: 1970s brown velvet sofa (sagging in the middle, left armrest fabric worn through to the foam). Low walnut coffee table with a ring stain from a mug — the stain has been there so long it\'s part of the wood now. Brass floor lamp (1960s, pleated cream shade, flickers if you don\'t screw the bulb in tight). Bookshelf crammed with paperbacks — spines cracked, some missing covers. A dusty record player on top that hasn\'t worked since 2019.',
        impact: 'Fixed props define the space. They are always there, in the same positions. The AI knows: the sofa sags, the lamp flickers, the record player is dead. These details appear in every clip set in this room. The viewer learns the space like they learn a character.',
      },
      {
        label: 'Camera Blocking Zones',
        wrong: 'Shoot from anywhere.',
        right: 'Camera Rules: The sofa is the default interview position — characters sit here for dialogue scenes. The window is NEVER behind the character\'s head (key light from window, fill from the floor lamp). Never show the fourth wall (the one behind the camera — where the TV would be). Camera always at seated eye-level (5\'5" height) when characters are on the sofa. When standing, camera at Maya\'s eye level.',
        impact: 'Camera blocking creates a consistent visual language. Every dialogue scene in this apartment is shot from the same side of the room. The viewer never sees the fourth wall — it becomes an invisible stage. This is how real films are shot, and it makes your multi-clip sequences feel like actual cinema.',
      },
    ],
  },
  {
    section: 'Props — Objects With History',
    icon: Package,
    description: 'Props are silent storytellers. A prop defined in the Bible carries its backstory into every scene it appears in.',
    fields: [
      {
        label: 'Prop with Backstory + Significance',
        wrong: 'A mug.',
        right: 'Name: The Blue Mug. Description: A chipped ceramic mug, blue glaze, says "World\'s Okayest Sister" in faded white letters. Always on the coffee table in Maya\'s apartment. Never washed properly — there\'s a permanent coffee stain ring inside. A hairline crack runs from the rim to the handle.\n\nOwner: Maya Kessler.\n\nSignificance: This was the last gift from her brother before he went to juvie. She was 16, he was 14. He bought it at a gas station with his last $5. She has never told him she knows he didn\'t set the fire. The crack appeared the day she decided to tell him the truth — she put it down too hard and it fractured. She superglued it back together. It leaks slightly now.\n\nAppears In: Apartment scenes (always on coffee table), Flashback scene (being unwrapped at the gas station), Climax (she throws it at the wall — it shatters — the moment she finally confesses).',
        impact: 'This single prop carries the entire emotional arc of the story. In apartment scenes, it\'s just a mug on a table — but the AI knows it\'s important. In the flashback, we see its origin. In the climax, its destruction mirrors Maya\'s confession. Without the Bible, it\'s just "a mug." With the Bible, it\'s a Chekhov\'s gun that pays off across multiple scenes.',
      },
      {
        label: 'Tracking Props Across Scenes',
        wrong: 'The mug is there sometimes, not others. Nobody notices.',
        right: 'Scene 1 (Apartment - 7 AM): The Blue Mug is on the coffee table, half-full of cold coffee. Scene 3 (Apartment - 10 PM): The Blue Mug is now on the kitchen counter, empty, coffee ring dried inside. Scene 5 (Apartment - 2 AM): Maya is holding The Blue Mug with both hands, reheated coffee, staring at the crack. Scene 8 (Climax - Apartment): The Blue Mug hits the wall. Shatters. Maya stares at the pieces.',
        impact: 'A tracked prop creates continuity and emotional payoff. The viewer may not consciously notice the mug in every scene, but their subconscious registers it. When it shatters in the climax, it hits hard — not because a mug broke, but because THIS mug broke. The Bible makes this tracking automatic.',
      },
    ],
  },
  {
    section: 'Using the Bible in Generators',
    icon: Zap,
    description: 'Once your Bible is populated, using it is as simple as selecting from a dropdown. Here\'s how each generator uses Bible entries.',
    fields: [
      {
        label: 'Video Generator — Multi-Clip Sequences',
        wrong: 'Type Maya\'s description manually in every clip. Accidentally describe her differently in Clip 4. The AI generates a different person.',
        right: 'In each clip, use the "Character (Bible)" dropdown → Select "Maya Kessler." The full Bible description is injected into that clip\'s prompt. Use "Location (Bible)" dropdown → Select "Maya\'s Apartment." The room dimensions, lighting, and props are injected. Change lighting by selecting a preset ("Night Interior").',
        impact: 'With the Bible, building a 10-clip sequence takes minutes, not hours. Every clip is consistent. Change Maya\'s description in the Bible once, and all 10 clips update. This is the difference between "a collection of AI clips" and "a film."',
      },
      {
        label: 'Story Generator — Character Consistency',
        wrong: 'Describe Maya in the protagonist section. Describe Elena in supporting characters. Describe Maya\'s apartment in the setting section. Write all of this from scratch every time you start a new story in the same universe.',
        right: 'Open the Continuity Bible Manager from the Story Generator. Select your existing characters and locations. Their descriptions are imported into the form. You still customize plot and dialogue, but the foundational details are already there.',
        impact: 'The Bible turns PromptBay from a one-shot tool into a universe-building platform. You can write 20 stories set in the same world with the same characters, and they all feel consistent. The Bible is the canon.',
      },
      {
        label: 'Export/Import — Share Your Universe',
        wrong: 'Your Bible lives only on your computer. Collaborators can\'t access it.',
        right: 'Export your Bible as a JSON file. Share it with collaborators. They import it into their PromptBay. Now you\'re both working from the same character and location database. Maya looks the same in both your prompts.',
        impact: 'Export/Import makes the Bible a collaboration tool. A writing team can share a single Bible. A director can send the Bible to the storyboard artist. Everyone works from one source of truth.',
      },
    ],
  },
];

const tutorialData: Record<TutorialTab, { title: string; icon: React.FC<{ className?: string }>; description: string; sections: TutorialSection[] }> = {
  story: { title: 'Story Generator', icon: BookOpen, description: 'Learn how each field in the Story Generator shapes your narrative. See wrong vs right examples and understand the impact on your final story.', sections: storyTutorial },
  image: { title: 'Image Generator', icon: Image, description: 'Master visual prompt engineering. From subject description to camera specs — every field makes your generated images more precise.', sections: imageTutorial },
  flyer: { title: 'Flyer & Logo Generator', icon: FileText, description: 'Design flyers and logos with intention. Learn how typography, color, and layout fields translate to professional designs.', sections: flyerTutorial },
  video: { title: 'Video Generator', icon: Video, description: 'Create cinematic video prompts. Understand camera movement, micro-actions, and continuity locks for seamless sequences.', sections: videoTutorial },
  bible: { title: 'Continuity Bible', icon: Library, description: 'The Bible is PromptBay\'s secret weapon. Learn how to build a universe of consistent characters, locations, and props that persist across every generator.', sections: bibleTutorial },
};

export default function Tutorials() {
  const [activeTab, setActiveTab] = useState<TutorialTab>('story');
  const [expandedSection, setExpandedSection] = useState<number | null>(null);
  const [expandedField, setExpandedField] = useState<string | null>(null);

  const current = tutorialData[activeTab];
  const Icon = current.icon;

  const tabs: { key: TutorialTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { key: 'story', label: 'Story', icon: BookOpen },
    { key: 'image', label: 'Image', icon: Image },
    { key: 'flyer', label: 'Flyer', icon: FileText },
    { key: 'video', label: 'Video', icon: Video },
    { key: 'bible', label: 'Bible', icon: Library },
  ];

  const totalFields = current.sections.reduce((sum, s) => sum + s.fields.length, 0);

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      {/* Header */}
      <div className="mb-8">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition mb-4">
          <ArrowLeft size={14} /> Back to PromptBay
        </Link>
        <h2 className="text-3xl font-bold mb-2">Tutorials</h2>
        <p className="text-muted-foreground">Learn how to fill every field for maximum impact. Wrong vs Right examples — see what difference each field makes.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 border-b border-border overflow-x-auto">
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => { setActiveTab(tab.key); setExpandedSection(null); setExpandedField(null); }}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all whitespace-nowrap -mb-[1px] ${activeTab === tab.key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'}`}>
            <tab.icon className="w-4 h-4" /> {tab.label} Generator
          </button>
        ))}
      </div>

      {/* Tutorial Header */}
      <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <div className="flex items-start gap-4 p-6 bg-surface border border-border rounded-2xl mb-8">
          <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0"><Icon className="w-7 h-7 text-primary" /></div>
          <div>
            <h3 className="text-xl font-bold mb-1">{current.title} Tutorial</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{current.description}</p>
            <div className="flex items-center gap-2 mt-3">
              <span className="text-xs text-muted-foreground bg-surface border border-border px-2 py-0.5 rounded-full">{current.sections.length} sections · {totalFields} field guides</span>
              <Link to={`/${activeTab === 'flyer' ? 'flyer' : activeTab}`} className="text-xs text-primary hover:underline flex items-center gap-1">Open Generator <ExternalLink size={10} /></Link>
            </div>
          </div>
        </div>

        {/* Sections */}
        <div className="space-y-6">
          {current.sections.map((section, sIdx) => {
            const SectionIcon = section.icon;
            const isSectionOpen = expandedSection === sIdx;
            return (
              <motion.div key={sIdx} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: sIdx * 0.05 }}
                className="border border-border rounded-xl overflow-hidden bg-surface/30">
                <button onClick={() => setExpandedSection(isSectionOpen ? null : sIdx)}
                  className="w-full flex items-center gap-4 p-5 text-left hover:bg-surface/50 transition-colors">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0"><SectionIcon className="w-6 h-6 text-primary" /></div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-lg">{section.section}</h4>
                    <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">{section.description}</p>
                    <span className="text-xs text-primary mt-1 inline-block">{section.fields.length} field{section.fields.length !== 1 ? 's' : ''}</span>
                  </div>
                  <ChevronDown size={20} className={`text-muted-foreground flex-shrink-0 transition-transform ${isSectionOpen ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {isSectionOpen && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="border-t border-border">
                      <div className="p-5 space-y-4 bg-surface/10">
                        <p className="text-sm text-muted-foreground leading-relaxed">{section.description}</p>
                        {section.fields.map((field, fIdx) => {
                          const fieldKey = `${sIdx}-${fIdx}`;
                          const isFieldOpen = expandedField === fieldKey;
                          return (
                            <div key={fIdx} className="border border-border rounded-lg overflow-hidden">
                              <button onClick={() => setExpandedField(isFieldOpen ? null : fieldKey)}
                                className="w-full flex items-center justify-between p-4 text-left hover:bg-surface/30 transition-colors">
                                <div className="flex items-center gap-3">
                                  <span className="w-7 h-7 rounded-md bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">{fIdx + 1}</span>
                                  <span className="font-semibold text-sm">{field.label}</span>
                                </div>
                                <ChevronDown size={16} className={`text-muted-foreground flex-shrink-0 transition-transform ${isFieldOpen ? 'rotate-180' : ''}`} />
                              </button>
                              <AnimatePresence>
                                {isFieldOpen && (
                                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="border-t border-border">
                                    <div className="p-5 space-y-4 bg-surface/10">
                                      <div>
                                        <h5 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">What This Field Does</h5>
                                        <p className="text-sm text-muted-foreground leading-relaxed">This field tells the AI exactly what to include. The more specific you are, the less the AI guesses — and the AI's guesses are usually wrong.</p>
                                      </div>
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="p-4 rounded-xl border border-red-500/20 bg-red-500/5">
                                          <h5 className="text-xs font-semibold text-red-500 uppercase tracking-wider mb-2 flex items-center gap-1.5"><X className="w-3.5 h-3.5" /> Wrong</h5>
                                          <p className="text-sm text-muted-foreground italic leading-relaxed">"{field.wrong}"</p>
                                        </div>
                                        <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5">
                                          <h5 className="text-xs font-semibold text-emerald-500 uppercase tracking-wider mb-2 flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5" /> Right</h5>
                                          <p className="text-sm text-muted-foreground leading-relaxed">"{field.right}"</p>
                                        </div>
                                      </div>
                                      <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
                                        <h5 className="text-xs font-semibold text-primary uppercase tracking-wider mb-2 flex items-center gap-1.5"><Zap className="w-3.5 h-3.5" /> Impact on AI Output</h5>
                                        <p className="text-sm text-muted-foreground leading-relaxed">{field.impact}</p>
                                      </div>
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}