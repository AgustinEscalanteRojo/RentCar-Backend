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

export const MAX_IMAGES = 6

/**
 * Valida y limpia la lista de fotos: solo URLs http(s), máximo MAX_IMAGES
 * @param {Array<string>} images
 * @returns {Array<string>}
 */
export const validatePostImages = (images) => {
  if (!Array.isArray(images)) {
    throw badRequest('images must be a list of URLs')
  }

  const cleaned = images.map((url) => String(url).trim()).filter(Boolean)

  if (cleaned.length > MAX_IMAGES) {
    throw badRequest(`You can add up to ${MAX_IMAGES} images`)
  }

  for (const url of cleaned) {
    let parsed
    try {
      parsed = new URL(url)
    } catch {
      throw badRequest(`Invalid image URL: ${url}`)
    }
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      throw badRequest(`Invalid image URL: ${url}`)
    }
  }

  return cleaned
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
