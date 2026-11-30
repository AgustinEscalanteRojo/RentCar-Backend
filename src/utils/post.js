import { badRequest } from './errors.js'

const WEEK_DAYS = {
  MONDAY: 'Monday',
  TUESDAY: 'Tuesday',
  WEDNESDAY: 'Wednesday',
  THURSDAY: 'Thursday',
  FRIDAY: 'Friday',
  SATURDAY: 'Saturday',
  SUNDAY: 'Sunday',
}

/**
 * @param {Array<string>} availableTimes
 */
export const validatePostAvailableTimesData = (availableTimes) => {
  if (!availableTimes) {
    throw badRequest('Missing required fields from available time data')
  }

  if (!Array.isArray(availableTimes)) {
    throw badRequest('availableTimes must be a list of week days')
  }

  const validDays = Object.values(WEEK_DAYS)
  for (const weekDay of availableTimes) {
    if (!validDays.includes(weekDay)) {
      throw badRequest(`Invalid ${weekDay} week day`)
    }
  }
}
