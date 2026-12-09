/**
 * 福祉・教育AIまなびば セミナー予定共有掲示板 - Google Apps Script API
 *
 * ============================================================================
 * 【セットアップ・デプロイ手順】
 * ============================================================================
 * 1. スプレッドシートのシート（タブ）構成を確認してください:
 *    - タブ「seminars」: 1行目ヘッダー
 *      id, title, category_id, date, start_time, end_time, zoom_url, zoom_id,
 *      zoom_passcode, archive_url, archive_passcode, materials_url, notes,
 *      description, created_at, updated_at
 *    - タブ「categories」: 1行目ヘッダー
 *      id, name, sort_order
 *
 * 2. コードの貼り付け:
 *    - スプレッドシートのメニュー「拡張機能」>「Apps Script」を開く
 *    - デフォルトのコードをすべて削除し、このファイルの内容を貼り付けて保存する
 *
 * 3. スクリプトプロパティ (GAS_TOKEN) の設定:
 *    - Apps Script エディタ左メニュー「プロジェクトの設定」（歯車アイコン）を開く
 *    - 下部の「スクリプト プロパティ」>「スクリプト プロパティを追加」をクリック
 *    - プロパティ名: GAS_TOKEN
 *    - 値: Next.js 側の環境変数 GAS_TOKEN と同じ任意の合言葉（例: 長いランダム文字列）
 *    - 「スクリプト プロパティを保存」をクリック
 *
 * 4. ウェブアプリとしてデプロイ:
 *    - 右上の「デプロイ」>「新しいデプロイ」をクリック
 *    - 種類の選択（歯車アイコン）から「ウェブアプリ」を選択
 *    - 「次のユーザーとして実行」: 自分
 *    - 「アクセスできるユーザー」: 全員
 *    - 「デプロイ」をクリック（初回は承認画面が出るため、アカウント選択 > 詳細 > 安全ではないページに移動 > 許可）
 *    - 発行された「ウェブアプリ URL」（https://script.google.com/macros/s/.../exec）を
 *      Next.js / Vercel の環境変数 GAS_WEB_APP_URL に設定する
 *
 * 5. コードを更新した際の注意:
 *    - Code.gs を編集した後は、必ず「デプロイ」>「デプロイを管理」> 編集（鉛筆アイコン）>
 *      バージョンを「新バージョン」に変更して「デプロイ」を押してください。
 * ============================================================================
 */

var SEMINARS_SHEET_NAME = 'seminars';
var CATEGORIES_SHEET_NAME = 'categories';

var SEMINAR_HEADERS = [
  'id',
  'title',
  'category_id',
  'date',
  'start_time',
  'end_time',
  'zoom_url',
  'zoom_id',
  'zoom_passcode',
  'archive_url',
  'archive_passcode',
  'materials_url',
  'notes',
  'description',
  'created_at',
  'updated_at',
];

var CATEGORY_HEADERS = ['id', 'name', 'sort_order'];

/**
 * JSONレスポンスを生成する
 */
function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

/**
 * セル値を文字列として正規化する（Date型や数値型の変換に対応）
 */
function formatCellByHeader(header, rawValue, displayValue, timeZone) {
  if (rawValue === null || rawValue === undefined || rawValue === '') {
    return '';
  }

  if (header === 'sort_order') {
    var num = Number(rawValue);
    return isNaN(num) ? 0 : num;
  }

  if (header === 'date') {
    if (Object.prototype.toString.call(rawValue) === '[object Date]' && !isNaN(rawValue.getTime())) {
      return Utilities.formatDate(rawValue, timeZone, 'yyyy-MM-dd');
    }
    var dateStr = String(displayValue || rawValue).trim();
    // YYYY/M/D または YYYY-M-D を YYYY-MM-DD に正規化
    var match = dateStr.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
    if (match) {
      var m = ('0' + match[2]).slice(-2);
      var d = ('0' + match[3]).slice(-2);
      return match[1] + '-' + m + '-' + d;
    }
    return dateStr;
  }

  if (header === 'start_time' || header === 'end_time') {
    if (Object.prototype.toString.call(rawValue) === '[object Date]' && !isNaN(rawValue.getTime())) {
      return Utilities.formatDate(rawValue, timeZone, 'HH:mm');
    }
    var timeStr = String(displayValue || rawValue).trim();
    // H:mm または HH:mm:ss を HH:mm に正規化
    var timeMatch = timeStr.match(/^(\d{1,2}):(\d{2})/);
    if (timeMatch) {
      var hh = ('0' + timeMatch[1]).slice(-2);
      return hh + ':' + timeMatch[2];
    }
    return timeStr;
  }

  if (header === 'created_at' || header === 'updated_at') {
    if (Object.prototype.toString.call(rawValue) === '[object Date]' && !isNaN(rawValue.getTime())) {
      return rawValue.toISOString();
    }
    return String(rawValue);
  }

  // id, zoom_id, zoom_passcode, archive_passcode 等は数値として保存されていても必ず文字列として返す
  if (typeof rawValue === 'number') {
    return displayValue !== undefined && displayValue !== null && displayValue !== ''
      ? String(displayValue)
      : String(rawValue);
  }

  if (Object.prototype.toString.call(rawValue) === '[object Date]' && !isNaN(rawValue.getTime())) {
    return rawValue.toISOString();
  }

  return String(rawValue);
}

/**
 * シート全行をヘッダー基準のオブジェクト配列に変換する
 */
function readSheetObjects(sheet, timeZone) {
  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();
  if (lastRow < 2 || lastCol < 1) {
    return [];
  }

  var range = sheet.getRange(1, 1, lastRow, lastCol);
  var values = range.getValues();
  var displayValues = range.getDisplayValues();
  var headers = values[0].map(function (h) {
    return String(h || '').trim();
  });

  var rows = [];
  for (var r = 1; r < values.length; r++) {
    var rowValues = values[r];
    var rowDisplay = displayValues[r];
    var obj = {};
    for (var c = 0; c < headers.length; c++) {
      var header = headers[c];
      if (!header) continue;
      obj[header] = formatCellByHeader(header, rowValues[c], rowDisplay[c], timeZone);
    }
    if (!obj.id) {
      continue;
    }
    rows.push(obj);
  }
  return rows;
}

/**
 * シートの1行目ヘッダー配列を取得する
 */
function getSheetHeaders(sheet, fallbackHeaders) {
  var lastCol = sheet.getLastColumn();
  if (lastCol < 1) {
    sheet.getRange(1, 1, 1, fallbackHeaders.length).setValues([fallbackHeaders]);
    return fallbackHeaders.slice();
  }
  return sheet
    .getRange(1, 1, 1, lastCol)
    .getValues()[0]
    .map(function (h) {
      return String(h || '').trim();
    });
}

/**
 * id列が一致する行番号（1始まり）を検索する。見つからない場合は -1
 */
function findRowIndexById(sheet, headers, targetId) {
  var idColIndex = headers.indexOf('id');
  if (idColIndex === -1) {
    throw new Error('id column not found in sheet: ' + sheet.getName());
  }
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return -1;
  }
  var idDisplayValues = sheet.getRange(2, idColIndex + 1, lastRow - 1, 1).getDisplayValues();
  var idRawValues = sheet.getRange(2, idColIndex + 1, lastRow - 1, 1).getValues();
  var needle = String(targetId);

  for (var i = 0; i < idRawValues.length; i++) {
    if (String(idRawValues[i][0]) === needle || String(idDisplayValues[i][0]) === needle) {
      return i + 2; // 1行目がヘッダーなので +2
    }
  }
  return -1;
}

/**
 * 書き込み対象オブジェクトをシートのヘッダー順配列に整列する
 */
function buildRowValues(headers, obj, numericHeaders) {
  return headers.map(function (header) {
    var val = obj[header];
    if (val === null || val === undefined) {
      return '';
    }
    if (numericHeaders && numericHeaders.indexOf(header) !== -1) {
      var num = Number(val);
      return isNaN(num) ? 0 : num;
    }
    return String(val);
  });
}

/**
 * 指定行をテキスト書式('@')で書き込む（数値列のみ標準書式を維持可能）
 */
function writeRowAsText(sheet, rowNumber, headers, rowValues, numericHeaders) {
  var colCount = headers.length;
  var rowRange = sheet.getRange(rowNumber, 1, 1, colCount);
  rowRange.setNumberFormat('@');

  if (numericHeaders && numericHeaders.length > 0) {
    for (var i = 0; i < headers.length; i++) {
      if (numericHeaders.indexOf(headers[i]) !== -1) {
        sheet.getRange(rowNumber, i + 1).setNumberFormat('0');
      }
    }
  }

  rowRange.setValues([rowValues]);
}

/**
 * GETリクエスト処理: seminars と categories の全件をJSONで返す
 */
function doGet(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var timeZone = ss.getSpreadsheetTimeZone() || 'Asia/Tokyo';

    var seminarsSheet = ss.getSheetByName(SEMINARS_SHEET_NAME);
    var categoriesSheet = ss.getSheetByName(CATEGORIES_SHEET_NAME);

    if (!seminarsSheet) {
      return jsonResponse({ ok: false, error: 'Sheet "' + SEMINARS_SHEET_NAME + '" not found' });
    }
    if (!categoriesSheet) {
      return jsonResponse({ ok: false, error: 'Sheet "' + CATEGORIES_SHEET_NAME + '" not found' });
    }

    var seminars = readSheetObjects(seminarsSheet, timeZone);
    var categories = readSheetObjects(categoriesSheet, timeZone);

    return jsonResponse({
      ok: true,
      seminars: seminars,
      categories: categories,
    });
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: err && err.message ? err.message : String(err),
    });
  }
}

/**
 * POSTリクエスト処理: トークン検証・ロック取得後にCRUD操作を実行
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: 'Missing request body' });
    }

    var body;
    try {
      body = JSON.parse(e.postData.contents);
    } catch (parseErr) {
      return jsonResponse({ ok: false, error: 'Invalid JSON body' });
    }

    var expectedToken = PropertiesService.getScriptProperties().getProperty('GAS_TOKEN');
    if (!expectedToken || !body.token || body.token !== expectedToken) {
      return jsonResponse({ ok: false, error: 'Unauthorized: invalid token' });
    }

    var action = body.action;
    if (!action) {
      return jsonResponse({ ok: false, error: 'Missing action' });
    }

    if (!lock.tryLock(15000)) {
      return jsonResponse({ ok: false, error: 'Server is busy, please try again' });
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var timeZone = ss.getSpreadsheetTimeZone() || 'Asia/Tokyo';

    if (action === 'createSeminar') {
      var seminarsSheet = ss.getSheetByName(SEMINARS_SHEET_NAME);
      if (!seminarsSheet) {
        return jsonResponse({ ok: false, error: 'Sheet "' + SEMINARS_SHEET_NAME + '" not found' });
      }
      var headers = getSheetHeaders(seminarsSheet, SEMINAR_HEADERS);
      var input = body.seminar || {};
      if (!input.id || !input.title) {
        return jsonResponse({ ok: false, error: 'Seminar id and title are required' });
      }
      var newRowNumber = Math.max(seminarsSheet.getLastRow() + 1, 2);
      var rowValues = buildRowValues(headers, input, null);
      writeRowAsText(seminarsSheet, newRowNumber, headers, rowValues, null);

      var createdSeminar = {};
      for (var i = 0; i < headers.length; i++) {
        createdSeminar[headers[i]] = rowValues[i];
      }
      return jsonResponse({ ok: true, seminar: createdSeminar });
    }

    if (action === 'updateSeminar') {
      var seminarsSheetUpd = ss.getSheetByName(SEMINARS_SHEET_NAME);
      if (!seminarsSheetUpd) {
        return jsonResponse({ ok: false, error: 'Sheet "' + SEMINARS_SHEET_NAME + '" not found' });
      }
      var headersUpd = getSheetHeaders(seminarsSheetUpd, SEMINAR_HEADERS);
      var targetId = body.id;
      var updates = body.updates || {};
      if (!targetId) {
        return jsonResponse({ ok: false, error: 'Seminar id is required' });
      }

      var rowIdx = findRowIndexById(seminarsSheetUpd, headersUpd, targetId);
      if (rowIdx === -1) {
        return jsonResponse({ ok: false, error: 'Seminar not found: ' + targetId });
      }

      var existingRange = seminarsSheetUpd.getRange(rowIdx, 1, 1, headersUpd.length);
      var existingRaw = existingRange.getValues()[0];
      var existingDisp = existingRange.getDisplayValues()[0];
      var merged = {};
      for (var c = 0; c < headersUpd.length; c++) {
        var h = headersUpd[c];
        merged[h] = formatCellByHeader(h, existingRaw[c], existingDisp[c], timeZone);
      }

      Object.keys(updates).forEach(function (key) {
        if (key === 'id' || key === 'created_at') return;
        merged[key] = updates[key] === null || updates[key] === undefined ? '' : String(updates[key]);
      });

      var updatedRowValues = buildRowValues(headersUpd, merged, null);
      writeRowAsText(seminarsSheetUpd, rowIdx, headersUpd, updatedRowValues, null);

      return jsonResponse({ ok: true, seminar: merged });
    }

    if (action === 'deleteSeminar') {
      var seminarsSheetDel = ss.getSheetByName(SEMINARS_SHEET_NAME);
      if (!seminarsSheetDel) {
        return jsonResponse({ ok: false, error: 'Sheet "' + SEMINARS_SHEET_NAME + '" not found' });
      }
      var headersDel = getSheetHeaders(seminarsSheetDel, SEMINAR_HEADERS);
      var delId = body.id;
      if (!delId) {
        return jsonResponse({ ok: false, error: 'Seminar id is required' });
      }

      var delRowIdx = findRowIndexById(seminarsSheetDel, headersDel, delId);
      if (delRowIdx === -1) {
        return jsonResponse({ ok: false, error: 'Seminar not found: ' + delId });
      }

      seminarsSheetDel.deleteRow(delRowIdx);
      return jsonResponse({ ok: true, id: String(delId) });
    }

    if (action === 'createCategory') {
      var catSheet = ss.getSheetByName(CATEGORIES_SHEET_NAME);
      if (!catSheet) {
        return jsonResponse({ ok: false, error: 'Sheet "' + CATEGORIES_SHEET_NAME + '" not found' });
      }
      var catHeaders = getSheetHeaders(catSheet, CATEGORY_HEADERS);
      var catInput = body.category || {};
      if (!catInput.id || !catInput.name) {
        return jsonResponse({ ok: false, error: 'Category id and name are required' });
      }
      var catRowNum = Math.max(catSheet.getLastRow() + 1, 2);
      var catRowValues = buildRowValues(catHeaders, catInput, ['sort_order']);
      writeRowAsText(catSheet, catRowNum, catHeaders, catRowValues, ['sort_order']);

      var createdCat = {
        id: String(catInput.id),
        name: String(catInput.name),
        sort_order: Number(catInput.sort_order) || 0,
      };
      return jsonResponse({ ok: true, category: createdCat });
    }

    if (action === 'updateCategory') {
      var catSheetUpd = ss.getSheetByName(CATEGORIES_SHEET_NAME);
      if (!catSheetUpd) {
        return jsonResponse({ ok: false, error: 'Sheet "' + CATEGORIES_SHEET_NAME + '" not found' });
      }
      var catHeadersUpd = getSheetHeaders(catSheetUpd, CATEGORY_HEADERS);
      var catId = body.id;
      var catUpdates = body.updates || {};
      if (!catId) {
        return jsonResponse({ ok: false, error: 'Category id is required' });
      }

      var catRowIdx = findRowIndexById(catSheetUpd, catHeadersUpd, catId);
      if (catRowIdx === -1) {
        return jsonResponse({ ok: false, error: 'Category not found: ' + catId });
      }

      var catExistingRange = catSheetUpd.getRange(catRowIdx, 1, 1, catHeadersUpd.length);
      var catExistingRaw = catExistingRange.getValues()[0];
      var catExistingDisp = catExistingRange.getDisplayValues()[0];
      var catMerged = {};
      for (var ci = 0; ci < catHeadersUpd.length; ci++) {
        var ch = catHeadersUpd[ci];
        catMerged[ch] = formatCellByHeader(ch, catExistingRaw[ci], catExistingDisp[ci], timeZone);
      }

      if (catUpdates.name !== undefined) {
        catMerged.name = String(catUpdates.name);
      }
      if (catUpdates.sort_order !== undefined) {
        catMerged.sort_order = Number(catUpdates.sort_order) || 0;
      }

      var catUpdatedValues = buildRowValues(catHeadersUpd, catMerged, ['sort_order']);
      writeRowAsText(catSheetUpd, catRowIdx, catHeadersUpd, catUpdatedValues, ['sort_order']);

      return jsonResponse({ ok: true, category: catMerged });
    }

    if (action === 'deleteCategory') {
      var catSheetDel = ss.getSheetByName(CATEGORIES_SHEET_NAME);
      if (!catSheetDel) {
        return jsonResponse({ ok: false, error: 'Sheet "' + CATEGORIES_SHEET_NAME + '" not found' });
      }
      var catHeadersDel = getSheetHeaders(catSheetDel, CATEGORY_HEADERS);
      var catDelId = body.id;
      if (!catDelId) {
        return jsonResponse({ ok: false, error: 'Category id is required' });
      }

      var catDelRowIdx = findRowIndexById(catSheetDel, catHeadersDel, catDelId);
      if (catDelRowIdx === -1) {
        return jsonResponse({ ok: false, error: 'Category not found: ' + catDelId });
      }

      catSheetDel.deleteRow(catDelRowIdx);
      return jsonResponse({ ok: true, id: String(catDelId) });
    }

    return jsonResponse({ ok: false, error: 'Unknown action: ' + action });
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: err && err.message ? err.message : String(err),
    });
  } finally {
    try {
      lock.releaseLock();
    } catch (releaseErr) {
      // ignore lock release errors when lock wasn't acquired
    }
  }
}
