import React, { useRef } from 'react'

const FileUpload = ({ onUpload, disabled }) => {
  const fileInputRef = useRef(null)

  const handleChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      onUpload(e.target.files[0])
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  return (
    <div className="input-area">
      <input
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        onChange={handleChange}
        ref={fileInputRef}
        style={{ display: 'none' }}
        id="file-upload"
        disabled={disabled}
      />
      <label htmlFor="file-upload" className={`upload-btn ${disabled ? 'disabled' : ''}`}>
        📎 Upload Resume
      </label>
    </div>
  )
}

export default FileUpload
