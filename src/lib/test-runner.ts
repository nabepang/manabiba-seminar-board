import { parseZoomInvitation } from './zoom-parser';
import { generateGoogleCalendarUrl } from './calendar';
import { getSeminarStatus, formatJapaneseDate, isWithinNextTwoWeeks } from './status';
import { Seminar } from '../types';

function runTests() {
  console.log('--- Testing Zoom Invitation Parser ---');
  const sample1 = `トピック: 【実践】ChatGPTでサクッと作る！福祉施設・教室だより作成術
時間: 2026年9月10日 20:00 〜 21:30 大阪、東京
Zoomミーティングに参加する
https://us02web.zoom.us/j/81234567890?pwd=PasswordSecret123
ミーティングID: 812 3456 7890
パスコード: manabi2026`;

  const parsed1 = parseZoomInvitation(sample1);
  console.log('Parsed 1:', parsed1);

  if (
    parsed1.zoomUrl === 'https://us02web.zoom.us/j/81234567890?pwd=PasswordSecret123' &&
    parsed1.zoomId === '81234567890' &&
    parsed1.zoomPasscode === 'manabi2026' &&
    parsed1.date === '2026-09-10' &&
    parsed1.startTime === '20:00' &&
    parsed1.endTime === '21:30' &&
    parsed1.title?.includes('ChatGPT')
  ) {
    console.log('✅ Zoom Parser Test Passed!');
  } else {
    console.error('❌ Zoom Parser Test Failed!', parsed1);
    process.exit(1);
  }

  console.log('--- Testing Google Calendar URL Generator ---');
  const testSeminar: Seminar = {
    id: 'test-sem',
    title: '福祉・教育AI活用入門',
    categoryId: 'cat-1',
    date: '2026-09-15',
    startTime: '20:00',
    endTime: '21:30',
    zoomUrl: 'https://us02web.zoom.us/j/123456789',
    zoomId: '123 456 789',
    zoomPasscode: 'pwd123',
    materialsUrl: 'https://drive.google.com/sample',
    description: '概要テスト',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const calUrl = generateGoogleCalendarUrl(testSeminar);
  console.log('Google Calendar URL:', calUrl);
  if (calUrl.includes('https://calendar.google.com/calendar/render') && calUrl.includes('20260915T200000')) {
    console.log('✅ Google Calendar URL Generator Passed!');
  } else {
    console.error('❌ Google Calendar URL Generator Failed!');
    process.exit(1);
  }

  console.log('--- Testing Status Logic ---');
  const pastSeminar: Seminar = { ...testSeminar, date: '2020-01-01', startTime: '10:00', endTime: '11:00' };
  const futureSeminar: Seminar = { ...testSeminar, date: '2030-01-01', startTime: '10:00', endTime: '11:00' };

  if (getSeminarStatus(pastSeminar) === 'completed' && getSeminarStatus(futureSeminar) === 'upcoming') {
    console.log('✅ Status Logic Passed!');
  } else {
    console.error('❌ Status Logic Failed!');
    process.exit(1);
  }

  console.log('🎉 ALL TESTS PASSED SUCCESSFULLY!');
}

runTests();
