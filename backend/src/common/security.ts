import { createHash, randomBytes } from 'node:crypto'
import * as argon2 from 'argon2'

export const token = () => randomBytes(32).toString('base64url')
export const digest = (value: string) => createHash('sha256').update(value).digest('hex')
export const hashPassword = (value: string) => argon2.hash(value, { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 })
export const verifyPassword = (hash: string, value: string) => argon2.verify(hash, value)
