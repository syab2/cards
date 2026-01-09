import React, { useState } from 'react';
import ReviewMode from './ReviewMode';
import StudyMode from './StudyMode';
import './SubjectView.css';

function SubjectView({ subject }) {
  // Режим работы: 'review' или 'study'
  const [mode, setMode] = useState('review');
  // Настройка случайного порядка (сохраняется при переключении режимов)
  const [randomOrder, setRandomOrder] = useState(false);

  const handleStartStudy = () => {
    setMode('study');
  };

  const handleExitStudy = () => {
    setMode('review');
  };

  return (
    <div className="subject-view">
      {mode === 'review' && (
        <ReviewMode 
          subject={subject} 
          onStartStudy={handleStartStudy}
          randomOrder={randomOrder}
          onRandomOrderChange={setRandomOrder}
        />
      )}
      {mode === 'study' && (
        <StudyMode 
          subject={subject}
          randomOrder={randomOrder}
          onExit={handleExitStudy}
        />
      )}
    </div>
  );
}

export default SubjectView;
