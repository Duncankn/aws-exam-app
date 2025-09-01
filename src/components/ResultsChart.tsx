// src/components/ResultsChart.tsx
"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface ChartData {
  name: string;
  score: number;
}

interface ResultsChartProps {
  data: ChartData[];
}

export default function ResultsChart({ data }: ResultsChartProps) {
  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data} // Use the data passed in via props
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
          <Tooltip formatter={(value: number) => `${value.toFixed(2)}%`} />
          <Legend />
          <Bar dataKey="score" fill="#3b82f6" name="Score (%)" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
