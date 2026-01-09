import React from 'react';
import './SubjectList.css';

function SubjectList({ subjects, onSelect }) {
  if (subjects.length === 0) {
    return (
      <div className="empty-state">
        <p>Нет загруженных предметов</p>
        <p className="hint">Загрузите .txt файл с вопросами и ответами</p>
      </div>
    );
  }

  return (
    <div className="subject-list">
      {subjects.map((subject) => (
        <div
          key={subject.id}
          className="subject-item"
          onClick={() => onSelect(subject.id)}
        >
          <div className="subject-name">{subject.name}</div>
          <div className="subject-meta">
            <span className="questions-count">
              {subject.questionsCount} вопросов
            </span>
            <span className="subject-date">
              {new Date(subject.createdAt).toLocaleDateString('ru-RU')}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default SubjectList;
