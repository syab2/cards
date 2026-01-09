import React, { useState, useEffect } from 'react';
import WebApp from '@twa-dev/sdk';
import './App.css';
import SubjectList from './components/SubjectList';
import SubjectView from './components/SubjectView';
import FileUpload from './components/FileUpload';

function App() {
  const [view, setView] = useState('list'); // 'list' | 'subject' | 'upload'
  const [subjects, setSubjects] = useState([]);
  const [currentSubject, setCurrentSubject] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    WebApp.ready();
    WebApp.expand();
    loadSubjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getApiUrl = () => {
    const apiUrl = process.env.REACT_APP_API_URL;
    if (apiUrl) return apiUrl;
    // В production на Vercel используем относительный путь
    if (process.env.NODE_ENV === 'production' || window.location.hostname !== 'localhost') {
      return '';
    }
    return 'http://localhost:3001';
  };

  const loadSubjects = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${getApiUrl()}/api/subjects`);
      if (response.ok) {
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          const data = await response.json();
          setSubjects(data);
        } else {
          console.error('Unexpected response type:', contentType);
        }
      } else {
        console.error('Failed to load subjects:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('Failed to load subjects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubjectSelect = async (subjectId) => {
    try {
      setLoading(true);
      const response = await fetch(`${getApiUrl()}/api/subjects/${subjectId}`);
      if (response.ok) {
        const data = await response.json();
        setCurrentSubject(data);
        setView('subject');
      }
    } catch (error) {
      console.error('Failed to load subject:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUploaded = () => {
    loadSubjects();
    setView('list');
  };

  const handleBack = () => {
    if (view === 'subject') {
      setView('list');
      setCurrentSubject(null);
    } else if (view === 'upload') {
      setView('list');
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>📚 Cards</h1>
        {view !== 'list' && (
          <button className="back-button" onClick={handleBack}>
            ← Назад
          </button>
        )}
        {view === 'list' && (
          <button className="upload-button" onClick={() => setView('upload')}>
            + Загрузить
          </button>
        )}
      </header>

      <main className="app-main">
        {loading && <div className="loading">Загрузка...</div>}
        
        {view === 'list' && !loading && (
          <SubjectList subjects={subjects} onSelect={handleSubjectSelect} />
        )}

        {view === 'subject' && !loading && currentSubject && (
          <SubjectView subject={currentSubject} />
        )}

        {view === 'upload' && !loading && (
          <FileUpload onUploaded={handleFileUploaded} />
        )}
      </main>
    </div>
  );
}

export default App;
