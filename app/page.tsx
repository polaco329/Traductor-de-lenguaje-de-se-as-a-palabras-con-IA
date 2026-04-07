"use client"

import type React from "react"
import { useState, useRef, useCallback, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Label } from "@/components/ui/label"
import {
  Camera,
  Upload,
  Settings,
  Play,
  Square,
  Loader2,
  MessageCircle,
  Send,
  Trash2,
  CheckCircle,
  Info,
  QrCode,
  ExternalLink,
} from "lucide-react"
import { GoogleGenerativeAI } from "@google/generative-ai"

export default function SignLanguageTranslator() {
  const [apiKey, setApiKey] = useState("")
  const [isRecording, setIsRecording] = useState(false)
  const [translation, setTranslation] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [isConfigOpen, setIsConfigOpen] = useState(false)
  const [videoUrl, setVideoUrl] = useState<string | null>(null)

  // Chatbot states
  const [chatMessages, setChatMessages] = useState<Array<{ role: "user" | "assistant"; content: string }>>([])
  const [chatInput, setChatInput] = useState("")
  const [isChatProcessing, setIsChatProcessing] = useState(false)

  const videoRef = useRef<HTMLVideoElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const recordedChunksRef = useRef<Blob[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const chatEndRef = useRef<HTMLDivElement>(null)

  // Load API Key from localStorage on component mount
  useEffect(() => {
    const savedApiKey = localStorage.getItem("gemini-api-key")
    if (savedApiKey && savedApiKey.trim()) {
      setApiKey(savedApiKey.trim())
    }
  }, [])

  // Save API Key to localStorage whenever it changes
  const saveApiKey = useCallback((key: string) => {
    const trimmedKey = key.trim()
    if (trimmedKey) {
      localStorage.setItem("gemini-api-key", trimmedKey)
      setApiKey(trimmedKey)
    } else {
      localStorage.removeItem("gemini-api-key")
      setApiKey("")
    }
  }, [])

  // Create video URL when file changes
  useEffect(() => {
    if (videoFile) {
      const url = URL.createObjectURL(videoFile)
      setVideoUrl(url)
      return () => URL.revokeObjectURL(url)
    } else {
      setVideoUrl(null)
    }
  }, [videoFile])

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
        audio: false,
      })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
    } catch (error) {
      console.error("Error accessing camera:", error)
      alert("No se pudo acceder a la cámara. Por favor, verifica los permisos.")
    }
  }, [])

  const stopCamera = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream
      stream.getTracks().forEach((track) => track.stop())
      videoRef.current.srcObject = null
    }
  }, [])

  const startRecording = useCallback(async () => {
    if (!videoRef.current || !videoRef.current.srcObject) {
      await startCamera()
      setTimeout(() => startRecording(), 1000)
      return
    }

    const stream = videoRef.current.srcObject as MediaStream
    recordedChunksRef.current = []

    mediaRecorderRef.current = new MediaRecorder(stream, {
      mimeType: "video/webm;codecs=vp9",
    })

    mediaRecorderRef.current.ondataavailable = (event) => {
      if (event.data.size > 0) {
        recordedChunksRef.current.push(event.data)
      }
    }

    mediaRecorderRef.current.onstop = () => {
      const blob = new Blob(recordedChunksRef.current, { type: "video/webm" })
      const file = new File([blob], "recorded-video.webm", { type: "video/webm" })
      setVideoFile(file)
    }

    mediaRecorderRef.current.start()
    setIsRecording(true)
  }, [startCamera])

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      stopCamera()
    }
  }, [isRecording, stopCamera])

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // Check file size (1GB = 1024 * 1024 * 1024 bytes)
      const maxSize = 1024 * 1024 * 1024 // 1GB
      if (file.size > maxSize) {
        alert("El archivo es demasiado grande. El tamaño máximo permitido es 1GB.")
        return
      }

      // Accept any video format
      if (file.type.startsWith("video/") || file.name.match(/\.(mp4|avi|mov|wmv|flv|webm|mkv|m4v|3gp|ogv)$/i)) {
        setVideoFile(file)
      } else {
        alert("Por favor, selecciona un archivo de video válido.")
      }
    }
  }

  const clearVideo = () => {
    setVideoFile(null)
    setVideoUrl(null)
    stopCamera()
    setTranslation("")
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const convertVideoToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => {
        const result = reader.result as string
        const base64 = result.split(",")[1]
        resolve(base64)
      }
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
  }

  const analyzeVideo = async () => {
    if (!videoFile || !apiKey.trim()) {
      alert("Por favor, configura tu API key de Gemini y selecciona un video.")
      return
    }

    setIsProcessing(true)
    setTranslation("")

    try {
      const genAI = new GoogleGenerativeAI(apiKey.trim())
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" })

      const base64Video = await convertVideoToBase64(videoFile)

      const prompt = `Analiza este video de lenguaje de señas argentino (LSA) y proporciona una respuesta detallada y organizada.

Por favor, estructura tu respuesta de la siguiente manera:

**ANÁLISIS DEL VIDEO:**
- Describe brevemente lo que observas en el video

**GESTOS IDENTIFICADOS:**
- Lista cada gesto o seña que puedas identificar
- Explica el significado de cada gesto
- Indica la secuencia temporal si es posible

**TRADUCCIÓN COMPLETA:**
- Proporciona la traducción completa del mensaje
- Si hay palabras conectoras implícitas, inclúyelas para dar coherencia

**OBSERVACIONES:**
- Menciona cualquier detalle relevante sobre la calidad del video, iluminación, etc.
- Si algunos gestos no son claros, explica por qué

Si no puedes identificar gestos específicos del lenguaje de señas, describe detalladamente lo que ves y explica las limitaciones para el análisis.

Responde de manera educativa y estructurada, como si fueras un intérprete profesional de LSA.`

      const result = await model.generateContent([
        prompt,
        {
          inlineData: {
            data: base64Video,
            mimeType: videoFile.type,
          },
        },
      ])

      const response = await result.response
      const text = response.text()
      setTranslation(text)
    } catch (error) {
      console.error("Error analyzing video:", error)
      if (error instanceof Error) {
        if (error.message.includes("API_KEY_INVALID") || error.message.includes("401")) {
          setTranslation("❌ Error: API Key inválida. Por favor, verifica que tu API Key sea correcta y esté activa.")
        } else if (error.message.includes("QUOTA_EXCEEDED")) {
          setTranslation("❌ Error: Cuota de API excedida. Por favor, verifica tu límite de uso en Google AI Studio.")
        } else {
          setTranslation(
            `❌ Error al analizar el video: ${error.message}. Por favor, verifica tu API key y el formato del video.`,
          )
        }
      } else {
        setTranslation("❌ Error desconocido al analizar el video. Por favor, intenta nuevamente.")
      }
    } finally {
      setIsProcessing(false)
    }
  }

  const sendChatMessage = async () => {
    if (!chatInput.trim()) return

    const userMessage = chatInput.trim()
    setChatInput("")

    setChatMessages((prev) => [...prev, { role: "user", content: userMessage }])

    if (!apiKey.trim()) {
      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Necesitas una API Key para usar la IA. Obtén tu API Key aquí: https://aistudio.google.com/app/apikey",
        },
      ])
      return
    }

    setIsChatProcessing(true)

    try {
      const genAI = new GoogleGenerativeAI(apiKey.trim())
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" })

      const prompt = `Eres un experto en LSA (Lenguaje de Señas Argentino). Responde de manera clara y útil sobre:
      - Vocabulario y señas específicas del LSA
      - Gramática y estructura del LSA
      - Diferencias entre LSA y otros lenguajes de señas
      - Historia y cultura sorda argentina
      - Consejos para aprender LSA
      - Recursos y materiales de estudio
      
      Puedes usar emojis y formatear tu respuesta como consideres mejor para hacerla más clara y amigable.
      
      Pregunta del usuario: ${userMessage}
      
      Responde en español de manera amigable y educativa.`

      const result = await model.generateContent(prompt)
      const response = await result.response
      const text = response.text()

      setChatMessages((prev) => [...prev, { role: "assistant", content: text }])
    } catch (error) {
      console.error("Error in chat:", error)
      let errorMessage = "❌ Error al procesar tu mensaje."

      if (error instanceof Error) {
        if (error.message.includes("API_KEY_INVALID") || error.message.includes("401")) {
          errorMessage = "❌ Error: API Key inválida. Por favor, verifica tu configuración."
        } else if (error.message.includes("QUOTA_EXCEEDED")) {
          errorMessage = "❌ Error: Cuota de API excedida. Verifica tu límite en Google AI Studio."
        }
      }

      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: errorMessage,
        },
      ])
    } finally {
      setIsChatProcessing(false)
    }

    setTimeout(() => {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }, 100)
  }

  const clearChat = () => {
    setChatMessages([])
  }

  const handleChatKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendChatMessage()
    }
  }

  return (
    <div
      className="min-h-screen relative animate-fade-in"
      style={{
        backgroundImage: `url('https://hebbkx1anhila5yf.public.blob.vercel-storage.com/background-waves-fVuTv6N1O7dTLezSGPX7QZWDTg9AMt.png')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Header */}
      <header className="p-6 text-center relative animate-slide-down">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 mr-4 flex items-center justify-center animate-bounce-gentle overflow-hidden rounded-full bg-white p-1">
              <img
                src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/WhatsApp%20Image%202025-07-29%20at%2001.16.18-I88swxGW0z9ueR0kSqch0kKuIO1pHk.jpeg"
                alt="LAZ Logo"
                className="w-full h-full object-contain rounded-full"
                style={{
                  filter: "brightness(1.3) contrast(1.3) saturate(1.2) hue-rotate(0deg)",
                  background: "white",
                  clipPath: "circle(45% at 50% 50%)",
                }}
              />
            </div>
            <h1 className="text-4xl text-white animate-text-glow font-thin">
              Traductor de lenguaje de señas a palabras
            </h1>
          </div>
          <p className="text-white/80 text-lg mb-6 animate-fade-in-delay font-thin">
            Sube un video o graba en tiempo real para traducir LSA (Lenguaje de Señas Argentino)
          </p>

          {/* API Status and Config Buttons */}
          <div className="absolute top-6 right-6 flex flex-col gap-2 items-end">
            <div className="flex gap-2">
              {/* TIP Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="bg-blue-500/20 border-blue-300/30 text-white hover:bg-blue-500/30 animate-pulse-gentle"
                  >
                    <Info className="mr-2 h-4 w-4" />
                    TIP
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-96 p-4 bg-white/95 backdrop-blur-sm">
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-700 font-medium mb-2">
                        <strong>TIP:</strong> Si no puedes usar la API Key o no puedes generar otra, te dejamos esta
                        imagen para que puedas utilizarla en caso de que no puedas obtener otra API Key, lo recomendable
                        sería que generes otra para poder seguir usando la IA.
                      </p>

                      <div className="mb-3 p-3 bg-blue-50 rounded-lg">
                        <h4 className="font-semibold text-blue-800 mb-2">Cómo obtener tu API Key de Gemini:</h4>
                        <ol className="text-sm text-blue-700 space-y-1 list-decimal list-inside">
                          <li>
                            Ve a{" "}
                            <a
                              href="https://aistudio.google.com/app/apikey"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 underline hover:text-blue-800"
                            >
                              Google AI Studio
                            </a>
                          </li>
                          <li>Inicia sesión con tu cuenta de Google</li>
                          <li>Haz clic en "Create API Key"</li>
                          <li>Selecciona tu proyecto o crea uno nuevo</li>
                          <li>Copia la API Key generada</li>
                          <li>Pégala en la configuración de esta aplicación</li>
                        </ol>
                        <a
                          href="https://aistudio.google.com/app/apikey"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center mt-2 text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                          <ExternalLink className="w-4 h-4 mr-1" />
                          Obtener API Key
                        </a>
                      </div>
                    </div>

                    <div className="border rounded-lg p-2 bg-white">
                      <img
                        src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/traductor%20de%20se%C3%B1as%20a%20palabras.jpg-df5zuwVp94PS8EjtUAbZKTXkj0v2OB.webp"
                        alt="Alfabeto LSA"
                        className="w-full h-auto rounded"
                      />
                      <p className="text-xs text-gray-500 mt-2 text-center">
                        Alfabeto del Lenguaje de Señas Argentino (LSA)
                      </p>
                    </div>
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>

              <Dialog open={isConfigOpen} onOpenChange={setIsConfigOpen}>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="bg-white/10 border-white/20 text-white hover:bg-white/20 animate-slide-in-right-delay"
                  >
                    <Settings className="mr-2 h-4 w-4" />
                    Configuración
                  </Button>
                </DialogTrigger>
                <DialogContent className="animate-scale-in">
                  <DialogHeader>
                    <DialogTitle>Configuración de API</DialogTitle>
                    <DialogDescription>Ingresa tu API key de Google Gemini para usar el traductor.</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="apikey">API Key de Google Gemini</Label>
                      <Input
                        id="apikey"
                        type="password"
                        placeholder="Ingresa tu API key..."
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        className="animate-fade-in"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        <a
                          href="https://aistudio.google.com/app/apikey"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 underline"
                        >
                          Obtén tu API Key aquí
                        </a>
                      </p>
                    </div>
                    <Button
                      onClick={() => {
                        saveApiKey(apiKey)
                        setIsConfigOpen(false)
                      }}
                      className="w-full animate-fade-in-delay"
                      disabled={!apiKey.trim()}
                    >
                      Guardar Configuración
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {/* API Key Status Block */}
            {apiKey && (
              <div className="bg-green-500/90 backdrop-blur-sm text-white px-4 py-2 rounded-lg shadow-lg animate-slide-in-right border border-green-400/30">
                <div className="flex items-center text-sm font-medium">
                  <CheckCircle className="mr-2 h-4 w-4" />
                  API Key configurada
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-6 pb-6">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-6">
          {/* Video Section */}
          <Card className="bg-white/95 backdrop-blur-sm animate-slide-in-left hover:shadow-xl transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-gray-700 flex items-center">
                <Camera className="mr-2 h-5 w-5 animate-pulse" />
                Video de Lenguaje de Señas Argentino
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Video Player */}
              <div className="relative bg-black rounded-lg overflow-hidden aspect-video animate-fade-in">
                {videoUrl ? (
                  <video src={videoUrl} controls className="w-full h-full object-cover" preload="metadata" />
                ) : (
                  <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
                )}
                {!videoRef.current?.srcObject && !videoFile && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-white text-center animate-pulse">
                      <div className="text-sm opacity-75">0:00</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Control Buttons */}
              <div className="flex gap-2">
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  variant="outline"
                  className="flex-1 hover:scale-105 transition-transform duration-200"
                >
                  <Upload className="mr-2 h-4 w-4" />
                  Subir Video
                </Button>

                {!isRecording ? (
                  <Button
                    onClick={startRecording}
                    variant="outline"
                    className="flex-1 bg-transparent hover:scale-105 transition-transform duration-200"
                  >
                    <Camera className="mr-2 h-4 w-4" />
                    Grabar
                  </Button>
                ) : (
                  <Button onClick={stopRecording} variant="destructive" className="flex-1 animate-pulse">
                    <Square className="mr-2 h-4 w-4" />
                    Detener
                  </Button>
                )}

                <Button
                  onClick={clearVideo}
                  variant="outline"
                  className="flex-1 bg-transparent hover:scale-105 transition-transform duration-200"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Limpiar
                </Button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="video/*,.mp4,.avi,.mov,.wmv,.flv,.webm,.mkv,.m4v,.3gp,.ogv"
                onChange={handleFileUpload}
                className="hidden"
              />

              {videoFile && (
                <div className="p-3 bg-green-50 rounded-lg animate-slide-in-up">
                  <p className="text-sm text-green-700">
                    ✅ Video seleccionado: {videoFile.name} ({(videoFile.size / (1024 * 1024)).toFixed(2)} MB)
                  </p>
                </div>
              )}

              {/* Translate Button */}
              <Button
                onClick={analyzeVideo}
                disabled={!videoFile || !apiKey.trim() || isProcessing}
                className="w-full bg-green-500 hover:bg-green-600 text-white hover:scale-105 transition-all duration-200"
                size="lg"
              >
                {isProcessing ? (
                  <div className="flex items-center">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analizando...
                  </div>
                ) : (
                  <div className="flex items-center">
                    <Play className="mr-2 h-4 w-4" />
                    Traducir Señas
                  </div>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Translation Section */}
          <Card className="bg-white/95 backdrop-blur-sm animate-slide-in-right hover:shadow-xl transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-gray-700">Traducción</CardTitle>
            </CardHeader>
            <CardContent>
              {translation ? (
                <div className="p-4 bg-gray-50 rounded-lg min-h-[300px] animate-fade-in">
                  <div className="text-gray-800 leading-relaxed whitespace-pre-wrap prose prose-sm max-w-none">
                    {translation}
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-gray-50 rounded-lg min-h-[300px] flex items-center justify-center">
                  <p className="text-gray-500 text-center animate-pulse">
                    La traducción del LSA aparecerá aquí después de analizar el video...
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Chatbot Section */}
        <div className="max-w-6xl mx-auto mt-6">
          <Card className="bg-white/95 backdrop-blur-sm animate-slide-in-up hover:shadow-xl transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-gray-700 flex items-center">
                <MessageCircle className="mr-2 h-5 w-5 animate-bounce-gentle" />
                LSA Asistente
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Chat Messages */}
              <div className="h-48 overflow-y-auto mb-4 p-4 bg-gray-50 rounded-lg space-y-3">
                {chatMessages.length === 0 && (
                  <div className="flex justify-start">
                    <div className="bg-white border shadow-sm p-3 rounded-lg animate-fade-in">
                      <p className="text-sm">
                        ¡Hola! 👋 Pregúntame sobre el Lenguaje de Señas Argentino (LSA) o cualquier otro tema. 🤟
                      </p>
                    </div>
                  </div>
                )}
                {chatMessages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex ${message.role === "user" ? "justify-end" : "justify-start"} animate-slide-in-message`}
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div
                      className={`max-w-[80%] p-3 rounded-lg transition-all duration-200 hover:scale-105 ${
                        message.role === "user" ? "bg-gray-600 text-white" : "bg-white border shadow-sm"
                      }`}
                    >
                      <div className="text-sm whitespace-pre-wrap leading-relaxed prose prose-sm max-w-none">
                        {message.content}
                      </div>
                    </div>
                  </div>
                ))}
                {isChatProcessing && (
                  <div className="flex justify-start">
                    <div className="bg-white border shadow-sm p-3 rounded-lg animate-pulse">
                      <div className="flex items-center space-x-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span className="text-sm">Pensando... 🤔</span>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input */}
              <div className="flex space-x-2">
                <div className="flex-1">
                  <Input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyPress={handleChatKeyPress}
                    placeholder="Pregúntame sobre LSA o cualquier tema... 💬"
                    disabled={isChatProcessing}
                    className="transition-all duration-200 focus:scale-105"
                  />
                </div>
                <Button
                  onClick={sendChatMessage}
                  disabled={!chatInput.trim() || isChatProcessing}
                  className="bg-gray-600 hover:bg-gray-700 hover:scale-105 transition-all duration-200 shrink-0"
                >
                  <Send className="h-4 w-4" />
                </Button>
                <Button
                  onClick={clearChat}
                  variant="outline"
                  className="hover:scale-105 transition-all duration-200 bg-transparent shrink-0"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Instructions Section */}
        <div className="max-w-6xl mx-auto mt-6">
          <Card className="bg-white/95 backdrop-blur-sm animate-slide-in-up-delay hover:shadow-xl transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-gray-800">Instrucciones de Uso</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="animate-fade-in" style={{ animationDelay: "0.1s" }}>
                  <h3 className="font-semibold text-gray-700 mb-2">Para subir un video:</h3>
                  <ol className="text-sm text-gray-600 space-y-1">
                    <li>1. Haz clic en "Subir Video"</li>
                    <li>2. Selecciona cualquier formato de video (máximo 1GB)</li>
                    <li>3. Haz clic en "Traducir Señas"</li>
                  </ol>
                </div>
                <div className="animate-fade-in" style={{ animationDelay: "0.2s" }}>
                  <h3 className="font-semibold text-gray-700 mb-2">Para grabar en vivo:</h3>
                  <ol className="text-sm text-gray-600 space-y-1">
                    <li>1. Haz clic en "Grabar"</li>
                    <li>2. Permite el acceso a la cámara</li>
                    <li>3. Realiza las señas frente a la cámara</li>
                    <li>4. Haz clic en "Detener" y luego "Traducir Señas"</li>
                  </ol>
                </div>
                <div className="animate-fade-in" style={{ animationDelay: "0.3s" }}>
                  <h3 className="font-semibold text-gray-700 mb-2">Para usar el chatbot:</h3>
                  <ol className="text-sm text-gray-600 space-y-1">
                    <li>1. Escribe tu pregunta en el chat</li>
                    <li>2. Presiona Enter o haz clic en "Enviar"</li>
                    <li>3. El asistente responderá sobre LSA o cualquier tema</li>
                  </ol>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Contact Section */}
        <div className="max-w-6xl mx-auto mt-6">
          <Card className="bg-white/95 backdrop-blur-sm animate-slide-in-up-delay-2 hover:shadow-xl transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-gray-800 flex items-center">
                <QrCode className="mr-2 h-5 w-5" />
                Contacto con proveedor
              </CardTitle>
            </CardHeader>
            <CardContent className="flex justify-center">
              <div className="text-center">
                <img
                  src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/qrcode_233232062_a78119019ababcfeef7d0130279de4a9-xqClSeonDIZejBsUc3st8VCSIstufY.png"
                  alt="QR Code para contacto"
                  className="w-48 h-48 mx-auto animate-fade-in hover:scale-110 transition-transform duration-300"
                />
                <p className="text-sm text-gray-600 mt-2">Escanea el código QR para contactar</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className="p-4 animate-fade-in-delay-2">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <p className="text-sm text-white/30 font-thin">V 1.1</p>
          <p className="text-sm text-white/60">Created by Borkoski & Fonseca</p>
        </div>
      </footer>
    </div>
  )
}
