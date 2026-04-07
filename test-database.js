const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function testDatabase() {
  try {
    console.log('🧪 Probando la base de datos...')
    
    // Crear una traducción de prueba
    const translation = await prisma.translation.create({
      data: {
        translatedText: "Hola mundo - Prueba de base de datos",
        language: "es",
        confidence: 0.95
      }
    })
    
    console.log('✅ Traducción creada:', translation.id)
    
    // Crear un mensaje de chat de prueba
    const chatMessage = await prisma.chatMessage.create({
      data: {
        role: "user",
        content: "Mensaje de prueba del chat"
      }
    })
    
    console.log('✅ Mensaje de chat creado:', chatMessage.id)
    
    // Obtener todas las traducciones
    const translations = await prisma.translation.findMany()
    console.log('📊 Total de traducciones:', translations.length)
    
    // Obtener todos los mensajes
    const messages = await prisma.chatMessage.findMany()
    console.log('💬 Total de mensajes:', messages.length)
    
    console.log('🎉 ¡Base de datos funcionando correctamente!')
    
  } catch (error) {
    console.error('❌ Error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

testDatabase() 