/**
 * The muscle anatomy guide — every major trainable muscle, in plain language:
 * what it is, what it does for you, how to train it, and how it recovers.
 * Powers the Learn → Anatomy screen.
 */
export interface MuscleInfo {
  name: string;
  region: 'Chest' | 'Back' | 'Shoulders' | 'Arms' | 'Legs' | 'Core';
  /** One-line "where it is / what it is". */
  whatItIs: string;
  /** What it does for your body and movement. */
  whatItDoes: string;
  /** How to train it — cues + example exercises from the catalogue. */
  howToTrain: string;
  /** Recovery guidance. */
  recovery: string;
}

export const ANATOMY_REGIONS = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Core'] as const;

export const anatomy: MuscleInfo[] = [
  // ── Chest ──────────────────────────────────────────────────────────────
  {
    name: 'Upper Chest (Clavicular Pecs)',
    region: 'Chest',
    whatItIs: 'The upper fibres of the pectoralis major, running from the collarbone across to the upper arm.',
    whatItDoes: 'Drives pressing on an incline and fills out the top of the chest — the part that makes a physique look full in a shirt.',
    howToTrain: 'Incline pressing hits it best: Incline Barbell Press, Incline Dumbbell Press. Press to the upper chest and control the stretch.',
    recovery: 'A big muscle — give it ~48h before heavy pressing again.',
  },
  {
    name: 'Mid & Lower Chest (Sternal Pecs)',
    region: 'Chest',
    whatItIs: 'The large fan of the pectoralis major across the breastbone.',
    whatItDoes: 'The main engine of every press and push — horizontal pushing power and overall chest size.',
    howToTrain: 'Flat and decline pressing plus flyes: Barbell Bench Press, Flat Dumbbell Press, Dumbbell Flye, Cable Crossover, Push-up. A deep stretch under load drives growth.',
    recovery: '~48h. Pressing also taxes the triceps and front delts, so plan around them.',
  },
  // ── Back ───────────────────────────────────────────────────────────────
  {
    name: 'Lats (Latissimus Dorsi)',
    region: 'Back',
    whatItIs: 'The large wing-shaped muscles down the sides of your back.',
    whatItDoes: 'Pull your arms down and back, and create the V-taper that makes the waist look smaller.',
    howToTrain: 'Vertical and horizontal pulls: Pull-up, Lat Pulldown, Straight-arm Pulldown, Bent-over Row, Single-arm Dumbbell Row. Think elbows-to-pockets and squeeze.',
    recovery: '~48h. Strong lats also protect your spine in nearly every other lift.',
  },
  {
    name: 'Traps (Trapezius)',
    region: 'Back',
    whatItIs: 'The diamond-shaped muscle from your neck across the shoulders and down the mid-back (upper, mid, lower).',
    whatItDoes: 'Shrug and stabilise the shoulder blades; the upper traps build that powerful neck-to-shoulder line.',
    howToTrain: 'Upper: Dumbbell Shrug, Upright Row. Mid/lower: Face Pull and rows. Pause and squeeze at the top.',
    recovery: '~48h; the upper traps tolerate frequent work.',
  },
  {
    name: 'Rhomboids & Mid-back',
    region: 'Back',
    whatItIs: 'The muscles between the shoulder blades, under the traps.',
    whatItDoes: 'Retract the shoulder blades — the key to good posture and a thick-looking back.',
    howToTrain: 'Rowing with a squeeze: Seated Cable Row, Bent-over Row, T-Bar Row, Face Pull. Pull the blades together, not just the arms.',
    recovery: '~48h. Trained well, they undo a lot of desk-posture slump.',
  },
  {
    name: 'Lower Back (Erector Spinae)',
    region: 'Back',
    whatItIs: 'The columns of muscle running either side of your spine.',
    whatItDoes: 'Keep the spine extended and braced — your foundation for every heavy lift and a healthy back.',
    howToTrain: 'Hinging and holds: Deadlift, Good Morning, back extensions. Keep a flat, braced back — never round under load.',
    recovery: '48–72h — it fatigues with all heavy lifting, so don\'t hammer it daily.',
  },
  // ── Shoulders ──────────────────────────────────────────────────────────
  {
    name: 'Front Delts (Anterior)',
    region: 'Shoulders',
    whatItIs: 'The front heads of the shoulder muscle.',
    whatItDoes: 'Raise the arm forward and assist every press — they make the shoulder look full from the front.',
    howToTrain: 'Pressing + front raises: Overhead Press, Dumbbell Shoulder Press, Front Raise. They already get heavy work on chest day.',
    recovery: '~36h — small and quick to recover, but easy to overwork alongside chest.',
  },
  {
    name: 'Side Delts (Lateral)',
    region: 'Shoulders',
    whatItIs: 'The middle heads of the shoulder, on the outside of the arm.',
    whatItDoes: 'Lift the arm out to the side — they create shoulder width and that capped, broad look.',
    howToTrain: 'Raises, lots of them: Lateral Raise, Cable Lateral Raise, Upright Row. High reps, controlled, no swinging.',
    recovery: '~36h; respond well to frequent, high-rep volume.',
  },
  {
    name: 'Rear Delts (Posterior)',
    region: 'Shoulders',
    whatItIs: 'The back heads of the shoulder.',
    whatItDoes: 'Pull the arm back and keep the shoulders healthy and balanced — the most-neglected delt.',
    howToTrain: 'Reverse Flye, Face Pull, and rowing. Light weight, strict form, squeeze the back of the shoulder.',
    recovery: '~36h. Train them or risk rounded, forward shoulders.',
  },
  // ── Arms ───────────────────────────────────────────────────────────────
  {
    name: 'Biceps',
    region: 'Arms',
    whatItIs: 'The two-headed muscle on the front of the upper arm.',
    whatItDoes: 'Bend the elbow and turn the palm up — the muscle everyone asks to see.',
    howToTrain: 'Curls with control: Barbell Curl, Dumbbell Bicep Curl, Hammer Curl, Preacher Curl. Slow the lowering — that\'s where growth lives.',
    recovery: '~36h. They also get worked on every back/pull day.',
  },
  {
    name: 'Triceps',
    region: 'Arms',
    whatItIs: 'The three-headed muscle on the back of the upper arm.',
    whatItDoes: 'Straighten the elbow and lock out every press — two-thirds of your arm size.',
    howToTrain: 'Extensions + pressing: Tricep Pushdown, Overhead Tricep Extension, Skullcrusher, Close-grip Bench Press, Tricep Dip. Full lockout each rep.',
    recovery: '~36h. Hidden volume on every pressing day, so don\'t overdo isolation.',
  },
  {
    name: 'Forearms',
    region: 'Arms',
    whatItIs: 'The muscles of the lower arm that control the wrist and grip.',
    whatItDoes: 'Grip strength for every pull and carry — and the finished, capable look of a trained arm.',
    howToTrain: 'Direct grip work: Wrist Curl, Reverse Wrist Curl, Hammer Curl, Farmer\'s Carry. They also build from heavy holds.',
    recovery: '~24h — they work all day and recover fast; train them often.',
  },
  // ── Legs ───────────────────────────────────────────────────────────────
  {
    name: 'Quads',
    region: 'Legs',
    whatItIs: 'The four muscles on the front of the thigh.',
    whatItDoes: 'Straighten the knee — raw leg drive for squatting, sprinting, and climbing the Kampala hills.',
    howToTrain: 'Squats and presses: Barbell Back Squat, Front Squat, Leg Press, Hack Squat, Leg Extension, Bulgarian Split Squat.',
    recovery: '48–72h. The body\'s biggest engine — training legs spikes whole-body growth, but expect real soreness.',
  },
  {
    name: 'Hamstrings',
    region: 'Legs',
    whatItIs: 'The muscles on the back of the thigh.',
    whatItDoes: 'Bend the knee and extend the hip — speed, and the strength behind every deadlift and sprint.',
    howToTrain: 'Hinges + curls: Romanian Deadlift, Stiff-leg Deadlift, Lying Leg Curl, Seated Leg Curl, Good Morning.',
    recovery: 'A full 72h before heavy again — they stretch under load and tear (and grow) more than most.',
  },
  {
    name: 'Glutes',
    region: 'Legs',
    whatItIs: 'The large muscles of the hips and seat.',
    whatItDoes: 'Extend the hip — power for every jump, sprint, and heavy pick-up, and a strong athletic base.',
    howToTrain: 'Hip drive: Hip Thrust, Glute Bridge, Sumo Deadlift, Bulgarian Split Squat, Cable Glute Kickback. Squeeze hard at the top.',
    recovery: '48–72h. Strong and stubborn — they handle heavy loads and need a real squeeze to grow.',
  },
  {
    name: 'Calves',
    region: 'Legs',
    whatItIs: 'The muscles on the back of the lower leg.',
    whatItDoes: 'Point the foot and drive the ankle — that finished-physique look and explosive push-off.',
    howToTrain: 'Full-range raises: Standing Calf Raise, Seated Calf Raise. High reps and a deep stretch at the bottom.',
    recovery: '~24h — they work all day walking, recover fast, and need high volume to convince.',
  },
  // ── Core ───────────────────────────────────────────────────────────────
  {
    name: 'Abs (Rectus Abdominis)',
    region: 'Core',
    whatItIs: 'The front sheet of abdominal muscle — the "six-pack".',
    whatItDoes: 'Flex the spine and brace the trunk — they transfer power and protect the lower back.',
    howToTrain: 'Flexion + holds: Crunch, Cable Crunch, Hanging Leg Raise, Plank. Visible abs are mostly built in the kitchen, though.',
    recovery: '~24h — core endurance recovers fast and can be trained near-daily.',
  },
  {
    name: 'Obliques',
    region: 'Core',
    whatItIs: 'The muscles on the sides of your waist.',
    whatItDoes: 'Rotate and side-bend the trunk, and resist twisting — power for sport and a tighter waist.',
    howToTrain: 'Rotation + anti-rotation: Russian Twist, Bicycle Crunch, Farmer\'s Carry. Controlled rotation beats fast flailing.',
    recovery: '~24h. Don\'t chase heavy weighted side-bends if you want a tight waist.',
  },
];
