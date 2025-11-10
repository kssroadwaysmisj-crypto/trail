// BranchPerformanceDashboard.jsx
// React + Tailwind CSS dashboard using Recharts
// Setup instructions (quick):
// 1. Create React app (Vite or CRA). Example with Vite:
//    npm create vite@latest my-dashboard --template react
//    cd my-dashboard
// 2. Install dependencies:
//    npm install recharts xlsx file-saver
// 3. Install TailwindCSS following official instructions for your setup.
//    (https://tailwindcss.com/docs/guides/vite)
// 4. Put this file in src/components/BranchPerformanceDashboard.jsx
// 5. Import and use <BranchPerformanceDashboard /> in App.jsx
// 6. Run with: npm run dev (Vite) or npm start (CRA)

import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { saveAs } from 'file-saver';
import * as XLSX from 'xlsx';

// Sample data — pulled from your dataset (values in Lakhs)
const SAMPLE = [
  { branch: 'ARAKKONAM', budget: 179.6, achieved: 39.72, owned: 10.38, hired: 29.34, reqPerDay: 6.66 },
  { branch: 'ATHIPATTU', budget: 6.0, achieved: 0.16, owned: 0.16, hired: 0.0, reqPerDay: 0.28 },
  { branch: 'BOYAREDDYPALLI', budget: 65.3, achieved: 4.32, owned: 0.89, hired: 3.43, reqPerDay: 2.9 },
  { branch: 'CHILAMAKUR', budget: 10.0, achieved: 0.0, owned: 0.0, hired: 0.0, reqPerDay: 0.48 },
  { branch: 'COCHIN', budget: 108.6, achieved: 19.85, owned: 15.03, hired: 4.82, reqPerDay: 4.23 },
  { branch: 'KARIKALI', budget: 15.6, achieved: 2.61, owned: 0.49, hired: 2.12, reqPerDay: 0.62 },
  { branch: 'KARUR', budget: 52.8, achieved: 9.57, owned: 7.87, hired: 1.7, reqPerDay: 2.06 },
  { branch: 'KATPADI', budget: 2.65, achieved: 0.13, owned: 0.0, hired: 0.13, reqPerDay: 0.12 },
  { branch: 'KOLIMIGUNDLA', budget: 147.5, achieved: 5.65, owned: 2.58, hired: 3.07, reqPerDay: 6.75 },
  { branch: 'MUKTYALA', budget: 67.5, achieved: 3.76, owned: 2.1, hired: 1.65, reqPerDay: 3.04 },
  { branch: 'POTTANERI', budget: 50.65, achieved: 5.45, owned: 1.47, hired: 3.98, reqPerDay: 2.15 },
  { branch: 'SANKAGIRI', budget: 61.2, achieved: 8.94, owned: 0.0, hired: 8.94, reqPerDay: 2.49 },
  { branch: 'TADIPATRI', budget: 189.95, achieved: 30.9, owned: 10.72, hired: 20.18, reqPerDay: 7.57 },
  { branch: 'YERRAGUNTLA', budget: 37.0, achieved: 2.99, owned: 0.22, hired: 2.77, reqPerDay: 1.62 },
];

const COLORS = ['#2D6A4F', '#FFB703', '#3A86FF', '#EF476F', '#06D6A0', '#FFD166'];

export default function BranchPerformanceDashboard() {
  const [data] = useState(SAMPLE);
  const [selectedBranch, setSelectedBranch] = useState(null);

  const totals = useMemo(() => {
    const budget = data.reduce((s, r) => s + r.budget, 0);
    const achieved = data.reduce((s, r) => s + r.achieved, 0);
    const owned = data.reduce((s, r) => s + r.owned, 0);
    const hired = data.reduce((s, r) => s + r.hired, 0);
    const reqPerDay = data.reduce((s, r) => s + r.reqPerDay, 0);
    const yet = budget - achieved;
    return { budget, achieved, owned, hired, reqPerDay, yet };
  }, [data]);

  const enriched = useMemo(() => {
    return data.map((r) => ({
      ...r,
      yet: +(r.budget - r.achieved).toFixed(2),
      pctAchieved: +(r.achieved / (r.budget || 1) * 100).toFixed(1),
    }));
  }, [data]);

  function exportToExcel() {
    const ws = XLSX.utils.json_to_sheet(
      enriched.map((r) => ({ Branch: r.branch, Budget: r.budget, Achieved: r.achieved, YetToAchieve: r.yet, ReqPerDay: r.reqPerDay, Owned: r.owned, Hired: r.hired, Percent: r.pctAchieved + '%' }))
    );
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Branches');
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    saveAs(new Blob([wbout], { type: 'application/octet-stream' }), 'branch-performance.xlsx');
  }

  const pieData = [
    { name: 'Owned', value: totals.owned },
    { name: 'Hired', value: totals.hired },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold">📊 November Revenue Dashboard — KSS Roadways</h1>
            <p className="text-sm text-gray-600">Live overview of branch-wise performance, targets, and fleet contribution</p>
          </div>
          <div className="flex items-center gap-2">
            <select className="px-3 py-2 border rounded-md bg-white">
              <option>November</option>
              <option>December</option>
            </select>
            <button className="px-3 py-2 bg-white border rounded-md">🔄 Refresh</button>
            <button onClick={exportToExcel} className="px-3 py-2 bg-green-600 text-white rounded-md">⬇️ Export</button>
          </div>
        </header>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card title="🎯 Total Budget" value={`${totals.budget.toFixed(2)} L`} subtitle="Target for month" />
          <Card title="✅ Achieved" value={`${totals.achieved.toFixed(2)} L`} subtitle={`${((totals.achieved / (totals.budget || 1)) * 100).toFixed(1)}% achieved`} progress={(totals.achieved / (totals.budget || 1)) * 100} />
          <Card title="⏳ Yet to Achieve" value={`${totals.yet.toFixed(2)} L`} subtitle="Remaining target" />
          <Card title="⚡ Avg required/day" value={`${totals.reqPerDay.toFixed(2)} L/day`} subtitle="Sum of branch daily targets" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Bar chart (Target vs Achieved) */}
          <section className="col-span-2 bg-white rounded-xl shadow p-4">
            <h3 className="font-medium mb-2">Branch Performance — Target vs Achieved</h3>
            <div style={{ height: 360 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={enriched} margin={{ top: 10, right: 20, left: 0, bottom: 40 }}>
                  <XAxis dataKey="branch" angle={-30} textAnchor="end" interval={0} height={70} />
                  <YAxis />
                  <Tooltip formatter={(value) => `${value} L`} />
                  <Bar dataKey="budget" name="Budget" fill="#CBD5E1" />
                  <Bar dataKey="achieved" name="Achieved" fill="#2D6A4F" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 text-sm text-gray-600">* Branches with low % achievement are critical — sort the table to take action.</div>
          </section>

          {/* Pie chart Fleet Contribution */}
          <section className="bg-white rounded-xl shadow p-4">
            <h3 className="font-medium mb-2">Fleet Contribution (Owned vs Hired)</h3>
            <div style={{ width: '100%', height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={4} label>
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#3A86FF' : '#FFB703'} />
                    ))}
                  </Pie>
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-4">
              <div className="text-sm text-gray-700">Owned: <strong>{totals.owned.toFixed(2)} L</strong></div>
              <div className="text-sm text-gray-700">Hired: <strong>{totals.hired.toFixed(2)} L</strong></div>
            </div>
          </section>
        </div>

        {/* Branch Table + Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-xl shadow p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium">Branch Details</h3>
              <div className="text-sm text-gray-600">Click a row to see branch insights</div>
            </div>

            <div className="overflow-auto max-h-96">
              <table className="w-full text-sm">
                <thead className="text-left text-gray-500 border-b">
                  <tr>
                    <th className="py-2 px-2">Branch</th>
                    <th className="py-2 px-2">Target (L)</th>
                    <th className="py-2 px-2">Achieved (L)</th>
                    <th className="py-2 px-2">Yet (L)</th>
                    <th className="py-2 px-2">Req/Day</th>
                    <th className="py-2 px-2">Owned</th>
                    <th className="py-2 px-2">Hired</th>
                    <th className="py-2 px-2">% Ach</th>
                  </tr>
                </thead>
                <tbody>
                  {enriched.map((r, i) => (
                    <tr key={r.branch} onClick={() => setSelectedBranch(r)} className="hover:bg-gray-50 cursor-pointer">
                      <td className="py-3 px-2 font-medium">{r.branch}</td>
                      <td className="py-3 px-2">{r.budget.toFixed(2)}</td>
                      <td className="py-3 px-2">{r.achieved.toFixed(2)}</td>
                      <td className="py-3 px-2">{r.yet.toFixed(2)}</td>
                      <td className="py-3 px-2">{r.reqPerDay.toFixed(2)}</td>
                      <td className="py-3 px-2">{r.owned.toFixed(2)}</td>
                      <td className="py-3 px-2">{r.hired.toFixed(2)}</td>
                      <td className="py-3 px-2 w-36">
                        <div className="text-xs mb-1">{r.pctAchieved}%</div>
                        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div style={{ width: `${Math.min(r.pctAchieved, 100)}%` }} className={`h-2 rounded-full ${r.pctAchieved < 25 ? 'bg-red-500' : r.pctAchieved < 60 ? 'bg-yellow-400' : 'bg-green-500'}`}></div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <aside className="bg-white rounded-xl shadow p-4">
            <h3 className="font-medium mb-3">Insights</h3>
            <ul className="text-sm space-y-2">
              <li>• Top Performer (by %): <strong>{enriched.reduce((a,b)=> a.pctAchieved>a? a : b).branch}</strong> — check details by clicking rows.</li>
              <li>• Highest daily push required: <strong>{enriched.reduce((a,b)=> a.reqPerDay>b? a : b).branch}</strong></li>
              <li>• Fleet split: <strong>{((totals.hired/(totals.hired+totals.owned))*100).toFixed(0)}% Hired</strong></li>
            </ul>

            {selectedBranch ? (
              <div className="mt-4 p-3 bg-gray-50 rounded">
                <h4 className="text-sm font-semibold">{selectedBranch.branch} snapshot</h4>
                <div className="text-sm text-gray-700">Target: {selectedBranch.budget} L</div>
                <div className="text-sm text-gray-700">Achieved: {selectedBranch.achieved} L</div>
                <div className="text-sm text-gray-700">Yet to achieve: {selectedBranch.yet} L</div>
                <div className="text-sm text-gray-700">Req/day: {selectedBranch.reqPerDay} L</div>
                <div className="text-sm text-gray-700">Owned: {selectedBranch.owned} L • Hired: {selectedBranch.hired} L</div>
              </div>
            ) : (
              <div className="mt-4 text-sm text-gray-500">Click a branch row to see a quick snapshot.</div>
            )}

          </aside>
        </div>

        <footer className="mt-6 text-sm text-gray-500">Built with ❤️ · React + Tailwind + Recharts</footer>
      </div>
    </div>
  );
}


function Card({ title, value, subtitle, progress }) {
  return (
    <div className="bg-white rounded-xl shadow p-4 flex flex-col justify-between">
      <div>
        <div className="text-sm text-gray-500">{title}</div>
        <div className="text-xl font-semibold mt-1">{value}</div>
        {subtitle && <div className="text-xs text-gray-400 mt-1">{subtitle}</div>}
      </div>
      {typeof progress === 'number' && (
        <div className="mt-3">
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <div style={{ width: `${Math.min(progress, 100)}%` }} className="h-2 bg-green-500 rounded-full"></div>
          </div>
          <div className="text-xs text-gray-400 mt-1">Progress</div>
        </div>
      )}
    </div>
  );
}
