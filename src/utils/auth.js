export const AUTH_STORAGE_KEY = 'dashora-auth-v1'
export const PASSWORD_ITERATIONS = 310_000

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const phonePattern = /^[6-9]\d{9}$/

export function normalizeEmail(email) {
  return email.trim().toLowerCase()
}

export function validateProfile({ name, email, phone, address = '' }) {
  if (name.trim().length < 2 || name.trim().length > 80) {
    throw new Error('Enter a name between 2 and 80 characters.')
  }
  if (!emailPattern.test(normalizeEmail(email))) {
    throw new Error('Enter a valid email address.')
  }
  if (!phonePattern.test(phone.trim())) {
    throw new Error('Enter a valid 10-digit Indian mobile number.')
  }
  if (address.trim().length > 200) {
    throw new Error('Keep the delivery address under 200 characters.')
  }
}

function toBase64(bytes) {
  return btoa(String.fromCharCode(...bytes))
}

function fromBase64(value) {
  return Uint8Array.from(atob(value), (character) => character.charCodeAt(0))
}

async function derivePasswordHash(password, salt, iterations) {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Secure password hashing is unavailable in this browser. Use a current browser on localhost.')
  }

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    key,
    256,
  )
  return new Uint8Array(bits)
}

function matchesHash(left, right) {
  if (left.length !== right.length) return false
  let difference = 0
  for (let index = 0; index < left.length; index += 1) {
    difference |= left[index] ^ right[index]
  }
  return difference === 0
}

export async function createPasswordRecord(password) {
  if (!globalThis.crypto?.getRandomValues || !globalThis.crypto.randomUUID) {
    throw new Error('Secure browser account creation is unavailable. Use a current browser on localhost.')
  }
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const hash = await derivePasswordHash(password, salt, PASSWORD_ITERATIONS)
  return {
    algorithm: 'PBKDF2-SHA-256',
    iterations: PASSWORD_ITERATIONS,
    salt: toBase64(salt),
    hash: toBase64(hash),
  }
}

export async function verifyPassword(password, record) {
  const salt = fromBase64(record.salt)
  const expectedHash = fromBase64(record.hash)
  const actualHash = await derivePasswordHash(password, salt, record.iterations)
  return matchesHash(actualHash, expectedHash)
}

export function isStoredAccount(account) {
  return Boolean(
    account &&
    typeof account.id === 'string' &&
    typeof account.name === 'string' &&
    typeof account.email === 'string' &&
    typeof account.phone === 'string' &&
    typeof account.address === 'string' &&
    typeof account.createdAt === 'string' &&
    account.credential?.algorithm === 'PBKDF2-SHA-256' &&
    Number.isInteger(account.credential.iterations) &&
    account.credential.iterations >= 100_000 &&
    account.credential.iterations <= 600_000 &&
    typeof account.credential.salt === 'string' &&
    typeof account.credential.hash === 'string',
  )
}
