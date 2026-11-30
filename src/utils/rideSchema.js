import { hhmm, nowMinutes, plural, todayISO } from './helpers';
import { dateNotInPast, intBetween, minLength, required, validTime } from './validation';

export function rideSchema(minSeats) {
  return {
    trip: [],
    origin: [required('Leaving from'), minLength(3, 'Enter at least 3 characters.')],
    dest: [required('Going to'), minLength(3, 'Enter at least 3 characters.')],
    time: [
      required('Departure time'),
      validTime,
      (v, all) => {
        const m = hhmm(v);
        if (all.trip === 'evening') return m >= 720 ? '' : 'An evening ride must leave at or after 12:00 PM.';
        return m < 720 ? '' : 'A morning ride must leave before 12:00 PM.';
      },
      (v, all) =>
        all.date === todayISO() && hhmm(v) <= nowMinutes() ? 'That time has already passed today.' : ''
    ],
    returnTime: [
      (v, all) =>
        all.trip !== 'round'
          ? ''
          : validTime(v) || (hhmm(v) >= 720 ? '' : 'The evening return must be at or after 12:00 PM.')
    ],
    date: [required('Departure date'), dateNotInPast('Departure date')],
    model: [required('Vehicle model & plate'), minLength(3, 'Enter the vehicle model and plate.')],
    seats: [
      required('Available seats'),
      intBetween(1, 6, 'Seats'),
      (v) =>
        parseInt(v, 10) < minSeats
          ? 'Seats cannot be lower than the ' + plural(minSeats, 'confirmed passenger') + ' already booked.'
          : ''
    ],
    price: [
      required('Price per seat'),
      (v, all) => intBetween(20, all.trip === 'round' ? 300 : 150, 'Price')(v)
    ]
  };
}
