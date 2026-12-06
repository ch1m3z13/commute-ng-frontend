export type CommuteShift = 'morning' | 'evening';

/**
 * Derive the commute orientation automatically from the time of day.
 * Before noon → "morning" (home → office); from noon onward → "evening"
 * (office → home). Single tunable boundary for a neat product knob.
 */
export function commuteShiftForTime(now: Date = new Date()): CommuteShift {
  const BOUNDARY_HOUR = 12; // 12:00 local — adjust as the product evolves.
  return now.getHours() < BOUNDARY_HOUR ? 'morning' : 'evening';
}

/** True when a commute departs in the morning leg. */
export function isMorning(shift: CommuteShift): boolean {
  return shift !== 'evening';
}
