import type { AppState, DayPlan, Exercise } from '../types'

export const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
// Display order: Monday first, Sunday last.
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0]

export const CATEGORIES = [
  'Lower Body',
  'Upper Body',
  'Recovery & Stretching',
  'Full Body',
  'Mobility & Flexibility',
  'Light Activity',
  'Rest Day',
]

// Make a unique id for new exercises and habits.
let counter = 0
export function newId(): string {
  counter += 1
  return `id${Date.now().toString(36)}${counter}`
}

function ex(
  name: string,
  muscle: string,
  sets: number,
  reps: string,
  rest: number,
  tip: string,
  icon: string,
): Exercise {
  return { id: newId(), name, muscle, sets, reps, rest, tip, icon }
}

function buildSchedule(): Record<number, DayPlan> {
  return {
    1: {
      cat: 'Lower Body',
      ex: [
        ex('Bodyweight Squat', 'Quads, glutes', 3, '12', 45, 'Feet shoulder-width, sit back and down, chest up.', '🦵'),
        ex('Glute Bridge', 'Glutes, hamstrings', 3, '15', 45, 'Lie on your back, drive hips up, squeeze at the top.', '🌉'),
        ex('Reverse Lunge', 'Quads, glutes', 3, '10 each', 60, 'Step back, lower the knee toward the floor, push through the front heel.', '🚶'),
        ex('Calf Raise', 'Calves', 3, '15', 30, 'Rise onto toes slowly, pause, lower with control.', '🦶'),
        ex('Wall Sit', 'Quads', 3, '30 sec', 45, 'Back flat on the wall, thighs parallel to the floor.', '🧱'),
      ],
    },
    2: {
      cat: 'Upper Body',
      ex: [
        ex('Knee Push-up', 'Chest, triceps', 3, '10', 60, 'Hands under shoulders, body straight from knees to head.', '💪'),
        ex('Superman Hold', 'Back, glutes', 3, '20 sec', 45, 'Lie face down, lift arms and legs, breathe steadily.', '🦸'),
        ex('Chair Tricep Dip', 'Triceps', 3, '10', 60, 'Hands on a sturdy chair, lower elbows straight back.', '🪑'),
        ex('Shoulder Tap Plank', 'Core, shoulders', 3, '12', 45, 'Keep hips still while tapping each shoulder.', '🧘'),
        ex('Forearm Plank', 'Core', 3, '30 sec', 45, 'Straight line from head to heels, brace your core.', '📏'),
      ],
    },
    3: {
      cat: 'Recovery & Stretching',
      ex: [
        ex('Cat-Cow', 'Spine', 2, '10', 20, 'Alternate arching and rounding your back with your breath.', '🐈'),
        ex('Child’s Pose', 'Back, hips', 2, '30 sec', 15, 'Sit hips back toward heels, arms reaching forward.', '🧎'),
        ex('Hamstring Stretch', 'Hamstrings', 2, '30 sec', 15, 'Straight leg out, hinge from the hips.', '🧘'),
        ex('Hip Flexor Stretch', 'Hips', 2, '30 sec', 15, 'Half-kneeling, tuck the pelvis and lean forward gently.', '🌿'),
      ],
    },
    4: {
      cat: 'Full Body',
      ex: [
        ex('Bodyweight Squat', 'Legs', 3, '12', 45, 'Chest up, knees track over toes.', '🦵'),
        ex('Push-up (or Knee)', 'Chest, arms', 3, '8', 60, 'Lower with control, press back up.', '💪'),
        ex('Glute Bridge', 'Glutes', 3, '15', 45, 'Squeeze at the top for one second.', '🌉'),
        ex('Mountain Climbers', 'Core, cardio', 3, '20', 45, 'Drive knees alternately, keep hips low.', '⛰️'),
        ex('Forearm Plank', 'Core', 3, '30 sec', 45, 'Do not let your hips sag.', '📏'),
      ],
    },
    5: {
      cat: 'Mobility & Flexibility',
      ex: [
        ex('Hip Circles', 'Hips', 2, '10 each', 15, 'Slow, wide circles with control.', '⭕'),
        ex('Thread the Needle', 'Upper back', 2, '8 each', 15, 'From all fours, slide one arm under your body.', '🧵'),
        ex('World’s Greatest Stretch', 'Hips, spine', 2, '5 each', 20, 'Lunge, rotate, reach to the sky.', '🌍'),
        ex('Shoulder Rolls', 'Shoulders', 2, '15', 10, 'Big backward circles, relax your neck.', '🔄'),
      ],
    },
    6: {
      cat: 'Light Activity',
      ex: [ex('Brisk Walk', 'Full body', 1, '20 min', 0, 'Comfortable pace, you should still be able to talk.', '🚶')],
    },
    0: { cat: 'Rest Day', ex: [] },
  }
}

// A brand-new app state, used on first launch and after a full reset.
export function createDefaultState(): AppState {
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  return {
    name: '',
    goal: 2500,
    theme: prefersDark ? 'dark' : 'light',
    schedule: buildSchedule(),
    done: {},
    prog: {},
    habits: [
      { id: 'h1', name: 'Complete today’s workout', auto: 'workout' },
      { id: 'h2', name: 'Stretching' },
      { id: 'h3', name: 'Drink enough water', auto: 'water' },
      { id: 'h4', name: 'Consistent sleep schedule' },
    ],
    log: {},
    water: {},
  }
}