// src/components/ResultsChart.tsx
"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// In a real application, this data would be calculated from your submissions
// and the domains/topics associated with each question.
const placeholderData = [
  { name: 'Domain 1: AI/ML Fundamentals', score: 85 },
  { name: 'Domain 2: Generative AI', score: 92 },
  { name: 'Domain 3: Applications', score: 78 },
  { name: 'Domain 4: Responsible AI', score: 88 },
  { name: 'Domain 5: Security & Gov', score: 95 },
];

export default function ResultsChart() {
  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={placeholderData}
          margin={{
            top: 5,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} interval={0} angle={-10} textAnchor="end" height={50} />
          <YAxis domain={[0, 100]} />
          <Tooltip />
          <Legend />
          <Bar dataKey="score" fill="#3b82f6" name="Score (%)" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
