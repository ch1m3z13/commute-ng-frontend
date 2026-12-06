import type { CommuteShift } from '../lib/commuteShift';

/**
 * A saved place (as stored on the profile): an address plus its pre-geocoded
 * coordinates. Coords are prefilled alongside the text so no geocode
 * round-trip is needed when the saved value is used.
 */
export interface SavedPlace {
  addr: string;
  lat: number | null;
  lng: number | null;
}

export interface HomeOfficeState {
  home: SavedPlace;
  office: SavedPlace;
}

/** The route fields of a commute form — abstracted so the same rule works in
 *  every view regardless of internal names (pickup vs startPoint, etc.). */
export interface RouteFields {
  start: () => string;
  end: () => string;
  setStart: (addr: string, lat: number | null, lng: number | null) => void;
  setEnd: (addr: string, lat: number | null, lng: number | null) => void;
}

/**
 * Single source of truth for orienting a commute route to the commuter's saved
 * home and office, keyed by the commute shift (morning = home → office, evening
 * = office → home). Every view that auto-populates or swaps the route uses this
 * so the "swap only untouched home/office fields" rule — never clobbering custom
 * input — lives in exactly one place.
 */
export function useHomeOffice(saved: () => HomeOfficeState, fields: RouteFields) {
  /** Home/office start & end for a shift. */
  function placesFor(shift: CommuteShift): { start: SavedPlace; end: SavedPlace } {
    const state = saved();
    return shift === 'evening'
      ? { start: state.office, end: state.home }
      : { start: state.home, end: state.office };
  }

  /** True when the current route fields still match the given shift's home/office
   *  orientation (i.e. both ends are an untouched saved value). */
  function matchesOrientation(shift: CommuteShift): boolean {
    const { start, end } = placesFor(shift);
    return (
      !!start.addr &&
      !!end.addr &&
      fields.start() === start.addr &&
      fields.end() === end.addr
    );
  }

  /** Apply a shift's home/office orientation to the route fields (with coords). */
  function applyOrientation(shift: CommuteShift): void {
    const { start, end } = placesFor(shift);
    if (start.addr) {
      fields.setStart(start.addr, start.lat, start.lng);
    }
    if (end.addr) {
      fields.setEnd(end.addr, end.lat, end.lng);
    }
  }

  /** Only fill fields that are still empty, honouring the given orientation. */
  function prefillEmpty(shift: CommuteShift): void {
    const { start, end } = placesFor(shift);
    if (!fields.start() && start.addr) {
      fields.setStart(start.addr, start.lat, start.lng);
    }
    if (!fields.end() && end.addr) {
      fields.setEnd(end.addr, end.lat, end.lng);
    }
  }

  /** After a shift toggle: swap home ↔ office, but only while the fields still
   *  hold the previous orientation (never clobbering custom input). */
  function reorderAfterShift(shift: CommuteShift): void {
    const previous: CommuteShift = shift === 'evening' ? 'morning' : 'evening';
    if (matchesOrientation(previous)) {
      applyOrientation(shift);
    }
  }

  return { placesFor, matchesOrientation, applyOrientation, prefillEmpty, reorderAfterShift };
}
