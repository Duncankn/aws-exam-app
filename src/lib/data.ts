// src/lib/data.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function getExams() {
  try {
    const exams = await prisma.exam.findMany({
      select: {
        id: true,
        title: true,
      },
    });
    return exams;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch exams.');
  }
}

export async function getExamById(examId: string) {
  try {
    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      select: {
        id: true,
        title: true,
        questions: {
          select: {
            id: true,
            text: true,
            options: true, // We only send the options, not the answer
          },
        },
      },
    });
    return exam;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch exam.');
  }
}

export async function getUserSubmissions(userId: string) {
  try {
    const submissions = await prisma.submission.findMany({
      where: { userId: userId },
      select: {
        id: true,
        score: true,
        createdAt: true,
        exam: {
          select: {
            title: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc', // Show the most recent attempts first
      },
    });
    return submissions;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch user submissions.');
  }
}

export async function getCategories() {
  try {
    const categories = await prisma.category.findMany({
      select: {
        id: true,
        name: true,
        provider: true,
        description: true,
      },
    });
    return categories;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch categories.');
  }
}

// Add this to src/lib/data.ts
export async function getCategoryWithExams(categoryId: string) {
  try {
    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      include: {
        exams: {
          select: { id: true, title: true }
        }
      }
    });
    return category;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch category.');
  }
}

export async function getAllExamsWithCategory() {
  try {
    const exams = await prisma.exam.findMany({
      select: {
        id: true,
        title: true,
        category: {
          select: {
            id: true,
            name: true,
            provider: true,
          }
        }
      },
      orderBy: {
        category: {
          name: 'asc'
        }
      }
    });
    return exams;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch exams.');
  }
}