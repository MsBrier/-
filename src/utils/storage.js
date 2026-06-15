/**
 * localStorage / sessionStorage wrapper with JSON serialization.
 */

const STORAGE_PREFIX = 'camm_'

function key(name) {
  return STORAGE_PREFIX + name
}

export const storage = {
  get(name) {
    try {
      const raw = localStorage.getItem(key(name))
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  },

  set(name, value) {
    try {
      localStorage.setItem(key(name), JSON.stringify(value))
    } catch {
      // storage full or unavailable
    }
  },

  remove(name) {
    try {
      localStorage.removeItem(key(name))
    } catch {
      // ignore
    }
  },

  clear() {
    try {
      const keys = Object.keys(localStorage).filter(k => k.startsWith(STORAGE_PREFIX))
      keys.forEach(k => localStorage.removeItem(k))
    } catch {
      // ignore
    }
  }
}

export const session = {
  get(name) {
    try {
      const raw = sessionStorage.getItem(key(name))
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  },

  set(name, value) {
    try {
      sessionStorage.setItem(key(name), JSON.stringify(value))
    } catch {
      // storage full or unavailable
    }
  },

  remove(name) {
    try {
      sessionStorage.removeItem(key(name))
    } catch {
      // ignore
    }
  },

  clear() {
    try {
      const keys = Object.keys(sessionStorage).filter(k => k.startsWith(STORAGE_PREFIX))
      keys.forEach(k => sessionStorage.removeItem(k))
    } catch {
      // ignore
    }
  }
}
