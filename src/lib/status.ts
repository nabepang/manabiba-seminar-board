import { Seminar, SeminarStatus } from '@/types';

export function getSeminarStatus(seminar: Seminar, now: Date = new Date()): SeminarStatus {
  try {
    const start = new Date(`${seminar.date}T${seminar.startTime}:00`);
    const end = new Date(`${seminar.date}T${seminar.endTime}:00`);

    if (now < start) return 'upcoming';
    if (now >= start && now <= end) return 'ongoing';
    return 'completed';
  } catch {
    return 'upcoming';
  }
}

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

export function formatJapaneseDate(dateStr: string): string {
  try {
    const [y, m, d] = dateStr.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekday = WEEKDAYS[date.getDay()];
    return `${month}/${day}(${weekday})`;
  } catch {
    return dateStr;
  }
}

export function formatFullJapaneseDate(dateStr: string): string {
  try {
    const [y, m, d] = dateStr.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekday = WEEKDAYS[date.getDay()];
    return `${year}年${month}月${day}日(${weekday})`;
  } catch {
    return dateStr;
  }
}

export function isWithinNextTwoWeeks(dateStr: string, now: Date = new Date()): boolean {
  try {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const twoWeeksLater = new Date(today);
    twoWeeksLater.setDate(today.getDate() + 14);
    twoWeeksLater.setHours(23, 59, 59, 999);

    const [y, m, d] = dateStr.split('-').map(Number);
    const targetDate = new Date(y, m - 1, d);

    return targetDate >= today && targetDate <= twoWeeksLater;
  } catch {
    return false;
  }
}
