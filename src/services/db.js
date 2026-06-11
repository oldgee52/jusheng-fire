// 消防檢查系統 - 資料服務層 (LocalStorage & Google Sheets Apps Script 直接連線版)

const LOCAL_STORAGE_KEYS = {
  CLIENTS: 'fire_inspect_clients',
  EQUIPMENT: 'fire_inspect_equipment',
  INSPECTIONS: 'fire_inspect_inspections',
  SETTINGS: 'fire_inspect_settings'
};

// 預設展示資料
const DEFAULT_CLIENTS = [
  { id: 'client-1', name: '台北巨盛辦公大樓', address: '台北市信義區信義路五段7號', contact_person: '張經理', phone: '0912-345-678', created_at: new Date().toISOString() },
  { id: 'client-2', name: '巨盛科技化學工廠', address: '桃園市中壢區中華路二段100號', contact_person: '李廠長', phone: '0923-456-789', created_at: new Date().toISOString() }
];

const DEFAULT_EQUIPMENT = [
  { id: 'eq-1', client_id: 'client-1', name: '1F 大廳乾粉滅火器', type: '滅火器', location: '1F 服務台旁', status: '正常', install_date: '2025-01-15', created_at: new Date().toISOString() },
  { id: 'eq-2', client_id: 'client-1', name: 'B1 機房二氧化碳滅火器', type: '滅火器', location: 'B1 電梯機房外', status: '正常', install_date: '2025-01-15', created_at: new Date().toISOString() },
  { id: 'eq-3', client_id: 'client-1', name: '3F 電腦室偵煙探測器', type: '探測器', location: '3F 機房天花板', status: '正常', install_date: '2024-11-20', created_at: new Date().toISOString() },
  { id: 'eq-4', client_id: 'client-1', name: '2F 走廊消防栓水帶', type: '消防栓', location: '2F 逃生梯口', status: '異常', install_date: '2023-06-10', created_at: new Date().toISOString() },
  { id: 'eq-5', client_id: 'client-2', name: '室外地上型消防栓', type: '消防栓', location: 'A棟大門外側', status: '正常', install_date: '2024-05-18', created_at: new Date().toISOString() },
  { id: 'eq-6', client_id: 'client-2', name: '防爆型偵煙感知器', type: '探測器', location: 'B棟生產線A區', status: '正常', install_date: '2025-02-10', created_at: new Date().toISOString() }
];

const DEFAULT_INSPECTIONS = [
  {
    id: 'ins-1',
    client_id: 'client-1',
    inspector: '王安全',
    date: '2026-05-10',
    status: '需改善',
    notes: '2F 消防栓發現水壓偏低，其餘大廳與機房滅火器及偵煙器皆正常。',
    item_details: JSON.stringify({
      'eq-1': { status: '正常', comment: '壓力足夠，無外觀破損' },
      'eq-2': { status: '正常', comment: '指針在綠色範圍，插銷正常' },
      'eq-3': { status: '正常', comment: '測試鳴響與信號正常' },
      'eq-4': { status: '異常', comment: '出水壓力不足，需調整閥門' }
    }),
    created_at: new Date().toISOString()
  }
];

// 初始化資料到 LocalStorage
const initLocalStorage = () => {
  if (!localStorage.getItem(LOCAL_STORAGE_KEYS.CLIENTS)) {
    localStorage.setItem(LOCAL_STORAGE_KEYS.CLIENTS, JSON.stringify(DEFAULT_CLIENTS));
  }
  if (!localStorage.getItem(LOCAL_STORAGE_KEYS.EQUIPMENT)) {
    localStorage.setItem(LOCAL_STORAGE_KEYS.EQUIPMENT, JSON.stringify(DEFAULT_EQUIPMENT));
  }
  if (!localStorage.getItem(LOCAL_STORAGE_KEYS.INSPECTIONS)) {
    localStorage.setItem(LOCAL_STORAGE_KEYS.INSPECTIONS, JSON.stringify(DEFAULT_INSPECTIONS));
  }
  if (!localStorage.getItem(LOCAL_STORAGE_KEYS.SETTINGS)) {
    localStorage.setItem(LOCAL_STORAGE_KEYS.SETTINGS, JSON.stringify({ gasUrl: '', syncEnabled: false }));
  }
};

initLocalStorage();

// API Helper for Google Sheets
const fetchFromGAS = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error('連線 Google Sheets 失敗');
  const res = await response.json();
  if (res.status === 'error') throw new Error(res.message);
  return res.data;
};

const postToGAS = async (url, action, payload) => {
  // 使用 text/plain 繞過 CORS Preflight (OPTIONS 預檢)
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify({ action, payload })
  });
  if (!response.ok) throw new Error('傳送資料至 Google Sheets 失敗');
  const res = await response.json();
  if (res.status === 'error') throw new Error(res.message);
  return res;
};

export const db = {
  // 設定相關
  getSettings() {
    return JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.SETTINGS)) || { gasUrl: '', syncEnabled: false };
  },
  
  saveSettings(settings) {
    localStorage.setItem(LOCAL_STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  },

  // 取得全部資料 (支援從 Sheet 同步或讀取 Local)
  async getAllData(forceSync = false) {
    const settings = this.getSettings();
    if (settings.gasUrl && (settings.syncEnabled || forceSync)) {
      try {
        const remoteData = await fetchFromGAS(settings.gasUrl);
        // 如果遠端有回傳資料，更新本地作為快取
        if (remoteData) {
          if (remoteData.clients) localStorage.setItem(LOCAL_STORAGE_KEYS.CLIENTS, JSON.stringify(remoteData.clients));
          if (remoteData.equipment) localStorage.setItem(LOCAL_STORAGE_KEYS.EQUIPMENT, JSON.stringify(remoteData.equipment));
          if (remoteData.inspections) localStorage.setItem(LOCAL_STORAGE_KEYS.INSPECTIONS, JSON.stringify(remoteData.inspections));
          return {
            clients: remoteData.clients,
            equipment: remoteData.equipment,
            inspections: remoteData.inspections,
            source: 'Google Sheets'
          };
        }
      } catch (e) {
        console.warn('同步遠端資料失敗，改為讀取本機快取:', e);
        return {
          ...this.getLocalDataOnly(),
          source: 'LocalStorage (離線模式)',
          error: e.message
        };
      }
    }
    return {
      ...this.getLocalDataOnly(),
      source: 'LocalStorage'
    };
  },

  getLocalDataOnly() {
    return {
      clients: JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.CLIENTS)) || [],
      equipment: JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.EQUIPMENT)) || [],
      inspections: JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.INSPECTIONS)) || []
    };
  },

  // 客戶/場所管理
  async addClient(client) {
    const newClient = { ...client, id: client.id || 'client-' + Date.now(), created_at: new Date().toISOString() };
    
    // 1. 寫入本地
    const clients = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.CLIENTS)) || [];
    clients.push(newClient);
    localStorage.setItem(LOCAL_STORAGE_KEYS.CLIENTS, JSON.stringify(clients));

    // 2. 同步遠端
    const settings = this.getSettings();
    if (settings.gasUrl && settings.syncEnabled) {
      try {
        await postToGAS(settings.gasUrl, 'addClient', newClient);
      } catch (e) {
        console.error('同步新增場所失敗，已保留在本機:', e);
        throw e;
      }
    }
    return newClient;
  },

  // 設備管理
  async addEquipment(eq) {
    const newEq = { ...eq, id: eq.id || 'eq-' + Date.now(), created_at: new Date().toISOString() };
    
    // 1. 寫入本地
    const equipment = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.EQUIPMENT)) || [];
    equipment.push(newEq);
    localStorage.setItem(LOCAL_STORAGE_KEYS.EQUIPMENT, JSON.stringify(equipment));

    // 2. 同步遠端
    const settings = this.getSettings();
    if (settings.gasUrl && settings.syncEnabled) {
      try {
        await postToGAS(settings.gasUrl, 'addEquipment', newEq);
      } catch (e) {
        console.error('同步新增設備失敗，已保留在本機:', e);
        throw e;
      }
    }
    return newEq;
  },

  async updateEquipment(updatedEq) {
    // 1. 寫入本地
    const equipment = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.EQUIPMENT)) || [];
    const idx = equipment.findIndex(e => e.id === updatedEq.id);
    if (idx !== -1) {
      equipment[idx] = { ...equipment[idx], ...updatedEq, updated_at: new Date().toISOString() };
      localStorage.setItem(LOCAL_STORAGE_KEYS.EQUIPMENT, JSON.stringify(equipment));
    }

    // 2. 同步遠端
    const settings = this.getSettings();
    if (settings.gasUrl && settings.syncEnabled) {
      try {
        await postToGAS(settings.gasUrl, 'updateEquipment', updatedEq);
      } catch (e) {
        console.error('同步更新設備失敗，已保留在本機:', e);
        throw e;
      }
    }
  },

  async deleteEquipment(id) {
    // 1. 寫入本地
    const equipment = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.EQUIPMENT)) || [];
    const filtered = equipment.filter(e => e.id !== id);
    localStorage.setItem(LOCAL_STORAGE_KEYS.EQUIPMENT, JSON.stringify(filtered));

    // 2. 同步遠端
    const settings = this.getSettings();
    if (settings.gasUrl && settings.syncEnabled) {
      try {
        await postToGAS(settings.gasUrl, 'deleteEquipment', { id });
      } catch (e) {
        console.error('同步刪除設備失敗，已在本機刪除:', e);
        throw e;
      }
    }
  },

  // 消防檢查紀錄
  async addInspection(inspection) {
    const newIns = { ...inspection, id: inspection.id || 'ins-' + Date.now(), created_at: new Date().toISOString() };
    
    // 1. 寫入本地檢查紀錄
    const inspections = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.INSPECTIONS)) || [];
    inspections.push(newIns);
    localStorage.setItem(LOCAL_STORAGE_KEYS.INSPECTIONS, JSON.stringify(inspections));

    // 2. 同步更新本地設備狀態
    const equipment = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.EQUIPMENT)) || [];
    const itemDetails = typeof newIns.item_details === 'string' 
      ? JSON.parse(newIns.item_details) 
      : newIns.item_details;

    // 將細項轉為字串形式保存，與 Sheet 欄位一致
    newIns.item_details = JSON.stringify(itemDetails);

    Object.keys(itemDetails).forEach(eqId => {
      const eqIdx = equipment.findIndex(e => e.id === eqId);
      if (eqIdx !== -1) {
        equipment[eqIdx].status = itemDetails[eqId].status;
      }
    });
    localStorage.setItem(LOCAL_STORAGE_KEYS.EQUIPMENT, JSON.stringify(equipment));

    // 3. 同步遠端
    const settings = this.getSettings();
    if (settings.gasUrl && settings.syncEnabled) {
      try {
        await postToGAS(settings.gasUrl, 'addInspection', newIns);
      } catch (e) {
        console.error('同步新增檢查紀錄失敗，已保留在本機快取:', e);
        throw e;
      }
    }
    return newIns;
  },

  // 測試與 GAS 連線
  async testConnection(url) {
    try {
      const data = await fetchFromGAS(url);
      return { success: true, data };
    } catch (e) {
      return { success: false, message: e.message };
    }
  },

  // 完全覆蓋本地資料（用於匯入或手動完全同步）
  overwriteLocalData(data) {
    if (data.clients) localStorage.setItem(LOCAL_STORAGE_KEYS.CLIENTS, JSON.stringify(data.clients));
    if (data.equipment) localStorage.setItem(LOCAL_STORAGE_KEYS.EQUIPMENT, JSON.stringify(data.equipment));
    if (data.inspections) localStorage.setItem(LOCAL_STORAGE_KEYS.INSPECTIONS, JSON.stringify(data.inspections));
  },

  // 清空本地資料並回復成預設值
  resetToDefault() {
    localStorage.setItem(LOCAL_STORAGE_KEYS.CLIENTS, JSON.stringify(DEFAULT_CLIENTS));
    localStorage.setItem(LOCAL_STORAGE_KEYS.EQUIPMENT, JSON.stringify(DEFAULT_EQUIPMENT));
    localStorage.setItem(LOCAL_STORAGE_KEYS.INSPECTIONS, JSON.stringify(DEFAULT_INSPECTIONS));
    localStorage.setItem(LOCAL_STORAGE_KEYS.SETTINGS, JSON.stringify({ gasUrl: '', syncEnabled: false }));
  }
};
