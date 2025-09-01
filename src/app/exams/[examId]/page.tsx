// src/app/exams/[examId]/page.tsx
import { getExamById } from "@/lib/data";
import ExamClient from "@/components/ExamClient";
import { redirect } from "next/navigation";

interface ExamPageProps {
  params: {
    examId: string;
  };
}

export default async function ExamPage({ params }: ExamPageProps) {
  const examId = params.examId;
  const examFromDb = await getExamById(examId);

  if (!examFromDb) {
    redirect("/");
  }

  const transformedExam = {
    ...examFromDb,
    questions: examFromDb.questions.map(q => ({
      ...q,
      options: (Array.isArray(q.options) ? q.options : []) as string[],
    })),
  };

  return <ExamClient exam={transformedExam} />;
}