// src/app/api/submissions/route.ts
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';
import _ from 'lodash';

const prisma = new PrismaClient();

export async function POST(req: Request) {
  // Add a try...catch block to handle any unexpected errors
  try {
    const session = await getServerSession(authOptions);

    // Add logging to see what the server receives
    console.log("Session in /api/submissions:", session);

    if (!session?.user?.id) {
      console.error("Authorization failed: No session or user ID found.");
      return NextResponse.json({ message: 'You must be logged in.' }, { status: 401 });
    }

    const body = await req.json();
    const { examId, answers } = body;

    if (!examId || !answers) {
        return NextResponse.json({ message: 'Missing examId or answers' }, { status: 400 });
    }

    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      include: { questions: true },
    });

    if (!exam) {
      return NextResponse.json({ message: 'Exam not found.' }, { status: 404 });
    }

    let correctCount = 0;
    const detailedAnswers = exam.questions.map(question => {
      const userAnswer = answers[question.id];
      const correctAnswer = question.correctAnswer as string[];
      const isCorrect = _.isEqual(userAnswer, correctAnswer);

      if (isCorrect) {
        correctCount++;
      }
      return {
        questionId: question.id,
        selectedAnswer: userAnswer || [],
        isCorrect,
      };
    });

    const score = (correctCount / exam.questions.length) * 100;

    const submission = await prisma.submission.create({
      data: {
        score,
        examId,
        userId: session.user.id,
        answers: {
          create: detailedAnswers,
        },
      },
    });

    return NextResponse.json({ submissionId: submission.id });

  } catch (error) {
    console.error("Fatal error in submission API:", error);
    return NextResponse.json({ message: 'An internal server error occurred.' }, { status: 500 });
  }
}