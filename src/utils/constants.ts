export interface BeFastInfo {
  title: string;
  description: string;
  emoji: string;
  question: string;
}

export interface Avatar {
  id: string;
  name: string;
  emoji: string;
  imageUrl?: any; // 3D GLB model (local require() or URL string)
  image2DUrl?: any; // 2D PNG render (local require() or URL string)
  color: string;
  description?: string;
}

export const BE_FAST_INFO: Record<string, BeFastInfo> = {
  B: {
    title: 'Balance',
    description: 'Sudden dizziness or loss of balance',
    emoji: '🏃',
    question: 'Is the person suddenly dizzy or having trouble walking?',
  },
  E: {
    title: 'Eyes',
    description: 'Sudden vision problems or blurred vision',
    emoji: '👁️',
    question: 'Is the person having trouble seeing?',
  },
  F: {
    title: 'Face',
    description: 'Face drooping on one side',
    emoji: '😐',
    question: 'Ask them to smile - does one side of the face droop?',
  },
  A: {
    title: 'Arms',
    description: 'Arm weakness or numbness',
    emoji: '💪',
    question: 'Ask them to raise both arms - does one arm drift down?',
  },
  S: {
    title: 'Speech',
    description: 'Slurred or strange speech',
    emoji: '💬',
    question: 'Is their speech slurred or hard to understand?',
  },
  T: {
    title: 'Time',
    description: 'Time to call 911 immediately!',
    emoji: '📞',
    question: 'If you see ANY of these signs, call 911 right away!',
  },
};

export const AVATARS: Avatar[] = [
  {
    id: 'sam',
    name: 'Sam',
    emoji: '🦸‍♂️',
    image2DUrl: require('../../assets/avatars/sam.png'),
    color: '#FF6B6B',
    description: 'The brave hero',
  },
  {
    id: 'maya',
    name: 'Maya',
    emoji: '🦸‍♀️',
    image2DUrl: require('../../assets/avatars/maya.png'),
    color: '#26DE81',
    description: 'The quick thinker',
  },
];

// Points system
export const POINTS_PER_CORRECT_ANSWER = 10;
export const BONUS_POINTS_PERFECT_GAME = 50;
export const BONUS_POINTS_QUICK_RESPONSE = 20;
export const POINTS_PER_LEVEL = 100;

// Game settings
export const FACE_DETECTIVE_QUESTIONS = 10;
export const BALANCE_CHALLENGE_DURATION = 30; // seconds
export const TIME_ATTACK_QUESTIONS = 8;
export const TIME_ATTACK_TIME_LIMIT = 10; // seconds per question

// Story scenes for each BEFAST letter
export interface StoryScene {
  letter: 'B' | 'E' | 'F' | 'A' | 'S' | 'T';
  title: string;
  storyText: string;
  instructionText: string;
  animation: 'balance' | 'eyes' | 'face' | 'arms' | 'speech' | 'time';
  gradient: readonly [string, string, ...string[]];
}

export const STORY_SCENES: Record<string, StoryScene> = {
  B: {
    letter: 'B',
    title: 'B is for BALANCE',
    storyText: 'Oh no! Grandma is feeling dizzy and having trouble walking straight. She needs help keeping her balance!',
    instructionText: 'Help keep Grandma steady by tilting your device carefully. Don\'t let her lose balance!',
    animation: 'balance',
    gradient: ['#FF6B6B', '#FFD93D'] as readonly [string, string, ...string[]],
  },
  E: {
    letter: 'E',
    title: 'E is for EYES',
    storyText: 'Oh no! The hallway is covered with clutter! Grandma could trip and fall on all these things! We need to clear the floor to keep her safe!',
    instructionText: 'Clear the cluttered hallway by dragging items to the trash! A clear floor prevents dangerous falls!',
    animation: 'eyes',
    gradient: ['#4FA3F7', '#3B8ED9'] as readonly [string, string, ...string[]],
  },
  F: {
    letter: 'F',
    title: 'F is for FACE',
    storyText: 'Something is wrong with Grandma\'s smile. One side of her face looks different!',
    instructionText: 'Look carefully at faces and spot when one side is drooping. This is an important stroke sign!',
    animation: 'face',
    gradient: ['#26DE81', '#20BF6B'] as readonly [string, string, ...string[]],
  },
  A: {
    letter: 'A',
    title: 'A is for ARMS',
    storyText: 'Grandma tried to lift both arms, but one arm feels weak and drifts down.',
    instructionText: 'Test if both arms can stay up! Watch for one arm drifting or feeling numb.',
    animation: 'arms',
    gradient: ['#FFA502', '#FF8C00'] as readonly [string, string, ...string[]],
  },
  S: {
    letter: 'S',
    title: 'S is for SPEECH',
    storyText: 'Grandma is trying to talk, but her words sound strange and slurred.',
    instructionText: 'Listen carefully to how people speak. Slurred or confused speech is a warning sign!',
    animation: 'speech',
    gradient: ['#AB47BC', '#9C27B0'] as readonly [string, string, ...string[]],
  },
  T: {
    letter: 'T',
    title: 'T is for TIME',
    storyText: 'If you see ANY stroke signs, every second counts! We need to call 911 right away!',
    instructionText: 'Find the phone quickly and dial 911. Learn what to tell the emergency operator!',
    animation: 'time',
    gradient: ['#FFCA28', '#FFB300'] as readonly [string, string, ...string[]],
  },
};

// Hero Ranks - Achievement system for completing BEFAST
export interface HeroRank {
  id: string;
  title: string;
  description: string;
  letter: string;
  icon: string;
  color: string;
  requirement: string;
}

export const HERO_RANKS: HeroRank[] = [
  {
    id: 'balance_hero',
    title: 'Balance Hero',
    description: 'Mastered the balance test',
    letter: 'B',
    icon: '⚖️',
    color: '#FF6B6B',
    requirement: 'Complete the Balance Challenge',
  },
  {
    id: 'eye_expert',
    title: 'Vision Expert',
    description: 'Spotted vision problems',
    letter: 'E',
    icon: '👁️',
    color: '#4FA3F7',
    requirement: 'Complete the Eyes Challenge',
  },
  {
    id: 'face_detective',
    title: 'Face Detective',
    description: 'Expert at spotting facial drooping',
    letter: 'F',
    icon: '🔍',
    color: '#26DE81',
    requirement: 'Complete the Face Detective Game',
  },
  {
    id: 'arm_tester',
    title: 'Strength Tester',
    description: 'Can identify arm weakness',
    letter: 'A',
    icon: '💪',
    color: '#FFA502',
    requirement: 'Complete the Arms Challenge',
  },
  {
    id: 'speech_listener',
    title: 'Speech Listener',
    description: 'Trained to hear speech problems',
    letter: 'S',
    icon: '🎤',
    color: '#AB47BC',
    requirement: 'Complete the Speech Challenge',
  },
  {
    id: 'emergency_caller',
    title: 'Emergency Hero',
    description: '911 expert who saves lives',
    letter: 'T',
    icon: '📞',
    color: '#FFCA28',
    requirement: 'Complete the Time Challenge',
  },
  {
    id: 'stroke_superhero',
    title: 'STROKE SUPERHERO',
    description: 'Master of all BE FAST signs!',
    letter: 'ALL',
    icon: '🦸',
    color: '#FF9500',
    requirement: 'Complete all challenges',
  },
];

// Loading Screen Tips
export const LOADING_TIPS = [
  "Remember: B stands for Balance — if someone's dizzy or falling, they might be having a stroke!",
  "E is for Eyes — sudden vision problems or seeing double can be a stroke sign!",
  "F is for Face — ask them to smile. Does one side droop? Call 911!",
  "A is for Arms — ask them to raise both arms. Does one drift down? That's a warning sign!",
  "S is for Speech — slurred or confused speech? Time to call for help!",
  "T is for TIME — Every second counts! Call 911 immediately if you see ANY stroke signs!",
  "Stroke is a medical emergency. The faster you get help, the better the outcome!",
  "A cluttered home can cause falls. Keep walkways clear to prevent accidents!",
  "Know the signs of stroke — you could save someone's life!",
  "Did you know? Strokes can happen to anyone at any age, even children!",
  "Time lost is brain lost — quick action saves lives!",
  "BE FAST could save Grandma's life. Learn it, remember it, share it!",
];

// Educational Content
export interface StrokeInfo {
  title: string;
  content: string;
  icon: string;
}

export const STROKE_EDUCATION: StrokeInfo[] = [
  {
    title: "What is a Stroke?",
    content: "A stroke happens when blood flow to part of the brain is blocked or when a blood vessel in the brain bursts. Without blood and oxygen, brain cells start to die within minutes. This is why getting help fast is so important!",
    icon: "🧠",
  },
  {
    title: "Warning Signs (BE FAST)",
    content: "B - Balance: Sudden dizziness or loss of balance\nE - Eyes: Sudden vision problems in one or both eyes\nF - Face: Face drooping on one side\nA - Arms: Arm weakness or numbness\nS - Speech: Slurred or strange speech\nT - Time: Call 911 immediately!",
    icon: "⚠️",
  },
  {
    title: "Why Time Matters",
    content: "When someone is having a stroke, every second counts! Brain cells die quickly without oxygen. Getting to the hospital within the first few hours can make a huge difference in recovery. This is why we say 'Time Lost is Brain Lost.'",
    icon: "⏰",
  },
  {
    title: "Stroke vs Seizure",
    content: "While both are serious, they're different:\n\nSTROKE: Usually no shaking, one-sided symptoms (face, arm), slurred speech, sudden vision problems\n\nSEIZURE: Body shaking/jerking, loss of consciousness, may foam at mouth, confusion afterward\n\nBoth need 911!",
    icon: "🔍",
  },
  {
    title: "What to Do",
    content: "1. Recognize the signs using BE FAST\n2. Call 911 immediately - don't wait!\n3. Note the time symptoms started\n4. Keep the person safe and comfortable\n5. Don't give them food or drink\n6. Stay with them until help arrives",
    icon: "📞",
  },
  {
    title: "Prevention Tips",
    content: "Help prevent strokes by:\n• Keeping a healthy diet\n• Exercising regularly\n• Not smoking\n• Managing blood pressure\n• Keeping walkways clear to prevent falls\n• Regular doctor checkups",
    icon: "💪",
  },
  {
    title: "You Can Save Lives!",
    content: "Now that you know BE FAST, you're a Stroke Superhero! Share what you've learned with family and friends. You could save someone's life by recognizing the signs and calling 911 quickly. Every hero makes a difference!",
    icon: "🦸",
  },
];

// Advanced Stroke Education Content
export interface AdvancedStrokeInfo {
  id: string;
  category: 'befast' | 'beyond' | 'differential' | 'posthospital' | 'prevention';
  title: string;
  content: string;
  icon: string;
  keyPoints?: string[];
  image?: any; // Medical reference image (requires local asset)
  imageCaption?: string; // Caption explaining the image
}

export const ADVANCED_STROKE_EDUCATION: AdvancedStrokeInfo[] = [
  // BE FAST Deep Dive
  {
    id: 'befast_balance',
    category: 'befast',
    title: 'B - Balance (In Depth)',
    content: 'Balance problems in stroke occur because the brain controls coordination. Look for sudden dizziness, vertigo (spinning sensation), or inability to walk normally. The person might lean to one side or feel like the room is moving.',
    icon: '⚖️',
    keyPoints: [
      'Sudden onset is key',
      'May feel room spinning',
      'Difficulty walking straight',
      'Different from normal dizziness',
    ],
  },
  {
    id: 'befast_eyes',
    category: 'befast',
    title: 'E - Eyes (In Depth)',
    content: 'Eye problems in stroke can include sudden vision loss in one or both eyes, double vision, or blind spots. The person might describe it as "like a curtain came down" or seeing everything doubled.',
    icon: '👁️',
    keyPoints: [
      'Sudden vision loss or dimming',
      'Double vision (diplopia)',
      'Loss of peripheral vision',
      'May affect one or both eyes',
    ],
  },
  {
    id: 'befast_face',
    category: 'befast',
    title: 'F - Face (In Depth)',
    content: 'Facial drooping happens when the brain loses control of facial muscles, usually on one side. When you ask the person to smile, one side of the mouth may not move or may droop down. One eye might not close completely.',
    icon: '😐',
    keyPoints: [
      'One-sided facial weakness',
      'Asymmetric smile',
      'May affect eye closure',
      'Can affect ability to show teeth',
    ],
  },
  {
    id: 'befast_arms',
    category: 'befast',
    title: 'A - Arms (In Depth)',
    content: 'Arm weakness or numbness is a classic stroke sign. Ask the person to raise both arms with eyes closed. In a stroke, one arm may drift downward or not move at all. They might also feel numbness or tingling.',
    icon: '💪',
    keyPoints: [
      'One arm drifts downward',
      'Weakness on one side',
      'May include numbness',
      'Can affect grip strength',
    ],
  },
  {
    id: 'befast_speech',
    category: 'befast',
    title: 'S - Speech (In Depth)',
    content: 'Speech problems in stroke include slurred speech (dysarthria), difficulty finding words, or saying wrong words. Ask them to repeat a simple sentence like "The sky is blue." Slurred or confused speech is a red flag.',
    icon: '💬',
    keyPoints: [
      'Slurred speech',
      'Wrong words (aphasia)',
      'Difficulty understanding',
      'Unable to repeat phrases',
    ],
  },
  {
    id: 'befast_time',
    category: 'befast',
    title: 'T - Time (The Critical Factor)',
    content: 'Time is THE most important factor in stroke treatment. Clot-busting medication (tPA) must be given within 3-4.5 hours. Thrombectomy procedures work best within 6-24 hours. Note when symptoms started!',
    icon: '⏱️',
    keyPoints: [
      'Call 911 immediately',
      'Note time symptoms began',
      'Don\'t drive to hospital',
      'Every minute matters',
    ],
    image: require('../../assets/medical/stroke_treatment_timeline.png'),
    imageCaption: 'Critical treatment windows: tPA (3-4.5 hours), Thrombectomy (6-24 hours)',
  },

  // Beyond BE FAST
  {
    id: 'beyond_brain_areas',
    category: 'beyond',
    title: 'Brain Areas & Stroke Symptoms',
    content: 'Different brain areas control different functions. FRONTAL LOBE (front): decision-making, speech production, movement control. PARIETAL LOBE (top): sensation, spatial awareness. TEMPORAL LOBE (sides): memory, understanding speech, hearing. OCCIPITAL LOBE (back): vision processing. CEREBELLUM (lower back): balance, coordination. BRAINSTEM (base): breathing, heart rate, swallowing. Where the stroke occurs determines which symptoms appear!',
    icon: '🧠',
    keyPoints: [
      'Stroke location = specific symptoms',
      'Left brain: right-side weakness, speech',
      'Right brain: left-side weakness, spatial',
      'Brainstem: balance, swallowing, vital functions',
    ],
    image: require('../../assets/medical/brain_anatomy_lobes.png'),
    imageCaption: 'Brain lobes and their functions - stroke location determines symptoms',
  },
  {
    id: 'beyond_types',
    category: 'beyond',
    title: 'Types of Strokes',
    content: 'There are two main types: ISCHEMIC (87% of strokes) - caused by a blood clot blocking a vessel; HEMORRHAGIC (13%) - caused by a blood vessel bursting. Both need immediate care but have different treatments.',
    icon: '🔬',
    keyPoints: [
      'Ischemic: blocked vessel',
      'Hemorrhagic: burst vessel',
      'CT scan determines type',
      'Treatment differs by type',
    ],
  },
  {
    id: 'beyond_tia',
    category: 'beyond',
    title: 'Mini-Stroke (TIA)',
    content: 'A Transient Ischemic Attack (TIA) is a "warning stroke" where symptoms resolve within 24 hours. Even if symptoms go away, call 911! TIAs are warnings - 1 in 3 people who have a TIA will have a major stroke within a year.',
    icon: '⚠️',
    keyPoints: [
      'Symptoms resolve quickly',
      'Still needs emergency care',
      'Warning of bigger stroke',
      'Treatable to prevent stroke',
    ],
  },
  {
    id: 'beyond_posterior',
    category: 'beyond',
    title: 'Posterior Circulation Strokes',
    content: 'These strokes affect the back of the brain and can cause symptoms not in BE FAST: severe sudden headache, nausea/vomiting, difficulty swallowing, hiccups, or feeling uncoordinated. Still call 911 for these!',
    icon: '🎯',
    keyPoints: [
      'Severe sudden headache',
      'Trouble swallowing',
      'Persistent hiccups',
      'Extreme dizziness/nausea',
    ],
  },
  {
    id: 'beyond_other_signs',
    category: 'beyond',
    title: 'Other Important Signs',
    content: 'Additional stroke symptoms include: sudden confusion, sudden severe headache with no known cause, sudden numbness (especially one side), and sudden trouble understanding others. Any SUDDEN neurological change needs 911.',
    icon: '🔔',
    keyPoints: [
      'Sudden confusion',
      'Worst headache of life',
      'One-sided numbness',
      'Sudden is the key word',
    ],
  },
  {
    id: 'beyond_lacunar',
    category: 'beyond',
    title: 'Lacunar Strokes (Small Vessel Strokes)',
    content: 'Lacunar strokes are small strokes caused by blockage of tiny blood vessels deep in the brain. They account for about 20% of all strokes. These strokes affect small areas but can cause significant symptoms: pure motor weakness (one side of body), pure sensory loss (numbness on one side), or combination syndromes. Often caused by chronic high blood pressure damaging small vessels over time. May have subtler symptoms than large vessel strokes but still need emergency treatment! Multiple lacunar strokes over time can lead to vascular dementia.',
    icon: '🔬',
    keyPoints: [
      'Small deep brain strokes',
      'Often from chronic high BP',
      'Pure motor or sensory symptoms',
      'Still need emergency care',
    ],
    image: require('../../assets/medical/lacunar_stroke_diagram.png'),
    imageCaption: 'Small penetrating arteries and lacunar infarcts in deep brain structures',
  },

  // Differential Diagnosis
  {
    id: 'diff_seizure',
    category: 'differential',
    title: 'Stroke vs Seizure',
    content: 'STROKE: One-sided weakness, no shaking, person stays conscious, gradual symptom onset. SEIZURE: Whole body shaking, loss of consciousness, tongue biting, confusion after, rhythmic jerking movements. Both need 911!',
    icon: '⚡',
    keyPoints: [
      'Seizures involve shaking',
      'Strokes cause weakness',
      'Seizures affect consciousness',
      'Both are emergencies',
    ],
  },
  {
    id: 'diff_migraine',
    category: 'differential',
    title: 'Stroke vs Migraine',
    content: 'STROKE: Sudden onset, weakness, face drooping. MIGRAINE: Gradual onset, visual aura, throbbing headache, nausea. However, complex migraines can mimic stroke! If unsure or new symptoms, call 911.',
    icon: '🤕',
    keyPoints: [
      'Migraines develop slowly',
      'Strokes are sudden',
      'Migraines have patterns',
      'When in doubt, call 911',
    ],
  },
  {
    id: 'diff_hemiplegic_migraine',
    category: 'differential',
    title: 'Hemiplegic Migraines - The Stroke Mimic',
    content: 'Hemiplegic migraines are RARE but can perfectly mimic stroke symptoms! They cause temporary one-sided weakness or paralysis (hemiplegia), numbness, speech problems, and vision changes - exactly like a stroke. Key differences: HEMIPLEGIC MIGRAINE usually has history of similar episodes, symptoms develop gradually over minutes (not suddenly), headache typically follows the weakness (though not always), symptoms fully resolve (usually within 24 hours, sometimes longer), family history often present (familial hemiplegic migraine), patient usually knows their pattern. CRITICAL: First episode or atypical presentation MUST be treated as stroke until proven otherwise! Even with known hemiplegic migraines, if symptoms are different, more severe, or don\'t resolve as expected, activate stroke protocol. Brain imaging is essential. For healthcare providers: Do NOT dismiss as "just a migraine" without proper evaluation. Better to treat as stroke and be wrong than miss a real stroke.',
    icon: '⚠️',
    keyPoints: [
      'Can perfectly mimic stroke symptoms',
      'Usually gradual onset (minutes not seconds)',
      'Often has history of similar episodes',
      'FIRST episode = treat as stroke!',
    ],
  },
  {
    id: 'diff_bells_palsy',
    category: 'differential',
    title: "Stroke vs Bell's Palsy - Critical Differences",
    content: "Understanding facial nerve innervation is KEY: The facial nerve (CN VII) controls facial muscles. UPPER face (forehead) gets signals from BOTH sides of brain, so a stroke affecting one brain side leaves forehead movement intact. LOWER face gets signals from only the OPPOSITE brain side. BELL'S PALSY: Affects the facial nerve itself (peripheral) - ENTIRE half of face paralyzed including forehead. Can't raise eyebrow, can't close eye, can't wrinkle forehead. NO other symptoms (no weakness elsewhere, speech OK, vision OK). STROKE: Affects brain (central) - LOWER face paralyzed but forehead SPARED. CAN raise eyebrow and wrinkle forehead. Usually has OTHER stroke symptoms (arm weakness, speech problems). PONTINE STROKE WARNING: Rarely, strokes in the pons (brainstem) can affect the facial nerve directly before it branches, mimicking Bell's palsy with complete facial paralysis. If ANY doubt or other symptoms present, treat as STROKE - activate stroke alert! Bell's palsy diagnosis should only be made after ruling out stroke. When in doubt, imaging is needed.",
    icon: '😔',
    keyPoints: [
      "Bell's palsy: ENTIRE face (forehead + lower)",
      'Stroke: Lower face only (forehead spared)',
      "Bell's palsy: NO other symptoms",
      'Pontine stroke can mimic Bell\'s - be cautious!',
    ],
    image: require('../../assets/medical/bells_palsy_comparison_detailed.png'),
    imageCaption: 'Central (stroke) vs Peripheral (Bell\'s Palsy) facial nerve lesions - notice forehead involvement',
  },
  {
    id: 'diff_hypoglycemia',
    category: 'differential',
    title: 'Stroke vs Low Blood Sugar',
    content: 'Low blood sugar (hypoglycemia) can cause confusion, sweating, shaking, and weakness - similar to stroke. Key difference: responds to sugar/food quickly. In diabetics, check blood sugar, but if no improvement in minutes, call 911.',
    icon: '🍬',
    keyPoints: [
      'Low sugar: sweating, hunger',
      'Improves with sugar/food',
      'Check blood sugar if possible',
      'No improvement = call 911',
    ],
  },
  {
    id: 'diff_vestibular',
    category: 'differential',
    title: 'Stroke vs Inner Ear Problems',
    content: 'Inner ear problems (vertigo) cause dizziness and balance issues but WITHOUT weakness, face drooping, or speech problems. If dizziness comes with ANY other stroke signs, call 911 immediately.',
    icon: '🌀',
    keyPoints: [
      'Vertigo: only dizziness',
      'Stroke: multiple symptoms',
      'Look for other signs',
      'Combined symptoms = 911',
    ],
  },

  // Post-Hospital Care
  {
    id: 'post_hospital_acute',
    category: 'posthospital',
    title: 'First Days After Stroke',
    content: 'After leaving the hospital: Follow ALL medication schedules exactly. Attend all follow-up appointments. Watch for new symptoms. Start prescribed rehabilitation immediately. Have emergency contacts ready. Keep a symptom diary.',
    icon: '🏥',
    keyPoints: [
      'Take meds as prescribed',
      'Attend all appointments',
      'Start rehab quickly',
      'Watch for new symptoms',
    ],
  },
  {
    id: 'post_hospital_medications',
    category: 'posthospital',
    title: 'Understanding Your Medications',
    content: 'Common stroke medications: tPA (clot-buster, emergency only, breaks up clots during acute stroke). ANTICOAGULANTS: Warfarin/Coumadin, DOACs (newer, faster-acting, less monitoring). ANTIPLATELETS: Aspirin, Plavix (clopidogrel) - make blood less sticky. STATINS: Lower cholesterol, reduce plaque buildup. BLOOD PRESSURE MEDS: Control #1 stroke risk factor. Never stop meds without asking doctor! Side effects? Call doctor, don\'t just quit.',
    icon: '💊',
    keyPoints: [
      'tPA emergency only, breaks clots',
      'Blood thinners prevent new clots',
      'Statins lower cholesterol',
      'BP meds reduce stroke risk',
    ],
  },
  {
    id: 'post_hospital_med_safety',
    category: 'posthospital',
    title: 'Medication Safety & Management',
    content: 'Anticoagulant safety: Watch for unusual bleeding, bruising. Avoid NSAIDs (ibuprofen) unless approved. Some foods affect warfarin (leafy greens - ask doctor). DOACs need kidney function monitoring. Organization tips: Use 7-day pill organizer, set phone alarms, keep list of all meds with doses, refill before running out, use same pharmacy, tell ALL doctors about ALL meds including vitamins/supplements.',
    icon: '📋',
    keyPoints: [
      'Watch for bleeding on blood thinners',
      'Tell all doctors ALL medications',
      'Use pill organizers',
      'Refill early, never run out',
    ],
  },
  {
    id: 'post_hospital_rehab',
    category: 'posthospital',
    title: 'Four Key Rehabilitation Areas',
    content: 'SPEECH THERAPY: Relearn speaking, help with swallowing difficulties (dysphagia), word-finding exercises, voice strengthening. COGNITIVE THERAPY: Regain thinking patterns, memory exercises, problem-solving, attention training. SENSORY SKILLS: Relearn temperature, pressure, pain recognition with occupational therapist, adapt to sensory changes. PHYSICAL THERAPY: Regain strength and balance, walking training, range of motion, adapt to limitations, fall prevention. Brain can rewire itself (neuroplasticity) - consistent practice is key!',
    icon: '🏋️',
    keyPoints: [
      'Speech: talking & swallowing',
      'Cognitive: thinking & memory',
      'Sensory: feeling & awareness',
      'Physical: movement & balance',
    ],
  },
  {
    id: 'post_hospital_lifestyle',
    category: 'posthospital',
    title: 'Heart-Healthy Eating After Stroke',
    content: 'HEART-HEALTHY FOODS: Fruits & vegetables (fresh, frozen, canned-no salt), whole grains (brown rice, whole wheat, oatmeal, quinoa), lean proteins (fish especially salmon/tuna, skinless chicken, beans, lentils), healthy fats (olive oil, avocado, nuts, seeds), low-fat dairy. LIMIT: Salt (<1500mg daily), saturated fats (red meat, butter, cheese), trans fats (fried foods, baked goods), added sugars, processed foods. Meal planning helps! Cook at home when possible.',
    icon: '🥗',
    keyPoints: [
      'Lots of fruits & vegetables',
      'Whole grains, not white/refined',
      'Fish twice weekly',
      'Limit salt, bad fats, sugar',
    ],
  },
  {
    id: 'post_hospital_stress',
    category: 'posthospital',
    title: 'Stress Management Techniques',
    content: 'DEEP BREATHING: 4-7-8 technique - breathe in 4 counts, hold 7, exhale 8. Calms nervous system. MEDITATION: Start with 5 minutes daily, focus on breath, guided apps available (Headspace, Calm). PROGRESSIVE MUSCLE RELAXATION: Tense then relax each muscle group, head to toe. MINDFULNESS: Stay present, notice sensations without judgment. GENTLE EXERCISE: Walking, tai chi, yoga (approved by doctor). HOBBIES: Puzzles, art, music, gardening. SOCIAL CONNECTION: Talk to friends, join groups. Chronic stress raises stroke risk - management is treatment!',
    icon: '🧘',
    keyPoints: [
      'Deep breathing exercises daily',
      'Try meditation apps',
      'Gentle exercise approved by doctor',
      'Stay socially connected',
    ],
  },
  {
    id: 'post_hospital_warning',
    category: 'posthospital',
    title: 'When to Return to ER',
    content: 'Return to ER immediately if: Any new stroke symptoms, symptoms suddenly worsen, severe headache, chest pain, difficulty breathing, uncontrollable bleeding, or severe side effects from medications. Better safe than sorry!',
    icon: '🚨',
    keyPoints: [
      'New stroke symptoms',
      'Sudden worsening',
      'Severe headache',
      'Don\'t hesitate to call',
    ],
  },

  // Preventing Rehospitalization
  {
    id: 'prevent_medication',
    category: 'prevention',
    title: 'Medication Adherence',
    content: 'Top reason for rehospitalization: not taking medications! Tips: Use pill organizers, set daily alarms, keep meds visible, refill before running out, tell doctor about side effects (don\'t just stop), use mail-order pharmacy for convenience.',
    icon: '📋',
    keyPoints: [
      'Never run out of meds',
      'Report side effects',
      'Use organization tools',
      'Refill early',
    ],
  },
  {
    id: 'prevent_monitoring',
    category: 'prevention',
    title: 'Home Monitoring',
    content: 'Check daily: Blood pressure (home monitor), weight, blood sugar if diabetic, symptoms. Keep a health journal. Know your target numbers. Report concerning changes to doctor between appointments.',
    icon: '📊',
    keyPoints: [
      'Monitor BP daily',
      'Track weight changes',
      'Keep health journal',
      'Know target numbers',
    ],
  },
  {
    id: 'prevent_appointments',
    category: 'prevention',
    title: 'Keep All Appointments',
    content: 'Don\'t skip follow-ups! These catch problems early. Bring: medication list, symptom diary, questions list, someone to take notes. Schedule transportation in advance. Ask for earliest appointment if concerning symptoms develop.',
    icon: '📅',
    keyPoints: [
      'Never skip appointments',
      'Bring med list',
      'Prepare questions',
      'Arrange transportation',
    ],
  },
  {
    id: 'prevent_risk_factors',
    category: 'prevention',
    title: 'Major Stroke Risk Factors',
    content: 'MEDICAL: High blood pressure (#1 risk!), high cholesterol, diabetes, heart disease (AFib, valve problems, enlarged chambers), previous stroke/TIA, sickle cell disease, blood clotting disorders, patent foramen ovale. LIFESTYLE: Smoking/tobacco, heavy alcohol use, physical inactivity, unhealthy diet (high salt, saturated/trans fats), excess weight. UNCHANGEABLE: Age (risk increases with age), family history, race (higher in African American, Alaska Native, American Indian), assigned female at birth. Focus on controlling what you CAN change!',
    icon: '🎯',
    keyPoints: [
      'High BP is #1 controllable risk',
      'Heart conditions need treatment',
      'Lifestyle changes make big impact',
      'Work with doctor on ALL risks',
    ],
  },
  {
    id: 'prevent_support',
    category: 'prevention',
    title: 'Building Support System',
    content: 'Recovery is easier with help! Identify: who can drive to appointments, who checks on you daily, who helps with medications, support groups (online/in-person), emergency contacts. Tell neighbors about your condition. Update emergency info.',
    icon: '🤝',
    keyPoints: [
      'Identify helpers',
      'Join support groups',
      'Update emergency contacts',
      'Tell neighbors',
    ],
  },
  {
    id: 'prevent_home_safety',
    category: 'prevention',
    title: 'Home Safety Modifications',
    content: 'Prevent falls: Remove tripping hazards, improve lighting, install grab bars in bathroom, use non-slip mats, keep walkways clear, move frequently used items within reach, consider medical alert system.',
    icon: '🏠',
    keyPoints: [
      'Remove trip hazards',
      'Install grab bars',
      'Improve lighting',
      'Consider alert system',
    ],
  },
  {
    id: 'prevent_household_adapt',
    category: 'prevention',
    title: 'Adapting Your Household',
    content: 'Room-by-room adaptations: BATHROOM - grab bars by toilet/shower, raised toilet seat, shower chair, non-slip mats. BEDROOM - move to main floor if possible, bed rails, clear path to bathroom. KITCHEN - frequently used items at waist height, lightweight dishes, one-handed tools. STAIRS - handrails both sides, contrasting tape on edges, good lighting. GENERAL - remove throw rugs, secure cords, widen doorways if needed, ramps for wheelchairs.',
    icon: '🛠️',
    keyPoints: [
      'Install bathroom safety equipment',
      'Rearrange for accessibility',
      'Use adaptive tools/devices',
      'Create clear pathways',
    ],
  },
  {
    id: 'prevent_communication',
    category: 'prevention',
    title: 'Communication After Stroke',
    content: 'If speech is affected (aphasia): Use communication boards with pictures, keep conversations simple, give time to respond, ask yes/no questions, use gestures/pointing, repeat important information, avoid correcting every mistake, stay patient and encouraging. Speech therapy helps! Technology options: speech-generating devices, tablet apps, picture boards. Family should learn communication strategies.',
    icon: '💬',
    keyPoints: [
      'Use visual aids',
      'Give time to respond',
      'Ask yes/no questions',
      'Consider technology aids',
    ],
  },
  {
    id: 'prevent_caregiver',
    category: 'prevention',
    title: 'For Caregivers: Taking Care of Yourself',
    content: 'Caregiver burnout is real! Self-care tips: Take breaks regularly, accept help from others, join caregiver support groups (online/local), see your own doctor, maintain hobbies, practice stress management, get adequate sleep, eat healthy, exercise. Remember: You can\'t pour from an empty cup. Taking care of yourself helps you care for your loved one better.',
    icon: '💆',
    keyPoints: [
      'Take regular breaks',
      'Join support groups',
      'Maintain your health',
      'Accept help from others',
    ],
  },
  {
    id: 'prevent_daily_routine',
    category: 'prevention',
    title: 'Establishing Daily Routines',
    content: 'Consistency helps recovery: Create medication schedule (use alarms), set meal times, schedule exercise/therapy time, plan social activities, maintain sleep routine. Use calendars/planners (visual or digital), prepare weekly pill organizers, plan meals in advance, schedule "rest periods" to prevent exhaustion. Routines provide structure and reduce stress for both patient and caregiver.',
    icon: '📆',
    keyPoints: [
      'Set consistent schedules',
      'Use organizational tools',
      'Balance activity with rest',
      'Plan ahead',
    ],
  },
  {
    id: 'prevent_mobility',
    category: 'prevention',
    title: 'Mobility & Transfer Safety',
    content: 'Safe transfers (bed to chair, etc.): Learn proper techniques from physical therapist, use assistive devices (walker, cane, wheelchair) correctly, never rush transfers, ensure stable surface before moving, ask for help with difficult transfers. Equipment: properly fitted walker/cane, wheelchair if needed, transfer board, lift equipment for severe weakness. Practice with therapist first!',
    icon: '🚶',
    keyPoints: [
      'Learn safe transfer techniques',
      'Use proper equipment',
      'Never rush movements',
      'Get professional training',
    ],
  },
  {
    id: 'prevent_emotional',
    category: 'prevention',
    title: 'Emotional & Mental Health',
    content: 'Post-stroke depression affects 30-50% of survivors. Watch for: persistent sadness, loss of interest in activities, sleep changes, appetite changes, fatigue, feelings of worthlessness. IMPORTANT: Depression slows physical recovery! Treatment works: counseling, support groups, medication if needed. Don\'t dismiss feelings as "just adjustment." Mental health is part of recovery. Encourage social connections and meaningful activities.',
    icon: '🧠',
    keyPoints: [
      'Watch for depression signs',
      'Seek counseling if needed',
      'Stay socially connected',
      'Mental health affects recovery',
    ],
  },
  {
    id: 'prevent_nutrition',
    category: 'prevention',
    title: 'Nutrition & Swallowing Safety',
    content: 'If swallowing is affected (dysphagia): Follow speech therapist recommendations for food textures, sit upright for meals and 30 minutes after, take small bites/sips, don\'t rush, avoid distractions during meals, some may need thickened liquids. Heart-healthy diet: low sodium (<1500mg/day), limit saturated fats, plenty of fruits/vegetables, whole grains, lean proteins. Meal planning makes adherence easier.',
    icon: '🍽️',
    keyPoints: [
      'Follow texture recommendations',
      'Sit upright when eating',
      'Heart-healthy choices',
      'Plan meals in advance',
    ],
  },
  {
    id: 'prevent_emergency_plan',
    category: 'prevention',
    title: 'Emergency Preparedness',
    content: 'Have a plan ready: Emergency contacts list visible (phone, fridge, wallet), medical information card with conditions/medications, medical alert bracelet/necklace, hospital go-bag with essentials, neighbor awareness of condition, backup caregiver identified, list of medications updated monthly, transportation plan for appointments. Practice what to do if symptoms return. Keep emergency supplies accessible.',
    icon: '🚨',
    keyPoints: [
      'Post emergency contacts visibly',
      'Wear medical ID',
      'Prepare hospital go-bag',
      'Tell neighbors about condition',
    ],
  },
];
