import { AlertTriangle, Send, MapPin } from 'lucide-react'
import React, { useEffect, useRef, useState } from 'react'

type ChatMessage = {
  sender: string
  text: string
  time: string
}

type TypingStatus = {
  typing: boolean
  sender: string
}

function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [message, setMessage] = useState('')
  const [typingStatus, setTypingStatus] = useState<TypingStatus>({ typing: false, sender: '' })
  const [lastSent, setLastSent] = useState<string | null>(null)

  const messagesEndRef = useRef<HTMLDivElement | null>(null)

  const myName = "Ashish"

  useEffect(() => {
    const interval = setInterval(() => {
      fetch('http://localhost:3001/messages')
        .then(res => res.json())
        .then(data => {
          const formatted = data.map((msg: string) => {
            const parts = msg.split("from ")
            let sender = "Unknown"
            let text = msg

            if (parts.length > 1) {
              const rest = parts[1]
              const splitIndex = rest.indexOf(":")
              if (splitIndex !== -1) {
                sender = rest.substring(0, splitIndex).trim()
                text = rest.substring(splitIndex + 1).trim()
              }
            }

            return {
              sender,
              text,
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
          })

          setMessages(formatted)
        })

      fetch('http://localhost:3001/typing-status')
        .then(res => res.json())
        .then(data => setTypingStatus(data))

    }, 1000)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const sendMessage = async (customMessage?: string) => {
    const finalMessage = customMessage || message
    if (finalMessage.trim() === '') return

    await fetch('http://localhost:3001/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: finalMessage }),
    })

    setLastSent(finalMessage)
    setMessage('')

    await fetch('http://localhost:3001/typing', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ typing: false, sender: myName }),
    })
  }

  const handleTyping = async (value: string) => {
    setMessage(value)

    await fetch('http://localhost:3001/typing', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        typing: value.length > 0,
        sender: myName
      }),
    })
  }

  // 🆘 SOS
  const sendSOS = () => {
    sendMessage("🚨 SOS! I need immediate help!")
  }

  // 📍 LOCATION
  const sendLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const { latitude, longitude } = pos.coords
        const link = `https://maps.google.com/?q=${latitude},${longitude}`
        sendMessage(`📍 My location: ${link}`)
      })
    } else {
      alert("Geolocation not supported")
    }
  }

  return (
    <div className='min-h-screen w-full flex justify-center items-center bg-gradient-to-tr from-violet-950 to-violet-500'>

      <div className='flex flex-col h-[85vh] sm:w-[80vw] lg:w-[50vw] border-2 border-black rounded-3xl overflow-hidden shadow-2xl'>

        {/* HEADER */}
        <div className='flex items-center justify-between bg-slate-900 px-4 py-3'>

          <div className='flex items-center gap-3'>
            <div className='bg-red-600 p-2 rounded-full'>
              <AlertTriangle className="text-yellow-300 w-6 h-6" />
            </div>

            <div className='text-white'>
              <p className='font-bold text-lg'>DisasterNet</p>
              <p className='text-xs text-green-400'>● Online</p>
            </div>
          </div>

          {/* ACTION BUTTONS */}
          <div className='flex gap-2'>
            <button
              onClick={sendLocation}
              className='bg-blue-600 p-2 rounded-full hover:bg-blue-700'
            >
              <MapPin className='text-white w-5 h-5' />
            </button>

            <button
              onClick={sendSOS}
              className='bg-red-600 px-3 py-1 rounded-full text-white text-sm font-bold hover:bg-red-700'
            >
              SOS
            </button>
          </div>

        </div>

        {/* MESSAGES */}
        <div className='flex-1 bg-slate-900 px-4 py-4 overflow-y-auto flex flex-col gap-3'>

          {messages.map((msg, idx) => {
            const isMe = msg.sender.toLowerCase().includes(myName.toLowerCase())
            const isDelivered = msg.text === lastSent

            return (
              <div
                key={idx}
                className={`max-w-[70%] px-4 py-2 rounded-2xl text-white text-sm shadow-md
                ${isMe ? "self-end bg-violet-600" : "self-start bg-slate-700"}`}
              >
                <p className="text-xs font-semibold text-gray-300 mb-1">
                  {msg.sender}
                </p>

                <p>{msg.text}</p>

                <div className="flex justify-end items-center gap-1 mt-1">
                  <p className="text-[10px] text-gray-300">
                    {msg.time}
                  </p>

                  {isMe && (
                    <span className="text-[10px]">
                      {isDelivered ? "✓✓" : "✓"}
                    </span>
                  )}
                </div>
              </div>
            )
          })}

          {typingStatus.typing && typingStatus.sender !== myName && (
            <div className="text-gray-400 text-sm italic">
              {typingStatus.sender} is typing...
            </div>
          )}

          <div ref={messagesEndRef} />

        </div>

        {/* INPUT */}
        <div className='flex items-center bg-slate-900 px-4 py-3 gap-3'>

          <input
            type='text'
            placeholder='Type a message...'
            value={message}
            onChange={(e) => handleTyping(e.target.value)}
            className='flex-1 p-3 rounded-full bg-slate-700 text-white outline-none'
          />

          <button
            onClick={() => sendMessage()}
            className='bg-violet-600 p-3 rounded-full hover:bg-violet-700 transition'
          >
            <Send className='text-white w-5 h-5' />
          </button>

        </div>

      </div>
    </div>
  )
}

export default App