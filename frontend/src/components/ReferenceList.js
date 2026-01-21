import React from 'react';
import './ReferenceList.css';

function ReferenceList({ references }) {
  if (!references || references.length === 0) {
    return null;
  }

  return (
    <div className="reference-list">
      <h3>References</h3>
      <ul>
        {references.map((ref, index) => (
          <li key={index} className="reference-item">
            {ref.file && <div className="reference-file">{ref.file}</div>}
            {ref.path && <div className="reference-path">{ref.path}</div>}
            {ref.line && <div className="reference-line">Line {ref.line}</div>}
            {ref.content && (
              <div className="reference-content">{ref.content}</div>
            )}
            {ref.url && (
              <a
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="reference-link"
              >
                View source
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ReferenceList;
