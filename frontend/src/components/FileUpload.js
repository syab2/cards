import React, { useState } from 'react';
import './FileUpload.css';

function FileUpload({ onUploaded }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (!selectedFile.name.endsWith('.txt')) {
        setError('Пожалуйста, выберите .txt файл');
        return;
      }
      setFile(selectedFile);
      setError(null);
      setSuccess(false);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Выберите файл');
      return;
    }

    setUploading(true);
    setError(null);
    setSuccess(false);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const apiUrl = process.env.REACT_APP_API_URL 
        ? process.env.REACT_APP_API_URL 
        : (process.env.NODE_ENV === 'production' || window.location.hostname !== 'localhost' ? '' : 'http://localhost:3001');

      const response = await fetch(
        `${apiUrl}/api/subjects`,
        {
          method: 'POST',
          body: formData,
        }
      );

      if (!response.ok) {
        // Проверяем, что ответ - JSON, а не HTML
        const contentType = response.headers.get('content-type');
        let errorData;
        if (contentType && contentType.includes('application/json')) {
          errorData = await response.json();
        } else {
          // Если это HTML (например, 504 от nginx), читаем как текст
          const text = await response.text();
          throw new Error(`Ошибка сервера (${response.status}): ${text.substring(0, 100)}`);
        }
        throw new Error(errorData.error || `Ошибка загрузки файла (${response.status})`);
      }

      setSuccess(true);
      setTimeout(() => {
        onUploaded();
      }, 1500);
    } catch (err) {
      setError(err.message || 'Не удалось загрузить файл');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="file-upload">
      <div className="upload-instructions">
        <h3>Загрузка файла с вопросами</h3>
        <p>Выберите .txt файл с вопросами и ответами к экзамену</p>
        <p className="hint">
          Формат: каждый вопрос и ответ на отдельных строках или в структурированном виде
        </p>
      </div>

      <div className="upload-area">
        <input
          type="file"
          accept=".txt"
          onChange={handleFileChange}
          disabled={uploading}
          id="file-input"
          className="file-input"
        />
        <label htmlFor="file-input" className="file-label">
          {file ? file.name : 'Выберите .txt файл'}
        </label>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">Файл успешно загружен!</div>}

      <button
        className="upload-button"
        onClick={handleUpload}
        disabled={!file || uploading}
      >
        {uploading ? 'Загрузка и обработка...' : 'Загрузить и обработать'}
      </button>

      {uploading && (
        <div className="upload-progress">
          <p>Обработка файла через ИИ...</p>
          <p className="hint">Это может занять некоторое время</p>
        </div>
      )}
    </div>
  );
}

export default FileUpload;
