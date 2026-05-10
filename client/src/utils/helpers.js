import { format, formatDistanceToNow, isPast, isToday } from 'date-fns';

export const formatDate = (date) => {
  if (!date) return null;
  return format(new Date(date), 'MMM d, yyyy');
};

export const formatRelative = (date) => {
  if (!date) return null;
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

export const isDueSoon = (date) => {
  if (!date) return false;
  const d = new Date(date);
  const threeDays = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
  return d <= threeDays && !isPast(d);
};

export const isDueToday = (date) => {
  if (!date) return false;
  return isToday(new Date(date));
};

export const isOverdue = (date, status) => {
  if (!date || status === 'done') return false;
  return isPast(new Date(date));
};

export const getPriorityOrder = (priority) => {
  return { high: 0, medium: 1, low: 2 }[priority] ?? 1;
};

export const getStatusLabel = (status) => {
  return { todo: 'To Do', 'in-progress': 'In Progress', done: 'Done' }[status] ?? status;
};

export const getPriorityLabel = (priority) => {
  return { low: 'Low', medium: 'Medium', high: 'High' }[priority] ?? priority;
};

export const getErrorMessage = (error) => {
  return error?.response?.data?.message || error?.message || 'Something went wrong';
};
