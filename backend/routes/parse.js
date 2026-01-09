/**
 * Парсинг текстового файла через OpenRouter (DeepSeek)
 * ИИ только структурирует текст, не переписывает его
 */

export async function parseFile(text) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  
  if (!apiKey) {
    throw new Error('OPENROUTER_API_KEY is not set');
  }

  const prompt = `Ты должен проанализировать текст и извлечь из него пары "вопрос - ответ".

КРИТИЧЕСКИЕ ТРЕБОВАНИЯ:
1. НЕ переписывай текст
2. НЕ улучшай формулировки
3. НЕ нормализуй смысл
4. Только структурируй: выдели вопрос и ответ точно как они написаны в исходном тексте

Верни ТОЛЬКО валидный JSON массив в формате:
[
  {
    "question": "№. Точный текст вопроса без изменений",
    "answer": "Точный текст ответа без изменений"
  }
]

Если формат неочевиден, всё равно попытайся корректно определить пары вопрос-ответ.

Исходный текст:
${text}`;

  try {
    // Создаём AbortController для таймаута (60 секунд)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 60000);

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': 'https://github.com/your-repo',
        'X-Title': 'Cards Telegram Mini App',
      },
      body: JSON.stringify({
        model: 'deepseek/deepseek-chat',
        messages: [
          {
            role: 'system',
            content: 'Ты помощник для структурирования учебных материалов. Твоя задача - извлечь пары вопрос-ответ из текста, сохраняя оригинальный текст без изменений.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.1,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenRouter API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;

    if (!content) {
      throw new Error('No content in API response');
    }

    // Парсим JSON ответ
    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch (e) {
      // Если ответ не в json_object формате, попробуем извлечь массив напрямую
      const arrayMatch = content.match(/\[[\s\S]*\]/);
      if (arrayMatch) {
        parsed = JSON.parse(arrayMatch[0]);
      } else {
        throw new Error('Failed to parse JSON from AI response');
      }
    }

    // Если ответ обёрнут в объект, извлекаем массив
    if (parsed.questions && Array.isArray(parsed.questions)) {
      return parsed.questions;
    }
    if (parsed.data && Array.isArray(parsed.data)) {
      return parsed.data;
    }
    if (Array.isArray(parsed)) {
      return parsed;
    }

    throw new Error('Unexpected response format from AI');
  } catch (error) {
    console.error('Parse error:', error);
    if (error.name === 'AbortError') {
      throw new Error('Request timeout: OpenRouter API не ответил в течение 60 секунд');
    }
    throw error;
  }
}
