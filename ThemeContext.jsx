import React, { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { LuChevronLeft, LuChevronRight } from 'react-icons/lu';
import DashboardLayout from '../components/DashboardLayout';
import { TypeBadge } from '../components/Badges';
import { taskAPI } from '../api/services';

const Calendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const loadTasks = async () => {
    setLoading(true);
    try {
      const from = new Date(year, month, 1).toISOString();
      const to = new Date(year, month + 1, 0, 23, 59, 59).toISOString();
      const res = await taskAPI.getAll({ from, to, sort: '' });
      setTasks(res.data.data);
    } catch (err) {
      toast.error('Failed to load calendar tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
    setSelectedDay(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [year, month]);

  const tasksByDay = useMemo(() => {
    const map = {};
    tasks.forEach((t) => {
      const day = new Date(t.dueDate).getDate();
      if (!map[day]) map[day] = [];
      map[day].push(t);
    });
    return map;
  }, [tasks]);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const today = new Date();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;

  const cells = [];
  for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const typeColors = {
    exam: 'bg-red-500',
    assignment: 'bg-purple-500',
    reminder: 'bg-cyan-500',
    task: 'bg-primary-500',
  };

  const monthLabel = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const changeMonth = (delta) => {
    setCurrentDate(new Date(year, month + delta, 1));
  };

  return (
    <DashboardLayout title="Calendar">
      <div className="card p-5">
        <div className="mb-5 flex items-center justify-between">
          <button onClick={() => changeMonth(-1)} className="btn-ghost !px-2">
            <LuChevronLeft size={20} />
          </button>
          <h3 className="text-lg font-semibold text-slate-800 dark:text-white">{monthLabel}</h3>
          <button onClick={() => changeMonth(1)} className="btn-ghost !px-2">
            <LuChevronRight size={20} />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-400 mb-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {cells.map((day, idx) => {
            if (day === null) return <div key={idx} className="h-20 sm:h-24" />;
            const dayTasks = tasksByDay[day] || [];
            const isToday = isCurrentMonth && today.getDate() === day;
            return (
              <button
                key={idx}
                onClick={() => setSelectedDay(day)}
                className={`h-20 rounded-lg border p-1.5 text-left transition-colors sm:h-24 ${
                  isToday
                    ? 'border-primary-400 bg-primary-50 dark:bg-primary-900/30'
                    : 'border-slate-100 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800'
                } ${selectedDay === day ? 'ring-2 ring-primary-400' : ''}`}
              >
                <span className={`text-xs font-semibold ${isToday ? 'text-primary-600 dark:text-primary-300' : 'text-slate-600 dark:text-slate-300'}`}>
                  {day}
                </span>
                <div className="mt-1 flex flex-wrap gap-1">
                  {dayTasks.slice(0, 3).map((t) => (
                    <span
                      key={t._id}
                      className={`h-1.5 w-1.5 rounded-full ${typeColors[t.type] || typeColors.task}`}
                      title={t.title}
                    />
                  ))}
                  {dayTasks.length > 3 && (
                    <span className="text-[10px] text-slate-400">+{dayTasks.length - 3}</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {selectedDay && (
        <div className="card mt-5 p-5">
          <h4 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
            {monthLabel.split(' ')[0]} {selectedDay}, {year}
          </h4>
          {(tasksByDay[selectedDay] || []).length === 0 ? (
            <p className="text-sm text-slate-400">No tasks or deadlines on this day.</p>
          ) : (
            <ul className="space-y-2">
              {tasksByDay[selectedDay].map((t) => (
                <li key={t._id} className="flex items-center justify-between rounded-lg border border-slate-100 p-3 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    {t.subject && (
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: t.subject.color }} />
                    )}
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{t.title}</span>
                  </div>
                  <TypeBadge type={t.type} />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400">
        {Object.entries(typeColors).map(([type, color]) => (
          <div key={type} className="flex items-center gap-1.5">
            <span className={`h-2 w-2 rounded-full ${color}`} />
            <span className="capitalize">{type}</span>
          </div>
        ))}
      </div>

      {loading && <p className="mt-3 text-xs text-slate-400">Refreshing…</p>}
    </DashboardLayout>
  );
};

export default Calendar;
