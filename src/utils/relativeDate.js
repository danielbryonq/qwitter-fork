import { formatDistance } from 'date-fns'

/**
 * Returns a human-readable relative distance string between
 * the given timestamp (ms since epoch) and right now.
 *
 * @param {number} value - Unix timestamp in milliseconds
 * @returns {string}  e.g. "less than a minute", "about 2 hours"
 */
export default function relativeDate(value) {
  return formatDistance(value, new Date())
}
