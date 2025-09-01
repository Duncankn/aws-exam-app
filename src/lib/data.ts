// src/lib/data.ts
import { prisma } from './prisma';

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

export async function getExamById(examId: string, userId?: string | null) {
  const exam = await prisma.exam.findUnique({
    where: { id: examId },
    select: {
      id: true,
      title: true,
      categoryId: true,
      questions: {
        select: {
          id: true,
          text: true,
          options: true,
          correctAnswer: true,
        },
        orderBy: {
          id: 'asc',
        },
      },
    },
  });

  if (!exam) {
    return null;
  }

  let hasAccess = false;
  if (userId) {
    const entitlement = await prisma.entitlement.findUnique({
      where: {
        userId_categoryId: {
          userId: userId,
          categoryId: exam.categoryId,
        },
      },
    });
    hasAccess = !!entitlement;
  }

  // ✅ FIX: We no longer slice the questions here.
  // We return the full exam and the access status.
  return { ...exam, hasAccess };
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
            // ✅ ADD THIS RELATION to fetch the category name
            category: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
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

export async function getEntitledCategories(userId: string) {
  try {
    const entitlements = await prisma.entitlement.findMany({
      where: { userId: userId },
      include: {
        category: {
          include: {
            exams: {
              select: {
                id: true,
                title: true,
              },
              orderBy: {
                title: 'asc',
              },
            },
          },
        },
      },
    });
    // Return just the category data from the entitlements
    return entitlements.map(ent => ent.category);
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch user entitlements.');
  }
}