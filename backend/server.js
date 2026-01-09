import Fastify from 'fastify';
import cors from '@fastify/cors';
import multipart from '@fastify/multipart';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import { parseFile } from './routes/parse.js';

dotenv.config();

const prisma = new PrismaClient();
const fastify = Fastify({ logger: true });

// CORS
const corsOrigins = process.env.CORS_ORIGIN 
  ? process.env.CORS_ORIGIN.split(',').map(o => o.trim())
  : ['http://localhost:3000'];

await fastify.register(cors, {
  origin: corsOrigins,
  credentials: true,
});

// Multipart для загрузки файлов
await fastify.register(multipart, {
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
});

// Health check
fastify.get('/health', async (request, reply) => {
  return { status: 'ok' };
});

// Загрузка и парсинг файла
fastify.post('/api/subjects', async (request, reply) => {
  try {
    const data = await request.file();
    
    if (!data) {
      return reply.code(400).send({ error: 'No file uploaded' });
    }

    const buffer = await data.toBuffer();
    const text = buffer.toString('utf-8');
    const fileName = data.filename || 'unknown.txt';
    const subjectName = fileName.replace(/\.txt$/i, '');

    // Парсинг через OpenRouter
    const parsed = await parseFile(text);

    if (!parsed || !Array.isArray(parsed) || parsed.length === 0) {
      return reply.code(400).send({ error: 'Failed to parse file or no questions found' });
    }

    // Сохранение в БД
    const subject = await prisma.subject.create({
      data: {
        name: subjectName,
        fileName: fileName,
        originalText: text,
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

    return reply.code(201).send({
      id: subject.id,
      name: subject.name,
      fileName: subject.fileName,
      questionsCount: subject.questions.length,
      createdAt: subject.createdAt,
    });
  } catch (error) {
    fastify.log.error(error);
    return reply.code(500).send({ error: error.message });
  }
});

// Список всех предметов
fastify.get('/api/subjects', async (request, reply) => {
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

    return reply.send(
      subjects.map((s) => ({
        id: s.id,
        name: s.name,
        fileName: s.fileName,
        questionsCount: s._count.questions,
        createdAt: s.createdAt,
      }))
    );
  } catch (error) {
    fastify.log.error(error);
    return reply.code(500).send({ error: error.message });
  }
});

// Вопросы и ответы предмета
fastify.get('/api/subjects/:id', async (request, reply) => {
  try {
    const { id } = request.params;

    const subject = await prisma.subject.findUnique({
      where: { id },
      include: {
        questions: {
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!subject) {
      return reply.code(404).send({ error: 'Subject not found' });
    }

    return reply.send({
      id: subject.id,
      name: subject.name,
      fileName: subject.fileName,
      createdAt: subject.createdAt,
      questions: subject.questions.map((q) => ({
        id: q.id,
        question: q.question,
        answer: q.answer,
        order: q.order,
      })),
    });
  } catch (error) {
    fastify.log.error(error);
    return reply.code(500).send({ error: error.message });
  }
});

const start = async () => {
  try {
    // Инициализация Prisma и создание БД если нужно
    await prisma.$connect();
    fastify.log.info('Database connected');

    const port = process.env.PORT || 3001;
    await fastify.listen({ port, host: '0.0.0.0' });
    fastify.log.info(`Server listening on port ${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  await fastify.close();
  process.exit(0);
});

start();
