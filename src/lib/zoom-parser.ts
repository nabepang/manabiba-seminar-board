export interface ParsedZoomResult {
  title?: string;
  date?: string;         // YYYY-MM-DD
  startTime?: string;    // HH:mm
  endTime?: string;      // HH:mm
  zoomUrl?: string;
  zoomId?: string;
  zoomPasscode?: string;
  rawText?: string;
}

export function parseZoomInvitation(text: string): ParsedZoomResult {
  const result: ParsedZoomResult = {
    rawText: text,
  };

  if (!text || typeof text !== 'string') {
    return result;
  }

  // 1. Zoom URL抽出 (https://...zoom.us/j/... または /w/...)
  const urlMatch = text.match(/https:\/\/[a-zA-Z0-9.-]*zoom\.us\/[jw]\/[0-9]+(?:\?[a-zA-Z0-9=&_-]+)?/i);
  if (urlMatch) {
    result.zoomUrl = urlMatch[0];
  }

  // 2. ミーティングID抽出
  const idMatch = text.match(/(?:ミーティング\s*ID|Meeting\s*ID|ミーティング番号|ID)[:：]\s*([0-9\s-]+)/i);
  if (idMatch) {
    result.zoomId = idMatch[1].replace(/[\s-]/g, '');
  } else {
    // URLからIDを補完
    if (result.zoomUrl) {
      const urlIdMatch = result.zoomUrl.match(/\/([0-9]{9,12})/);
      if (urlIdMatch) {
        result.zoomId = urlIdMatch[1];
      }
    }
  }

  // 3. パスコード抽出
  const pwdMatch = text.match(/(?:パスコード|Passcode|Password|パスワード|PW)[:：]\s*([a-zA-Z0-9]+)/i);
  if (pwdMatch) {
    result.zoomPasscode = pwdMatch[1].trim();
  } else if (result.zoomUrl) {
    // URLからpwdパラメータを抽出
    const urlPwdMatch = result.zoomUrl.match(/[?&]pwd=([a-zA-Z0-9]+)/);
    if (urlPwdMatch) {
      result.zoomPasscode = urlPwdMatch[1];
    }
  }

  // 4. トピック・タイトル抽出
  const topicMatch = text.match(/(?:トピック|Topic|件名|タイトル)[:：]\s*(.+)/i);
  if (topicMatch) {
    result.title = topicMatch[1].trim();
  }

  // 5. 日時抽出
  // パターンA: 2026年8月20日 または 2026/08/20 または 2026-08-20
  const fullDateMatch = text.match(/(\d{4})[年/-](\d{1,2})[月/-](\d{1,2})[日]?/);
  if (fullDateMatch) {
    const year = fullDateMatch[1];
    const month = fullDateMatch[2].padStart(2, '0');
    const day = fullDateMatch[3].padStart(2, '0');
    result.date = `${year}-${month}-${day}`;
  } else {
    // パターンB: 8月20日 (年がない場合は現在の年または直近)
    const shortDateMatch = text.match(/(\d{1,2})月(\d{1,2})日/);
    if (shortDateMatch) {
      const year = new Date().getFullYear();
      const month = shortDateMatch[1].padStart(2, '0');
      const day = shortDateMatch[2].padStart(2, '0');
      result.date = `${year}-${month}-${day}`;
    }
  }

  // 時間抽出 (例: 20:00〜21:30, 20:00 - 21:30, 20:00~21:00, 20:00)
  const timeRangeMatch = text.match(/(\d{1,2}:\d{2})\s*(?:〜|~|-|–|to)\s*(\d{1,2}:\d{2})/);
  if (timeRangeMatch) {
    const startParts = timeRangeMatch[1].split(':');
    const endParts = timeRangeMatch[2].split(':');
    result.startTime = `${startParts[0].padStart(2, '0')}:${startParts[1]}`;
    result.endTime = `${endParts[0].padStart(2, '0')}:${endParts[1]}`;
  } else {
    const singleTimeMatch = text.match(/(?:時間|開始|Time)[:：]?\s*(\d{1,2}:\d{2})/i);
    if (singleTimeMatch) {
      const parts = singleTimeMatch[1].split(':');
      result.startTime = `${parts[0].padStart(2, '0')}:${parts[1]}`;
      // デフォルトで1時間後をセット
      const startHour = parseInt(parts[0], 10);
      result.endTime = `${String((startHour + 1) % 24).padStart(2, '0')}:${parts[1]}`;
    }
  }

  return result;
}
