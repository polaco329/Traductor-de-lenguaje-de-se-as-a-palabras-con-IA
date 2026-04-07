import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

// GET - Obtener mensajes del chat (público, sin autenticación)
export async function GET(request: NextRequest) {
  try {
    // Retornar array vacío para usuarios no autenticados
    return NextResponse.json([])
  } catch (error) {
    console.error('Error al obtener mensajes del chat:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

// POST - Crear un nuevo mensaje del chat (público, sin autenticación)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { role, content } = body

    if (!role || !content) {
      return NextResponse.json(
        { error: 'Se requieren role y content' },
        { status: 400 }
      )
    }

    // Simular respuesta sin guardar en base de datos
    const message = {
      id: Date.now().toString(),
      role,
      content,
      createdAt: new Date().toISOString()
    }

    return NextResponse.json(message, { status: 201 })
  } catch (error) {
    console.error('Error al crear mensaje del chat:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
} 