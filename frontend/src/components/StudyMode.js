import React, { useState, useEffect, useMemo } from 'react';
import './StudyMode.css';

function StudyMode({ subject, randomOrder, onExit }) {
  // Определяем порядок карточек ОДИН РАЗ при старте
  const orderedQuestions = useMemo(() => {
    if (randomOrder) {
      // Создаём копию и перемешиваем один раз
      return [...subject.questions].sort(() => Math.random() - 0.5);
    }
    return subject.questions;
  }, [subject.questions, randomOrder]);

  // Отслеживаем карточки, на которых был показан ответ (просмотренные)
  const [viewedIndices, setViewedIndices] = useState(new Set());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnswerVisible, setIsAnswerVisible] = useState(false);

  // Получаем текущую карточку
  const currentQuestion = orderedQuestions[currentIndex];
  
  // Проверяем, есть ли ещё непросмотренные карточки
  const hasUnviewedCards = viewedIndices.size < orderedQuestions.length;
  const remainingCount = orderedQuestions.length - viewedIndices.size;

  // При смене карточки сбрасываем видимость ответа
  useEffect(() => {
    setIsAnswerVisible(false);
  }, [currentIndex]);

  const handleCardClick = () => {
    if (!isAnswerVisible) {
      setIsAnswerVisible(true);
      // Отмечаем карточку как просмотренную, когда показываем ответ
      if (!viewedIndices.has(currentIndex)) {
        setViewedIndices(prev => new Set([...prev, currentIndex]));
      }
    }
  };

  const handleNext = () => {
    if (currentIndex < orderedQuestions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  // Если все карточки просмотрены и мы на последней, показываем сообщение
  if (!hasUnviewedCards && currentIndex === orderedQuestions.length - 1 && isAnswerVisible) {
    return (
      <div className="study-mode">
        <div className="study-complete">
          <h2>🎉 Обучение завершено!</h2>
          <p>Вы просмотрели все карточки</p>
          <button className="exit-study-button" onClick={onExit}>
            Вернуться к обзору
          </button>
        </div>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="study-mode">
        <div className="study-error">
          <p>Нет доступных карточек</p>
          <button className="exit-study-button" onClick={onExit}>
            Вернуться к обзору
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="study-mode">
      <div className="study-header">
        <button className="exit-study-button-small" onClick={onExit}>
          ← Выход
        </button>
        <div className="study-progress">
          Карточка {currentIndex + 1} из {orderedQuestions.length}
          {remainingCount > 0 && ` • Осталось: ${remainingCount}`}
        </div>
      </div>

      <div className="study-card-container">
        <div 
          className={`study-card ${isAnswerVisible ? 'answer-visible' : ''}`}
          onClick={handleCardClick}
        >
          <div className="study-question">
            <div className="study-question-label">Вопрос:</div>
            <div className="study-question-text">{currentQuestion.question}</div>
          </div>
          
          {isAnswerVisible && (
            <div className="study-answer">
              <div className="study-answer-label">Ответ:</div>
              <div className="study-answer-text">{currentQuestion.answer}</div>
            </div>
          )}

          {!isAnswerVisible && (
            <div className="study-hint">
              Нажмите на карточку, чтобы увидеть ответ
            </div>
          )}
        </div>
      </div>

      <div className="study-navigation">
        <button 
          className="nav-button prev-button"
          onClick={handlePrevious}
          disabled={currentIndex === 0}
        >
          ← Предыдущий
        </button>
        <button 
          className="nav-button next-button"
          onClick={handleNext}
          disabled={currentIndex === orderedQuestions.length - 1}
        >
          Следующий →
        </button>
      </div>
    </div>
  );
}

export default StudyMode;
