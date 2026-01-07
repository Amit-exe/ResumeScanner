import React from 'react'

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

const ResumeTable = ({ data }) => {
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

export default ResumeTable
