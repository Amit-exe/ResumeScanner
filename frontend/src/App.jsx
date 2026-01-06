import { useState, useRef, useEffect } from 'react'
import axios from 'axios'
import './App.css'

function App() {
  const [messages, setMessages] = useState([
    { role: 'bot', type: 'text', content: 'Hello! Upload a resume (PDF or Image) and I will extract the details for you.' }
  ])
  const [loading, setLoading] = useState(false)
  const fileInputRef = useRef(null)
  const chatEndRef = useRef(null)

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(scrollToBottom, [messages])

  const handleFileUpload = async (event) => {
    const file = event.target.files[0]
    if (!file) return

    // Add user message
    const userMsg = { role: 'user', type: 'text', content: `Uploaded: ${file.name}` }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)

    const formData = new FormData()
    formData.append('file', file)

    try {
      // Assuming backend is on port 8000
      const response = await axios.post('http://localhost:8000/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      const data = response.data.data

      // Add bot response with table data
      const botMsg = { role: 'bot', type: 'table', content: data }
      setMessages(prev => [...prev, botMsg])

    } catch (error) {
      console.error(error)
      const errorMsg = { role: 'bot', type: 'text', content: 'Sorry, something went wrong processing the resume.' }
      setMessages(prev => [...prev, errorMsg])
    } finally {
      setLoading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const renderValue = (value) => {
    if (Array.isArray(value)) {
      return (
        <ul className="table-list">
          {value.map((item, idx) => (
            <li key={idx}>{renderValue(item)}</li>
          ))}
        </ul>
      )
    } else if (typeof value === 'object' && value !== null) {
      return (
        <div className="nested-table-container">
          {Object.entries(value).map(([subKey, subValue]) => (
            <div key={subKey} className="nested-row">
              <span className="nested-key">{subKey.replace(/_/g, ' ')}: </span>
              <span className="nested-value">{renderValue(subValue)}</span>
            </div>
          ))}
        </div>
      )
    }
    return value?.toString() || 'N/A'
  }

  const renderTable = (data) => {
    return (
      <div className="resume-table-container">
        <table className="resume-table">
          <tbody>
            {Object.entries(data).map(([key, value]) => (
              <tr key={key}>
                <td className="table-key">{key.replace(/_/g, ' ')}</td>
                <td className="table-value">
                  {renderValue(value)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  return (
    <div className="app-container">
      <header className="chat-header">
        <h1>AI Resume Reader 📄</h1>
      </header>

      <div className="chat-window">
        {messages.map((msg, index) => (
          <div key={index} className={`message-row ${msg.role}`}>
            <div className={`message-bubble ${msg.role}`}>
              {msg.type === 'text' ? (
                <p>{msg.content}</p>
              ) : (
                renderTable(msg.content)
              )}
            </div>
          </div>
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

      <div className="input-area">
        <input
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={handleFileUpload}
          ref={fileInputRef}
          style={{ display: 'none' }}
          id="file-upload"
        />
        <label htmlFor="file-upload" className="upload-btn">
          📎 Upload Resume
        </label>
      </div>
    </div>
  )
}

export default App
