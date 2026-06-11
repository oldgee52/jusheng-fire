/**
 * 消防檢查紀錄系統 - Google Apps Script 橋接程式碼
 * 
 * 使用方式：
 * 1. 在您的 Google 試算表（Google Sheet）中，點選選單的「擴充功能」 -> 「Apps Script」
 * 2. 清空原本的程式碼，並將此檔案的所有內容貼上
 * 3. 點選上方儲存按鈕（硬碟圖示）
 * 4. 點選右上角的「部署」 -> 「新增部署」
 * 5. 在左側齒輪圖示選擇「網頁應用程式 (Web App)」
 * 6. 設定如下：
 *    - 說明：消防檢查系統 API
 *    - 專案執行身分：您自己 (您的 Google 帳號)
 *    - 誰有存取權：任何人 (Anyone)
 * 7. 點選「部署」，並授予 Google 帳號授權（需要點選進階 -> 點選前往此指令碼）
 * 8. 複製產生的「網頁應用程式 URL」，稍後將貼回網頁的「系統設定」中。
 */

function doGet(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // 初始化工作表與欄位
  initSheets(ss);
  
  var clientsSheet = ss.getSheetByName("clients");
  var equipmentSheet = ss.getSheetByName("equipment");
  var inspectionsSheet = ss.getSheetByName("inspections");
  
  var data = {
    clients: getSheetData(clientsSheet),
    equipment: getSheetData(equipmentSheet),
    inspections: getSheetData(inspectionsSheet)
  };
  
  return ContentService.createTextOutput(JSON.stringify({ status: "success", data: data }))
    .setMimeType(ContentService.MimeType.JSON)
    .setHeader("Access-Control-Allow-Origin", "*");
}

function doPost(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  initSheets(ss);
  
  var postData;
  try {
    // 為了繞過瀏覽器的 CORS Preflight (OPTIONS) 限制，網頁端會使用 text/plain 發送 JSON
    postData = JSON.parse(e.postData.contents);
  } catch (err) {
    return jsonResponse({ status: "error", message: "解析 JSON 失敗: " + err.message });
  }
  
  var action = postData.action;
  var payload = postData.payload;
  
  if (action === "addClient") {
    var sheet = ss.getSheetByName("clients");
    sheet.appendRow([
      payload.id,
      payload.name,
      payload.address,
      payload.contact_person,
      payload.phone,
      new Date().toISOString()
    ]);
    return jsonResponse({ status: "success", message: "場所新增成功" });
  }
  
  if (action === "addEquipment") {
    var sheet = ss.getSheetByName("equipment");
    sheet.appendRow([
      payload.id,
      payload.client_id,
      payload.name,
      payload.type,
      payload.location,
      payload.status,
      payload.install_date,
      new Date().toISOString()
    ]);
    return jsonResponse({ status: "success", message: "設備新增成功" });
  }
  
  if (action === "addInspection") {
    var inspectionsSheet = ss.getSheetByName("inspections");
    // 新增檢查紀錄
    inspectionsSheet.appendRow([
      payload.id,
      payload.client_id,
      payload.inspector,
      payload.date,
      payload.status,
      payload.notes,
      JSON.stringify(payload.item_details), // 細項以 JSON 字串保存
      new Date().toISOString()
    ]);
    
    // 同步更新設備工作表 (equipment) 中對應設備的最新狀態
    var equipmentSheet = ss.getSheetByName("equipment");
    var eqData = equipmentSheet.getDataRange().getValues();
    var itemDetails = payload.item_details; // 格式: { equipmentId: { status: '正常'|'異常', comment: '...' } }
    
    for (var i = 1; i < eqData.length; i++) {
      var eqId = eqData[i][0]; // 第一欄為 ID
      if (itemDetails[eqId]) {
        // 更新狀態到第六欄 (status，即 F 欄)
        equipmentSheet.getRange(i + 1, 6).setValue(itemDetails[eqId].status);
      }
    }
    
    return jsonResponse({ status: "success", message: "檢查紀錄已新增，且設備狀態已同步更新" });
  }
  
  if (action === "updateEquipment") {
    var sheet = ss.getSheetByName("equipment");
    var dataRange = sheet.getDataRange().getValues();
    var found = false;
    for (var i = 1; i < dataRange.length; i++) {
      if (dataRange[i][0] === payload.id) {
        // 更新對應列的欄位
        sheet.getRange(i + 1, 3).setValue(payload.name);
        sheet.getRange(i + 1, 4).setValue(payload.type);
        sheet.getRange(i + 1, 5).setValue(payload.location);
        sheet.getRange(i + 1, 6).setValue(payload.status);
        sheet.getRange(i + 1, 7).setValue(payload.install_date);
        found = true;
        break;
      }
    }
    if (found) {
      return jsonResponse({ status: "success", message: "設備修改成功" });
    } else {
      return jsonResponse({ status: "error", message: "找不到該設備" });
    }
  }

  if (action === "deleteEquipment") {
    var sheet = ss.getSheetByName("equipment");
    var dataRange = sheet.getDataRange().getValues();
    for (var i = 1; i < dataRange.length; i++) {
      if (dataRange[i][0] === payload.id) {
        sheet.deleteRow(i + 1);
        return jsonResponse({ status: "success", message: "設備刪除成功" });
      }
    }
    return jsonResponse({ status: "error", message: "找不到該設備" });
  }
  
  return jsonResponse({ status: "error", message: "未知的 action: " + action });
}

// 輔助函式：回傳 JSON 並設定跨網域標頭
function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON)
    .setHeader("Access-Control-Allow-Origin", "*");
}

// 輔助函式：將工作表資料轉換為 JSON 陣列
function getSheetData(sheet) {
  var range = sheet.getDataRange();
  var values = range.getValues();
  if (values.length <= 1) return []; // 只有標題列
  
  var headers = values[0];
  var list = [];
  
  for (var i = 1; i < values.length; i++) {
    var row = values[i];
    var obj = {};
    for (var j = 0; j < headers.length; j++) {
      obj[headers[j]] = row[j];
    }
    list.push(obj);
  }
  return list;
}

// 輔助函式：確保工作表初始化，並寫入標題列
function initSheets(ss) {
  var sheets = {
    "clients": ["id", "name", "address", "contact_person", "phone", "created_at"],
    "equipment": ["id", "client_id", "name", "type", "location", "status", "install_date", "created_at"],
    "inspections": ["id", "client_id", "inspector", "date", "status", "notes", "item_details", "created_at"]
  };
  
  for (var name in sheets) {
    var sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
      sheet.appendRow(sheets[name]);
    }
  }
  
  // 如果有多餘的工作表（例如預設的 Sheet1 或 工作表1），將其刪除以保持整潔
  var defaultSheet = ss.getSheetByName("工作表1") || ss.getSheetByName("Sheet1");
  if (defaultSheet && ss.getSheets().length > 3) {
    try {
      ss.deleteSheet(defaultSheet);
    } catch(e) {}
  }
}
