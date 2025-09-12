// In-memory database for development/demo purposes
// In production, you would use a proper database like PostgreSQL or MongoDB

interface User {
  id: number
  telegram_id: string
  username?: string
  first_name: string
  last_name?: string
  language_code?: string
  is_blocked: boolean
  created_at: string
  last_active: string
}

interface Message {
  id: number
  user_id: number
  telegram_message_id: number
  message_type: string
  content: string
  is_from_bot: boolean
  created_at: string
}

interface Setting {
  key: string
  value: string
  updated_at: string
}

// In-memory storage
let users: User[] = []
let messages: Message[] = []
let settings: Setting[] = []
let nextUserId = 1
let nextMessageId = 1

export function initDatabase() {
  console.log('In-memory database initialized successfully')
}

// User operations
export const userQueries = {
  create: {
    run: (telegram_id: string, username: string | null, first_name: string, last_name: string | null, language_code: string | null) => {
      const existingUserIndex = users.findIndex(u => u.telegram_id === telegram_id)
      const now = new Date().toISOString()
      
      if (existingUserIndex >= 0) {
        // Update existing user
        users[existingUserIndex] = {
          ...users[existingUserIndex],
          username: username || undefined,
          first_name,
          last_name: last_name || undefined,
          language_code: language_code || undefined,
          last_active: now
        }
      } else {
        // Create new user
        users.push({
          id: nextUserId++,
          telegram_id,
          username: username || undefined,
          first_name,
          last_name: last_name || undefined,
          language_code: language_code || undefined,
          is_blocked: false,
          created_at: now,
          last_active: now
        })
      }
    }
  },

  findByTelegramId: {
    get: (telegram_id: string) => users.find(u => u.telegram_id === telegram_id)
  },

  updateLastActive: {
    run: (telegram_id: string) => {
      const user = users.find(u => u.telegram_id === telegram_id)
      if (user) {
        user.last_active = new Date().toISOString()
      }
    }
  },

  getAll: {
    all: () => users.slice().sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
  },

  getCount: {
    get: () => ({ count: users.length })
  },

  getTodayCount: {
    get: () => {
      const today = new Date().toISOString().split('T')[0]
      const todayUsers = users.filter(u => u.created_at.startsWith(today))
      return { count: todayUsers.length }
    }
  }
}

// Message operations
export const messageQueries = {
  create: {
    run: (user_id: number, telegram_message_id: number, message_type: string, content: string, is_from_bot: boolean) => {
      messages.push({
        id: nextMessageId++,
        user_id,
        telegram_message_id,
        message_type,
        content,
        is_from_bot,
        created_at: new Date().toISOString()
      })
    }
  },

  getRecent: {
    all: () => {
      return messages
        .slice()
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 50)
        .map(m => {
          const user = users.find(u => u.id === m.user_id)
          return {
            ...m,
            user_name: user ? `${user.first_name} ${user.last_name || ''}`.trim() : 'Unknown User',
            username: user?.username
          }
        })
    }
  },

  getCount: {
    get: () => ({ count: messages.length })
  },

  getTodayCount: {
    get: () => {
      const today = new Date().toISOString().split('T')[0]
      const todayMessages = messages.filter(m => m.created_at.startsWith(today))
      return { count: todayMessages.length }
    }
  }
}

// Settings operations
export const settingsQueries = {
  get: {
    get: (key: string) => {
      const setting = settings.find(s => s.key === key)
      return setting ? { value: setting.value } : undefined
    }
  },

  set: {
    run: (key: string, value: string) => {
      const existingIndex = settings.findIndex(s => s.key === key)
      const now = new Date().toISOString()
      
      if (existingIndex >= 0) {
        settings[existingIndex] = { key, value, updated_at: now }
      } else {
        settings.push({ key, value, updated_at: now })
      }
    }
  },

  getAll: {
    all: () => settings.map(s => ({ key: s.key, value: s.value }))
  }
}

// Initialize database on first import
initDatabase()