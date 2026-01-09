import { PrismaClient } from '@prisma/client';
import { parseFile } from '../backend/routes/parse.js';
import { tmpdir } from 'os';
import { writeFile, readFile, unlink } from 'fs/promises';
import { join } from 'path';

const prisma = new PrismaClient();

// Парсинг multipart/form-data для Vercel
async function parseMultipartFormData(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', async () => {
      try {
        const buffer = Buffer.concat(chunks);
        const boundary = req.headers['content-type'].split('boundary=')[1];
        const parts = buffer.toString('binary').split(`--${boundary}`);
        
        const formData = {};
        
        for (const part of parts) {
          if (!part.trim() || part.includes('--')) continue;
          
          const headerEnd = part.indexOf('\r\n\r\n');
          if (headerEnd === -1) continue;
          
          const headers = part.substring(0, headerEnd);
          const content = part.substring(headerEnd + 4, part.lastIndexOf('\r\n'));
          
          const nameMatch = headers.match(/name="([^"]+)"/);
          const filenameMatch = headers.match(/filename="([^"]+)"/);
          
          if (nameMatch) {
            const name = nameMatch[1];
            
            if (filenameMatch) {
              // Это файл
              const filename = filenameMatch[1];
              const tempPath = join(tmpdir(), `upload-${Date.now()}-${filename}`);
              await writeFile(tempPath, Buffer.from(content, 'binary'));
              
              formData[name] = {
                filename,
                filepath: tempPath,
                content: Buffer.from(content, 'binary'),
              };
            } else {
              // Это обычное поле
              formData[name] = content;
            }
          }
        }
        
        resolve(formData);
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'GET') {
    try {
      const subjects = await prisma.subject.findMany({
        select: {
          id: true,
          name: true,
          fileName: true,
          createdAt: true,
          _count: {
            select: { questions: true },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      return res.status(200).json(
        subjects.map((s) => ({
          id: s.id,
          name: s.name,
          fileName: s.fileName,
          questionsCount: s._count.questions,
          createdAt: s.createdAt,
        }))
      );
    } catch (error) {
      console.error('Error fetching subjects:', error);
      return res.status(500).json({ error: error.message });
    }
  }

  if (req.method === 'POST') {
    try {
      // Парсим multipart/form-data
      const formData = await parseMultipartFormData(req);
      const uploadedFile = formData.file;
      
      if (!uploadedFile || !uploadedFile.filepath) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      // Читаем содержимое файла
      const fileContent = await readFile(uploadedFile.filepath, 'utf-8');
      const fileName = uploadedFile.filename || 'unknown.txt';
      const subjectName = fileName.replace(/\.txt$/i, '');

      // Удаляем временный файл
      try {
        await unlink(uploadedFile.filepath);
      } catch (e) {
        // Игнорируем ошибки удаления
      }

      // Парсинг через OpenRouter
      const parsed = await parseFile(fileContent);

      if (!parsed || !Array.isArray(parsed) || parsed.length === 0) {
        return res.status(400).json({ error: 'Failed to parse file or no questions found' });
      }

      // Сохранение в БД
      const subject = await prisma.subject.create({
        data: {
          name: subjectName,
          fileName: fileName,
          originalText: fileContent,
          questions: {
            create: parsed.map((item, index) => ({
              question: item.question,
              answer: item.answer,
              order: index,
            })),
          },
        },
        include: {
          questions: true,
        },
      });

      return res.status(201).json({
        id: subject.id,
        name: subject.name,
        fileName: subject.fileName,
        questionsCount: subject.questions.length,
        createdAt: subject.createdAt,
      });
    } catch (error) {
      console.error('Error creating subject:', error);
      return res.status(500).json({ error: error.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
