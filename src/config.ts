// Everything you might want to tweak lives here.
// Point values, rewards and cards come straight from the brief.

export type ActionId = 'outOfBed' | 'dressed' | 'leftHouse' | 'homeWorkout' | 'gym' | 'applied'

export interface ActionDef {
  id: ActionId
  label: string
  emoji: string
  /** Feet climbed each time it's logged. */
  feet: number
  /** How many times it can count per day. */
  perDay: number
  /** daily = any day; nonGym = hidden once you've checked in at the gym today. */
  when: 'daily' | 'nonGym' | 'gym'
  /** Warm lines shown after logging. One is picked at random. */
  cheers: string[]
}

/** Summit height = weeks until the trip × this. */
export const FEET_PER_WEEK = 450

/** Extra feet added to "Left the house" on a cold day (under 50°F). */
export const COLD_BONUS = 10

export const DEFAULT_WAKE_TIME = '09:00'
export const WEEKLY_GYM_GOAL = 3

export const ACTIONS: ActionDef[] = [
  {
    id: 'outOfBed',
    label: 'Out of bed',
    emoji: '🛏️',
    feet: 5,
    perDay: 1,
    when: 'daily',
    cheers: ["You're up. That's the first step.", 'Feet on the floor. Nice.', 'Morning, climber.'],
  },
  {
    id: 'dressed',
    label: 'Got dressed',
    emoji: '🧣',
    feet: 10,
    perDay: 1,
    when: 'daily',
    cheers: ['You got dressed. That counts.', 'Layered up and ready.', 'Looking trail-ready.'],
  },
  {
    id: 'leftHouse',
    label: 'Left the house',
    emoji: '🚪',
    feet: 20,
    perDay: 1,
    when: 'daily',
    cheers: ['Fresh powder ahead.', 'Out the door. The hardest part is done.', 'Fresh air, fresh feet.'],
  },
  {
    id: 'homeWorkout',
    label: 'Home workout or walk',
    emoji: '🚶‍♀️',
    feet: 25,
    perDay: 1,
    when: 'nonGym',
    cheers: ['Moving at home still climbs.', 'Fifteen minutes well spent.', 'Legs getting slope-ready.'],
  },
  {
    id: 'gym',
    label: 'Checked in at the gym',
    emoji: '🏋️',
    feet: 50,
    perDay: 1,
    when: 'gym',
    cheers: ['Gym check-in! Big jump up the mountain.', 'You showed up. Huge.', 'Powder day energy.'],
  },
  {
    id: 'applied',
    label: 'Applied to a job',
    emoji: '📨',
    feet: 10,
    perDay: 3,
    when: 'daily',
    cheers: ['Application sent. Look at you go.', 'One more door knocked on.', 'Sent! Proud of you.'],
  },
]

// ---- Coming in Version 2 (kept here so all the numbers live in one place) ----

/** Feet for finishing the card's "after" activity. */
export const AFTER_ACTIVITY_FEET = 15

export interface Reward {
  id: string
  name: string
  gymSessions: number | 'summit'
  reward: string
}

export const REWARDS: Reward[] = [
  { id: 'base', name: 'Base camp', gymSessions: 1, reward: 'Egg tarts at Yummy Bakery' },
  { id: 'lift', name: 'First lift', gymSessions: 5, reward: 'Ube salt bread at Paper Son Coffee' },
  { id: 'lodge', name: 'Mid-mountain lodge', gymSessions: 10, reward: 'New goggles, beanie or hand warmers for the trip' },
  { id: 'summit', name: 'Summit', gymSessions: 'summit', reward: 'A bigger treat chosen in settings' },
]

export interface Card {
  id: string
  name: string
  activity: string
  note?: string
}

export const CARDS: Card[] = [
  { id: 'work', name: 'Work session', activity: 'Latte at Painted Leopard Coffee or Foundation Cafe + 3 job applications', note: 'Both close by mid-afternoon' },
  { id: 'chinatown', name: 'Chinatown treat', activity: 'Egg tarts at Yummy Bakery, or coffee crunch cake at Eastern Bakery', note: 'Eastern Bakery: 11am–4pm, cash or Zelle' },
  { id: 'union', name: 'Union Square browse', activity: 'Window-shop, holiday windows, Sephora run' },
  { id: 'embarcadero', name: 'Embarcadero walk', activity: 'Walk to the Ferry Building and along the water', note: 'Sunny days; counts as bonus cardio' },
  { id: 'yarn', name: 'Yarn stop', activity: 'Browse yarn at ImagiKnit', note: 'Supplies for the next knitting project' },
  { id: 'grab', name: 'Grab-and-go', activity: 'Horchata cold brew at Coffee Bar', note: 'For days you just want to head home' },
  { id: 'wild', name: 'Wild card', activity: 'Your choice, no rules' },
]
