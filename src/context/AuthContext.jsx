import { createContext, useCallback, useMemo, useState } from 'react'
import {
  AUTH_STORAGE_KEY,
  createPasswordRecord,
  isStoredAccount,
  normalizeEmail,
  validateProfile,
  verifyPassword,
} from '../utils/auth.js'

const AuthContext = createContext(null)

function readInitialState() {
  try {
    const stored = JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) || 'null')
    if (stored === null) return { accounts: [], sessionId: null, storageError: '' }
    if (
      !Array.isArray(stored.accounts) ||
      !stored.accounts.every(isStoredAccount) ||
      (stored.sessionId !== null && typeof stored.sessionId !== 'string')
    ) {
      throw new Error('Stored account data is invalid.')
    }

    return {
      accounts: stored.accounts,
      sessionId: stored.accounts.some((account) => account.id === stored.sessionId) ? stored.sessionId : null,
      storageError: '',
    }
  } catch {
    return {
      accounts: [],
      sessionId: null,
      storageError: 'Dashora could not read browser account storage. Your saved account data has not been changed.',
    }
  }
}

function publicAccount({ credential, ...account }) {
  return account
}

export function AuthProvider({ children }) {
  const [state, setState] = useState(readInitialState)
  const account = state.accounts.find((entry) => entry.id === state.sessionId) || null
  const user = account ? publicAccount(account) : null

  const persist = useCallback((nextState) => {
    if (state.storageError) {
      throw new Error('Account storage is unavailable. Your saved account data has not been changed.')
    }
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({
        accounts: nextState.accounts,
        sessionId: nextState.sessionId,
      }))
    } catch {
      throw new Error('Dashora could not save to this browser. Check storage availability and try again.')
    }
    setState({ ...nextState, storageError: '' })
  }, [state.storageError])

  const register = useCallback(async ({ name, email, phone, password }) => {
    const profile = { name: name.trim(), email: normalizeEmail(email), phone: phone.trim() }
    validateProfile(profile)
    if (password.length < 8 || password.length > 128) {
      throw new Error('Use a password between 8 and 128 characters.')
    }
    if (state.accounts.some((entry) => entry.email === profile.email)) {
      throw new Error('An account already exists for that email. Sign in instead.')
    }

    const credential = await createPasswordRecord(password)
    const newAccount = {
      id: crypto.randomUUID(),
      ...profile,
      address: '',
      credential,
      createdAt: new Date().toISOString(),
    }
    const nextState = {
      accounts: [...state.accounts, newAccount],
      sessionId: newAccount.id,
    }
    persist(nextState)
    return publicAccount(newAccount)
  }, [persist, state.accounts])

  const signIn = useCallback(async ({ email, password }) => {
    const normalizedEmail = normalizeEmail(email)
    const matchingAccount = state.accounts.find((entry) => entry.email === normalizedEmail)
    if (!matchingAccount || !await verifyPassword(password, matchingAccount.credential)) {
      throw new Error('Email or password is incorrect.')
    }

    const nextState = { accounts: state.accounts, sessionId: matchingAccount.id }
    persist(nextState)
    return publicAccount(matchingAccount)
  }, [persist, state.accounts])

  const updateProfile = useCallback((updates) => {
    if (!account) throw new Error('Sign in to update your profile.')
    const profile = {
      name: updates.name.trim(),
      email: account.email,
      phone: updates.phone.trim(),
      address: updates.address.trim(),
    }
    validateProfile(profile)

    const accounts = state.accounts.map((entry) =>
      entry.id === account.id ? { ...entry, ...profile } : entry,
    )
    persist({ accounts, sessionId: account.id })
  }, [account, persist, state.accounts])

  const signOut = useCallback(() => {
    persist({ accounts: state.accounts, sessionId: null })
  }, [persist, state.accounts])

  const value = useMemo(() => ({
    user,
    storageError: state.storageError,
    register,
    signIn,
    updateProfile,
    signOut,
  }), [register, signIn, signOut, state.storageError, updateProfile, user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthContext
