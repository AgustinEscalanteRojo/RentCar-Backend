// Error con código HTTP asociado (400, 401, 403, 404...)
export class HttpError extends Error {
  /**
   * @param {number} status
   * @param {string} message
   */
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export const badRequest = (message) => new HttpError(400, message)
export const unauthorized = (message) => new HttpError(401, message)
export const forbidden = (message) => new HttpError(403, message)
export const notFound = (message) => new HttpError(404, message)
export const conflict = (message) => new HttpError(409, message)

/**
 * Envía la respuesta de error adecuada sin filtrar detalles internos.
 * @param {import('express').Response} response
 * @param {Error} error
 */
export const sendError = (response, error) => {
  if (error instanceof HttpError) {
    return response.status(error.status).json(error.message)
  }

  // ID con formato inválido (p. ej. /posts/abc)
  if (error?.name === 'CastError') {
    return response.status(400).json('Invalid id')
  }

  // Error de validación de Mongoose
  if (error?.name === 'ValidationError') {
    return response.status(400).json(error.message)
  }

  console.error(error)
  return response.status(500).json('Something has gone wrong')
}
