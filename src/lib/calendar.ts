import { Seminar } from '@/types';

export function generateGoogleCalendarUrl(seminar: Seminar): string {
  const startDateTime = `${seminar.date.replace(/-/g, '')}T${seminar.startTime.replace(':', '')}00`;
  const endDateTime = `${seminar.date.replace(/-/g, '')}T${seminar.endTime.replace(':', '')}00`;
  
  const details = [
    seminar.description || '',
    '',
    `【Zoom参加URL】: ${seminar.zoomUrl}`,
    seminar.zoomId ? `【ミーティングID】: ${seminar.zoomId}` : '',
    seminar.zoomPasscode ? `【パスコード】: ${seminar.zoomPasscode}` : '',
    seminar.materialsUrl ? `【配布資料】: ${seminar.materialsUrl}` : '',
    seminar.notes ? `【備考】: ${seminar.notes}` : '',
  ].filter(Boolean).join('\n');

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `【まなびば】${seminar.title}`,
    dates: `${startDateTime}/${endDateTime}`,
    details: details,
    location: seminar.zoomUrl,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
