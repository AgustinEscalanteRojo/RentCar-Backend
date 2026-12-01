import jwt from 'jsonwebtoken'
import User from '../models/user.js'

const publicUrls = ['/', '/health', '/auth/login', '/auth/signup']

//  * Middleware para asegurar la autenticación del usuario.

export const ensureAuthenticated = async (request, response, next) => {
  if (publicUrls.includes(request.path)) {
    return next()
  }

  const authorization = request.headers.authorization

  // El listado de vehículos es público: si no hay token se sigue como visitante
  const isPublicList = request.method === 'GET' && request.path === '/posts'
  if (!authorization && isPublicList) {
    return next()
  }

  if (!authorization) {
    return response.status(401).send({
      message: 'You are not authenticated',
    })
  }

  const token = authorization.split(' ')[1]

  if (!token) {
    return response.status(401).send({
      message: 'You are not authenticated (token)',
    })
  }

  // jwt.verify comprueba la firma: un token falsificado o manipulado se rechaza
  let payload
  try {
    payload = jwt.verify(token, process.env.TOKEN_SECRET, {
      algorithms: ['HS256'],
    })
  } catch {
    return response.status(401).send({ message: 'Wrong token' })
  }

  if (!payload || !payload.id) {
    return response.status(401).send({
      message: 'Wrong token',
    })
  }

  try {
    const user = await User.findOne({
      _id: payload.id,
    })

    if (!user) {
      return response.status(401).send({ message: 'Wrong token' })
    }

    request.user = user
    next()
  } catch (error) {
    next(error)
  }
}
