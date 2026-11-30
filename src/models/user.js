import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
      // No se devuelve en las consultas salvo que se pida con .select('+password')
      select: false,
    },
    firstName: {
      type: String,
    },
    lastName: {
      type: String,
    },
    dateOfBirth: {
      type: Date,
    },
    rol: {
      type: String,
      enum: ['admin', 'seller', 'customer'],
      required: true,
    },
    phone: {
      type: Number,
    },
    // Campo antiguo: bcrypt ya guarda el salt dentro del hash. Se mantiene oculto
    salt: {
      type: String,
      select: false,
    },
    document: {
      type: String,
    },
    createdAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    favPosts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Post',
      },
    ],
  },
  {
    collection: 'users',
    toJSON: {
      // Por si acaso: nunca enviar la contraseña ni el salt en una respuesta
      transform: (_doc, ret) => {
        delete ret.password
        delete ret.salt
        delete ret.__v
        return ret
      },
    },
  }
)

// Creación del modelo "User" utilizando el esquema
const User = mongoose.model('User', userSchema)

export default User
