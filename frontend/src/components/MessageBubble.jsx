import React from 'react'
import ResumeTable from './ResumeTable'

const MessageBubble = ({ message }) => {
  return (
    <div className={`message-row ${message.role}`}>
      <div className={`message-bubble ${message.role}`}>
        {message.type === 'text' ? (
          <p>{message.content}</p>
        ) : (
          <ResumeTable data={message.content} />
        )}
      </div>
    </div>
  )
}

export default MessageBubble
