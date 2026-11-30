import User from '../models/user.js'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { isValid } from 'date-fns'
import { badRequest, conflict, unauthorized } from '../utils/errors.js'

const TOKEN_EXPIRATION = '7d'

const createToken = (user) =>
  jwt.sign({ email: user.email, id: user._id }, process.env.TOKEN_SECRET, {
    expiresIn: TOKEN_EXPIRATION,
  })

/**
 * @param {string} email
 * @param {string} password
 * @param {string} firstName
 * @param {string} lastName
 * @param {string} dateOfBirth
 * @param {number} phone
 * @param {string} document
 * @param {'seller' | 'customer'} rol
 * @return {Promise<string>}
 */

export const signup = async ({
  email,
  password,
  firstName,
  lastName,
  dateOfBirth,
  phone,
  document,
  rol,
} = {}) => {
  if (!email || !password || !rol) {
    throw badRequest('Miss some fields')
  }

  const normalizedEmail = String(email).trim().toLowerCase()

  // Verificar si ya existe un usuario con el mismo correo electrónico
  const hasUser = await User.findOne({ email: normalizedEmail })
  if (hasUser) {
    throw conflict('Email is used')
  }

  if (String(password).length < 4) {
    throw badRequest('Password must be 4 characters or longer')
  }

  if (firstName && firstName.length < 3) {
    throw badRequest('First name must be 3 characters or longer')
  }

  if (lastName && lastName.length < 3) {
    throw badRequest('Last name must be 3 characters or longer')
  }

  // La fecha llega como texto ("1990-05-01"): hay que convertirla a Date antes de validarla
  const parsedDateOfBirth = dateOfBirth ? new Date(dateOfBirth) : undefined
  if (parsedDateOfBirth && !isValid(parsedDateOfBirth)) {
    throw badRequest('Your birthdate is invalid')
  }

  // Se acepta número o texto solo con dígitos ("600123123")
  let parsedPhone
  if (phone !== undefined && phone !== null && phone !== '') {
    if (!/^\d+$/.test(String(phone))) {
      throw badRequest('Phone must only contain numbers')
    }
    parsedPhone = Number(phone)
  }

  if (document && typeof document !== 'string') {
    throw badRequest('Document must be composed of numbers and letters')
  }

  const validRoles = ['seller', 'customer']
  if (!validRoles.includes(rol)) {
    throw badRequest(`Your role must be one of the following: ${validRoles}`)
  }

  // bcrypt genera el salt y lo guarda dentro del propio hash
  const hashedPassword = await bcrypt.hash(String(password), 10)

  const user = new User({
    email: normalizedEmail,
    password: hashedPassword,
    firstName,
    lastName,
    dateOfBirth: parsedDateOfBirth,
    phone: parsedPhone,
    document,
    rol,
  })

  await user.save()

  return createToken(user)
}

/**
 * @param {string} email
 * @param {string} password
 * @return {Promise<string>}
 */

export const login = async ({ email, password } = {}) => {
  if (!email || !password) {
    throw badRequest('Miss some fields')
  }

  // La contraseña está oculta por defecto en el modelo: hay que pedirla explícitamente
  const user = await User.findOne({
    email: String(email).trim().toLowerCase(),
  }).select('+password')

  // Mismo mensaje para email y contraseña: no revela qué emails están registrados
  if (!user) {
    throw unauthorized('Invalid email or password')
  }

  const matchedPassword = await bcrypt.compare(String(password), user.password)

  if (!matchedPassword) {
    throw unauthorized('Invalid email or password')
  }

  return createToken(user)
}
