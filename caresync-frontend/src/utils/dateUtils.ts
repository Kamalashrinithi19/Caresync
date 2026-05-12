import { formatInTimeZone } from 'date-fns-tz';

export const formatIST = (date: Date | string | number, formatStr: string = 'yyyy-MM-dd HH:mm:ss') => {
  const d = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date;
  return formatInTimeZone(d, 'Asia/Kolkata', formatStr);
};

export const getISTNow = () => {
  return formatInTimeZone(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HH:mm:ss');
};
