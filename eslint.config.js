import React, { useEffect, useState } from 'react';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import {
  LuListChecks,
  LuCalendarClock,
  LuCheckCircle2,
  LuClock,
  LuFlame,
  LuTriangleAlert,
} from 'react-icons/lu';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';
import { PriorityBadge } from '../components/Badges';
import { dashboardAPI, taskAPI } from '../api/services';
import { formatRelativeDue } from '../utils/format';
import { useAuth } from '../context/AuthContext';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler);

const Dashboard = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [weeklyHours, setWeeklyHours] = useState([]);
  const [subjectDist, setSubjectDist] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [summaryRes, hoursRes, distRes] = await Promise.all([
        dashboardAPI.summary(),
        dashboardAPI.weeklyStudyHours(),
        dashboardAPI.subjectDistribution(),
      ]);
      setSummary(summaryRes.data.data);
      setWeeklyHours(hoursRes.data.data);
      setSubjectDist(distRes.data.data);
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleComplete = async (id) => {
    try {
      await taskAPI.toggleComplete(id);
      toast.success('Task updated');
      loadData();
    } catch (err) {
      toast.error('Failed to update task');
    }
  };

  const lineData = {
    labels: weeklyHours.map((d) =>
      new Date(d.date).toLocaleDateString('en-US', { weekday: 'short' })
    ),
    datasets: [
      {
        label: 'Hours Studied',
        data: weeklyHours.map((d) => d.hours),
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99,102,241,0.15)',
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: '#6366f1',
      },
    ],
  };

  const doughnutData = {
    labels: subjectDist.map((s) => s.name),
    datasets: [
      {
        data: subjectDist.map((s) => s.hours),
        backgroundColor: subjectDist.map((s) => s.color),
        borderWidth: 0,
      },
    ],
  };

  return (
    <DashboardLayout title={`Hi, ${user?.name?.split(' ')[0] || 'there'} 👋`}>
      {loading || !summary ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card h-24 animate-pulse bg-slate-100 dark:bg-slate-800" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              icon={LuListChecks}
              label="Today's Tasks"
              value={summary.todaysTasks.length}
              sublabel={`${summary.pendingTasksCount} pending overall`}
              color="indigo"
            />
            <StatCard
              icon={LuCheckCircle2}
              label="Completed Tasks"
              value={summary.completedTasksCount}
              sublabel={`out of ${summary.totalTasksCount} total`}
              color="green"
            />
            <StatCard
              icon={LuClock}
              label="Study Hours (Week)"
              value={summary.studyHoursThisWeek}
              sublabel={`Goal: ${user?.studyGoalHoursPerWeek || 10}h / week`}
              color="cyan"
            />
            <StatCard
              icon={LuTriangleAlert}
              label="Overdue Tasks"
              value={summary.overdueCount}
              sublabel="Needs attention"
              color={summary.overdueCount > 0 ? 'red' : 'orange'}
            />
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Weekly Study Hours Chart */}
            <div className="card p-5 lg:col-span-2">
              <h3 className="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-200">
                Study Hours — Last 7 Days
              </h3>
              <div className="h-64">
                <Line
                  data={lineData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                      y: { beginAtZero: true, ticks: { stepSize: 1 } },
                    },
                  }}
                />
              </div>
            </div>

            {/* Subject Distribution */}
            <div className="card p-5">
              <h3 className="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-200">
                Subject Distribution
              </h3>
              <div className="flex h-64 items-center justify-center">
                {subjectDist.length === 0 ? (
                  <p className="text-sm text-slate-400">No study sessions logged yet</p>
                ) : (
                  <Doughnut
                    data={doughnutData}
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

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Today's Tasks */}
            <div className="card p-5">
              <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                <LuFlame className="text-orange-500" size={16} /> Today's Tasks
              </h3>
              {summary.todaysTasks.length === 0 ? (
                <EmptyState
                  icon={LuListChecks}
                  title="Nothing due today"
                  message="Enjoy your free time or get ahead on upcoming work!"
                />
              ) : (
                <ul className="space-y-2">
                  {summary.todaysTasks.map((task) => (
                    <li
                      key={task._id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 dark:border-slate-800"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <input
                          type="checkbox"
                          checked={task.status === 'completed'}
                          onChange={() => handleToggleComplete(task._id)}
                          className="h-4 w-4 rounded accent-primary-600"
                        />
                        <div className="min-w-0">
                          <p
                            className={`truncate text-sm font-medium ${
                              task.status === 'completed'
                                ? 'text-slate-400 line-through'
                                : 'text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {task.title}
                          </p>
                          {task.subject && (
                            <span className="text-xs text-slate-400">{task.subject.name}</span>
                          )}
                        </div>
                      </div>
                      <PriorityBadge priority={task.priority} />
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Upcoming Deadlines */}
            <div className="card p-5">
              <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                <LuCalendarClock className="text-primary-500" size={16} /> Upcoming Deadlines
              </h3>
              {summary.upcomingDeadlines.length === 0 ? (
                <EmptyState
                  icon={LuCalendarClock}
                  title="No upcoming deadlines"
                  message="You're all caught up on future tasks."
                />
              ) : (
                <ul className="space-y-2">
                  {summary.upcomingDeadlines.map((task) => (
                    <li
                      key={task._id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 dark:border-slate-800"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-700 dark:text-slate-200">
                          {task.title}
                        </p>
                        <span className="text-xs text-slate-400">
                          {task.subject?.name || 'General'} • {formatRelativeDue(task.dueDate)}
                        </span>
                      </div>
                      <PriorityBadge priority={task.priority} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Subject-wise progress */}
          <div className="card mt-6 p-5">
            <h3 className="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-200">
              Subject-wise Progress
            </h3>
            {summary.subjectProgress.length === 0 ? (
              <EmptyState title="No subjects yet" message="Add subjects to start tracking progress." />
            ) : (
              <div className="space-y-4">
                {summary.subjectProgress.map((sp) => (
                  <div key={sp.subject._id}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
                        <span>{sp.subject.icon}</span> {sp.subject.name}
                      </span>
                      <span className="text-slate-400">
                        {sp.completedTasks}/{sp.totalTasks} tasks • {(sp.studyMinutes / 60).toFixed(1)}h
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${sp.progressPercent}%`, backgroundColor: sp.subject.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </DashboardLayout>
  );
};

export default Dashboard;
