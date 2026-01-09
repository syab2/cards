import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { id } = req.query;

    const subject = await prisma.subject.findUnique({
      where: { id },
      include: {
        questions: {
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!subject) {
      return res.status(404).json({ error: 'Subject not found' });
    }

    return res.status(200).json({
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
    console.error('Error fetching subject:', error);
    return res.status(500).json({ error: error.message });
  }
}
