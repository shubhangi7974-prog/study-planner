import { format, formatDistanceToNow, isToday, isTomorrow, isPast, isYesterday } from 'date-fns';

export const formatDate = (date) => format(new Date(date), 'MMM d, yyyy');

export const formatDateTime = (date) => format(new Date(date), 'MMM d, yyyy • h:mm a');

export const formatRelativeDue = (date) => {
  const d = new Date(date);
  if (isToday(d)) return 'Today';
  if (isTomorrow(d)) return 'Tomorrow';
  if (isYesterday(d)) return 'Yesterday';
  return format(d, 'MMM d, yyyy');
};

export const isOverdue = (date, status) => {
  if (status === 'completed') return false;
  return isPast(new Date(date)) && !isToday(new Date(date));
};

export const timeAgo = (date) => formatDistanceToNow(new Date(date), { addSuffix: true });

export const minutesToHoursLabel = (minutes) => {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
};

export const SUBJECT_COLORS = [
  '#6366f1', '#22c55e', '#f97316', '#ec4899', '#06b6d4',
  '#a855f7', '#ef4444', '#eab308', '#14b8a6', '#3b82f6',
];

export const SUBJECT_ICONS = ['📘', '💻', '🧪', '📐', '🎨', '🌍', '📚', '🖥️', '🧬', '⚖️', '🎵', '🏛️'];
