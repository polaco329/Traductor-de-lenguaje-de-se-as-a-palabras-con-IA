import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

// GET - Obtener todas las traducciones (público, sin autenticación)
export async function GET() {
  try {
    // Retornar array vacío para usuarios no autenticados
    return NextResponse.json([])
  } catch (error) {
    console.error('Error al obtener traducciones:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

// POST - Crear una nueva traducción (público, sin autenticación)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { videoUrl, originalText, translatedText, confidence, language } = body

    // Simular respuesta sin guardar en base de datos
    const translation = {
      id: Date.now().toString(),
      videoUrl,
      originalText,
      translatedText,
      confidence,
      language: language || 'es',
      createdAt: new Date().toISOString()
    }

    return NextResponse.json(translation, { status: 201 })
  } catch (error) {
    console.error('Error al crear traducción:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
} 