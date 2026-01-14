import '@fastify/jwt'

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: {
      id: number
      email: string
      tipo: string
    }
    user: {
      id: number
      email: string
      tipo: string
    }
  }
}

