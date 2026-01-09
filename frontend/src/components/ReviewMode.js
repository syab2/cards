import React, { useState } from 'react';
import './ReviewMode.css';

function ReviewMode({ subject, onStartStudy, randomOrder: initialRandomOrder, onRandomOrderChange }) {
  const [randomOrder, setRandomOrder] = useState(initialRandomOrder || false);
  const [expandedQuestions, setExpandedQuestions] = useState(new Set());

  const questions = randomOrder
    ? [...subject.questions].sort(() => Math.random() - 0.5)
    : subject.questions;

  const toggleQuestion = (questionId) => {
    const newExpanded = new Set(expandedQuestions);
    if (newExpanded.has(questionId)) {
      newExpanded.delete(questionId);
    } else {
      newExpanded.add(questionId);
    }
    setExpandedQuestions(newExpanded);
  };

  return (
    <div className="review-mode">
      <div className="review-header">
        <h2>{subject.name}</h2>
        <div className="review-controls">
          <div className="random-toggle">
            <label>
              <input
                type="checkbox"
                checked={randomOrder}
              onChange={(e) => {
                const newValue = e.target.checked;
                setRandomOrder(newValue);
                if (onRandomOrderChange) {
                  onRandomOrderChange(newValue);
                }
                setExpandedQuestions(new Set());
              }}
              />
              <span>Случайный порядок</span>
            </label>
          </div>
          <button className="start-study-button" onClick={onStartStudy}>
            Начать обучение
          </button>
        </div>
      </div>

      <div className="questions-list">
        {questions.map((q) => (
          <div key={q.id} className="question-card">
            <div
              className="question-header"
              onClick={() => toggleQuestion(q.id)}
            >
              <span className="question-text">{q.question}</span>
              <span className="question-toggle">
                {expandedQuestions.has(q.id) ? '▼' : '▶'}
              </span>
            </div>
            {expandedQuestions.has(q.id) && (
              <div className="answer-content">{q.answer}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default ReviewMode;
