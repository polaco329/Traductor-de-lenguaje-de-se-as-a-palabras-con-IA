import { useState, useCallback } from 'react'

interface Translation {
  id: string
  userId?: string
  videoUrl?: string
  originalText?: string
  translatedText: string
  confidence?: number
  language: string
  createdAt: string
  user?: {
    id: string
    name?: string
    email: string
  }
}

interface ChatMessage {
  id: string
  userId?: string
  role: string
  content: string
  createdAt: string
}

export function useDatabase() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Guardar traducción
  const saveTranslation = useCallback(async (translationData: {
    userId?: string
    videoUrl?: string
    originalText?: string
    translatedText: string
    confidence?: number
    language?: string
  }) => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/translations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(translationData),
      })

      if (!response.ok) {
        throw new Error('Error al guardar la traducción')
      }

      const result = await response.json()
      return result
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido')
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  // Obtener traducciones
  const getTranslations = useCallback(async (): Promise<Translation[]> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/translations')
      
      if (!response.ok) {
        throw new Error('Error al obtener las traducciones')
      }

      const result = await response.json()
      return result
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido')
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  // Guardar mensaje del chat
  const saveChatMessage = useCallback(async (messageData: {
    userId?: string
    role: string
    content: string
  }) => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(messageData),
      })

      if (!response.ok) {
        throw new Error('Error al guardar el mensaje')
      }

      const result = await response.json()
      return result
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido')
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  // Obtener mensajes del chat
  const getChatMessages = useCallback(async (userId: string): Promise<ChatMessage[]> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/chat?userId=${userId}`)
      
      if (!response.ok) {
        throw new Error('Error al obtener los mensajes del chat')
      }

      const result = await response.json()
      return result
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido')
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    loading,
    error,
    saveTranslation,
    getTranslations,
    saveChatMessage,
    getChatMessages,
  }
} 