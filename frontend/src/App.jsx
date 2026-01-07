import { useState, useRef, useEffect } from 'react'
import './App.css'
import MessageBubble from './components/MessageBubble'
import FileUpload from './components/FileUpload'
import { uploadResume } from './services/api'

function App() {
  const [messages, setMessages] = useState([
    { role: 'bot', type: 'text', content: 'Hello! Upload a resume (PDF or Image) and I will extract the details for you.' }
  ])
  const [loading, setLoading] = useState(false)
  const chatEndRef = useRef(null)

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(scrollToBottom, [messages])

  const handleFileUpload = async (file) => {
    const userMsg = { role: 'user', type: 'text', content: `Uploaded: ${file.name}` }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)

    try {
      const data = await uploadResume(file)
      const botMsg = { role: 'bot', type: 'table', content: data }
      setMessages(prev => [...prev, botMsg])

    } catch (error) {
      console.error(error)
      const errorMsg = { role: 'bot', type: 'text', content: 'Sorry, something went wrong processing the resume.' }
      setMessages(prev => [...prev, errorMsg])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app-container">
      <header className="chat-header">
        <h1>AI Resume Reader 📄</h1>
      </header>

      <div className="chat-window">
        {messages.map((msg, index) => (
          <MessageBubble key={index} message={msg} />
        ))}
        {loading && (
          <div className="message-row bot">
            <div className="message-bubble bot typing">
              <span>Thinking...</span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <FileUpload onUpload={handleFileUpload} disabled={loading} />
    </div>
  )
}

export default App
