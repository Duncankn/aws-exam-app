// prisma/seed.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const categoriesData = [
  {
    name: 'AWS AI Practitioner (AIF-C01)',
    provider: 'AWS',
    description: 'Validate your foundational knowledge of artificial intelligence (AI) and machine learning (ML) concepts on the AWS Cloud.',
    exams: [
      {
        title: 'Mock Exam I',
        questions: [
          // Paste your 5 questions from Mock Exam I here
          // Example:
          {
            text: 'A retail company wants to analyze thousands of customer product reviews...',
            options: ['Amazon Transcribe', 'Amazon Comprehend', 'Amazon Rekognition', 'Amazon Lex'],
            correctAnswer: ['Amazon Comprehend'],
            rationale: 'Amazon Comprehend is an NLP service that uses machine learning to find insights...',
          },
          // ... more questions
        ],
      },
      {
        title: 'Mock Exam II',
        questions: [
          // Paste your 5 questions from Mock Exam II here
          // Example:
          {
            text: 'A media company has a large archive of historical interviews...',
            options: ['Amazon Comprehend', 'Amazon Transcribe', 'Amazon Polly', 'Amazon Lex'],
            correctAnswer: ['Amazon Transcribe'],
            rationale: 'Amazon Transcribe is an ASR service designed to convert audio...',
          },
          // ... more questions
        ],
      },
    ],
  },
  {
    name: 'AWS Cloud Practitioner (CLF-C02)',
    provider: 'AWS',
    description: 'Validate your overall understanding of the AWS Cloud. This is a foundational-level certification.',
    exams: [
      // You can add exams for this category later
    ],
  }
];


async function main() {
  console.log('Start seeding ...');
  // Clear old data
  await prisma.answer.deleteMany();
  await prisma.submission.deleteMany();
  await prisma.question.deleteMany();
  await prisma.exam.deleteMany();
  await prisma.category.deleteMany();

  for (const cat of categoriesData) {
    const newCategory = await prisma.category.create({
      data: {
        name: cat.name,
        provider: cat.provider,
        description: cat.description,
        exams: {
          create: cat.exams.map(exam => ({
            title: exam.title,
            questions: {
              create: exam.questions,
            },
          })),
        },
      },
    });
    console.log(`Created category: ${newCategory.name}`);
  }
  console.log('Seeding finished.');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
