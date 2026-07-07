import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Line, Bar, Doughnut, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import DashboardLayout from '../components/DashboardLayout';
import { dashboardAPI } from '../api/services';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

const Analytics = () => {
  const [monthlyHours, setMonthlyHours] = useState([]);
  const [taskCompletion, setTaskCompletion] = useState(null);
  const [subjectDist, setSubjectDist] = useState([]);
  const [productivity, setProductivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [hoursRes, completionRes, distRes, prodRes] = await Promise.all([
          dashboardAPI.monthlyStudyHours(),
          dashboardAPI.taskCompletion(),
          dashboardAPI.subjectDistribution(),
          dashboardAPI.productivity(),
        ]);
        setMonthlyHours(hoursRes.data.data);
        setTaskCompletion(completionRes.data.data);
        setSubjectDist(distRes.data.data);
        setProductivity(prodRes.data.data);
      } catch (err) {
        toast.error('Failed to load analytics');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Analytics">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card h-72 animate-pulse bg-slate-100 dark:bg-slate-800" />
          ))}
        </div>
      </DashboardLayout>
    );
  }

  const monthlyLineData = {
    labels: monthlyHours.map((d) => new Date(d.date).getDate()),
    datasets: [
      {
        label: 'Hours Studied',
        data: monthlyHours.map((d) => d.hours),
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99,102,241,0.12)',
        fill: true,
        tension: 0.35,
        pointRadius: 2,
      },
    ],
  };

  const totalMonthHours = monthlyHours.reduce((s, d) => s + d.hours, 0);

  const completionDoughnut = {
    labels: ['Completed', 'In Progress', 'Pending'],
    datasets: [
      {
        data: [taskCompletion.completed, taskCompletion.inProgress, taskCompletion.pending],
        backgroundColor: ['#22c55e', '#3b82f6', '#94a3b8'],
        borderWidth: 0,
      },
    ],
  };

  const subjectPieData = {
    labels: subjectDist.map((s) => s.name),
    datasets: [
      {
        data: subjectDist.map((s) => s.hours),
        backgroundColor: subjectDist.map((s) => s.color),
        borderWidth: 0,
      },
    ],
  };

  const productivityBarData = {
    labels: productivity.map((d) => new Date(d.date).toLocaleDateString('en-US', { weekday: 'short' })),
    datasets: [
      {
        label: 'Tasks Completed',
        data: productivity.map((d) => d.tasksCompleted),
        backgroundColor: '#818cf8',
        borderRadius: 6,
        maxBarThickness: 36,
      },
    ],
  };

  return (
    <DashboardLayout title="Analytics">
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card p-4 text-center">
          <p className="text-xs font-medium uppercase text-slate-400">Hours This Month</p>
          <p className="mt-1 text-xl font-bold text-slate-800 dark:text-white">{totalMonthHours.toFixed(1)}h</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-xs font-medium uppercase text-slate-400">Tasks Completed</p>
          <p className="mt-1 text-xl font-bold text-slate-800 dark:text-white">{taskCompletion.completed}</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-xs font-medium uppercase text-slate-400">Completion Rate</p>
          <p className="mt-1 text-xl font-bold text-slate-800 dark:text-white">
            {taskCompletion.total > 0 ? Math.round((taskCompletion.completed / taskCompletion.total) * 100) : 0}%
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h3 className="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-200">
            Study Hours — Last 30 Days
          </h3>
          <div className="h-64">
            <Line
              data={monthlyLineData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true } },
              }}
            />
          </div>
        </div>

        <div className="card p-5">
          <h3 className="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-200">
            Weekly Productivity (Tasks Completed)
          </h3>
          <div className="h-64">
            <Bar
              data={productivityBarData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
              }}
            />
          </div>
        </div>

        <div className="card p-5">
          <h3 className="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-200">Task Status Breakdown</h3>
          <div className="flex h-64 items-center justify-center">
            <Doughnut
              data={completionDoughnut}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } } },
              }}
            />
          </div>
        </div>

        <div className="card p-5">
          <h3 className="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-200">Subject-wise Study Time</h3>
          <div className="flex h-64 items-center justify-center">
            {subjectDist.length === 0 ? (
              <p className="text-sm text-slate-400">No study sessions logged yet</p>
            ) : (
              <Pie
                data={subjectPieData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } } },
                }}
              />
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Analytics;
