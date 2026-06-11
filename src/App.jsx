import React, { useState, useEffect } from 'react';
import { db } from './services/db';
import Dashboard from './components/Dashboard';
import Clients from './components/Clients';
import Equipment from './components/Equipment';
import Inspections from './components/Inspections';
import Settings from './components/Settings';
import { 
  DashboardIcon, 
  ClientsIcon, 
  EquipmentIcon, 
  InspectionIcon, 
  SettingsIcon, 
  FireIcon 
} from './components/Icons';
import './App.css';

function App() {
  // 核心資料狀態
  const [clients, setClients] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [inspections, setInspections] = useState([]);
  
  // 系統設定與同步狀態
  const [settings, setSettings] = useState({ gasUrl: '', syncEnabled: false });
  const [syncStatus, setSyncStatus] = useState({
    source: 'LocalStorage',
    syncing: false,
    error: null
  });

  // 導航與介面狀態
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [navigationParams, setNavigationParams] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true); // 行動端預設收合

  // 載入資料
  const loadData = async (forceSync = false) => {
    if (forceSync) {
      setSyncStatus(prev => ({ ...prev, syncing: true }));
    }
    
    try {
      const res = await db.getAllData(forceSync);
      setClients(res.clients);
      setEquipment(res.equipment);
      setInspections(res.inspections);
      setSyncStatus({
        source: res.source,
        syncing: false,
        error: res.error || null
      });
    } catch (e) {
      setSyncStatus(prev => ({
        ...prev,
        syncing: false,
        error: e.message
      }));
    }
  };

  // 首次載入與設定初始化
  useEffect(() => {
    setSettings(db.getSettings());
    loadData();
    
    // 監聽螢幕寬度，在大螢幕時預設展開側邊欄
    const handleResize = () => {
      if (window.innerWidth > 768) {
        setSidebarCollapsed(false);
      } else {
        setSidebarCollapsed(true);
      }
    };
    
    handleResize(); // 執行一次
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 跨頁面跳轉導航輔助
  const handleNavigate = (tabName, params = null) => {
    if (params) {
      setNavigationParams(params);
    }
    setCurrentTab(tabName);
    // 在行動端導航後自動收合選單
    if (window.innerWidth <= 768) {
      setSidebarCollapsed(true);
    }
  };

  // 清除導航參數
  const handleClearNavigationParams = () => {
    setNavigationParams(null);
  };

  // 重整並強制與 Google Sheets 同步
  const handleForceSync = () => {
    loadData(true);
  };

  // ==================== CRUD 動作處理 ====================

  // 新增場所
  const handleAddClient = async (client) => {
    try {
      await db.addClient(client);
      await loadData();
    } catch (e) {
      alert(`新增場所失敗: ${e.message}`);
    }
  };

  // 新增設備
  const handleAddEquipment = async (eq) => {
    try {
      await db.addEquipment(eq);
      await loadData();
    } catch (e) {
      alert(`新增設備失敗: ${e.message}`);
    }
  };

  // 更新設備
  const handleUpdateEquipment = async (eq) => {
    try {
      await db.updateEquipment(eq);
      await loadData();
    } catch (e) {
      alert(`修改設備失敗: ${e.message}`);
    }
  };

  // 刪除設備
  const handleDeleteEquipment = async (id) => {
    try {
      await db.deleteEquipment(id);
      await loadData();
    } catch (e) {
      alert(`刪除設備失敗: ${e.message}`);
    }
  };

  // 新增安全檢查紀錄
  const handleAddInspection = async (ins) => {
    try {
      await db.addInspection(ins);
      await loadData();
      alert('檢查紀錄上傳成功，受檢設備狀態已同步更新！');
    } catch (e) {
      alert(`檢查紀錄上傳失敗 (已保留在本機快取): ${e.message}`);
    }
  };

  // 儲存設定變更
  const handleSaveSettings = (newSettings) => {
    db.saveSettings(newSettings);
    setSettings(newSettings);
    // 若開啟了同步且網址非空，儲存設定後自動進行一次強制同步以拉取雲端資料
    if (newSettings.gasUrl && newSettings.syncEnabled) {
      db.getAllData(true).then(res => {
        setClients(res.clients);
        setEquipment(res.equipment);
        setInspections(res.inspections);
        setSyncStatus({
          source: res.source,
          syncing: false,
          error: res.error || null
        });
      }).catch(e => {
        setSyncStatus(prev => ({
          ...prev,
          syncing: false,
          error: e.message
        }));
      });
    } else {
      // 若清空了網址或關閉同步，直接回歸純本機資料，並將連線錯誤清空
      loadData(false);
    }
  };

  // 匯入備份資料
  const handleImportData = (backupData) => {
    db.overwriteLocalData(backupData);
    loadData();
  };

  // 系統重設
  const handleResetData = () => {
    db.resetToDefault();
    setSettings({ gasUrl: '', syncEnabled: false });
    loadData();
  };

  // ==================== 頁面渲染分流 ====================
  const renderTabContent = () => {
    switch (currentTab) {
      case 'dashboard':
        return (
          <Dashboard 
            clients={clients} 
            equipment={equipment} 
            inspections={inspections} 
            settings={settings}
            syncStatus={syncStatus}
            onNavigate={handleNavigate}
            onForceSync={handleForceSync}
          />
        );
      case 'clients':
        return (
          <Clients 
            clients={clients} 
            equipment={equipment} 
            inspections={inspections}
            onAddClient={handleAddClient}
            onAddEquipment={handleAddEquipment}
            onNavigate={handleNavigate}
          />
        );
      case 'equipment':
        return (
          <Equipment 
            clients={clients} 
            equipment={equipment}
            onAddEquipment={handleAddEquipment}
            onUpdateEquipment={handleUpdateEquipment}
            onDeleteEquipment={handleDeleteEquipment}
          />
        );
      case 'inspections':
        return (
          <Inspections 
            clients={clients} 
            equipment={equipment} 
            inspections={inspections}
            onAddInspection={handleAddInspection}
            navigationParams={navigationParams}
            onClearNavigationParams={handleClearNavigationParams}
          />
        );
      case 'settings':
        return (
          <Settings 
            settings={settings}
            syncStatus={syncStatus}
            clients={clients}
            equipment={equipment}
            inspections={inspections}
            onSaveSettings={handleSaveSettings}
            onForceSync={handleForceSync}
            onImportData={handleImportData}
            onResetData={handleResetData}
          />
        );
      default:
        return <div>頁面不存在</div>;
    }
  };

  // 取得頁面中文標題
  const getTabTitle = () => {
    switch (currentTab) {
      case 'dashboard': return '儀表板';
      case 'clients': return '場所與客戶管理';
      case 'equipment': return '設備管理';
      case 'inspections': return '安全檢查申報';
      case 'settings': return '系統設定';
      default: return '消防安全系統';
    }
  };

  const isOnline = settings.gasUrl && settings.syncEnabled;

  return (
    <div className="flex min-h-screen bg-slate-50/40 relative">
      {/* 行動端遮罩 (側邊欄打開時) */}
      {!sidebarCollapsed && (
        <div 
          className="fixed inset-0 bg-slate-900/40 z-40 md:hidden backdrop-blur-sm"
          onClick={() => setSidebarCollapsed(true)}
        />
      )}

      {/* 側邊導覽列 */}
      <aside 
        className={`fixed md:sticky top-0 bottom-0 left-0 w-64 bg-white border-r border-slate-200 flex flex-col p-6 flex-shrink-0 z-50 transition-transform duration-300 md:translate-x-0 ${
          sidebarCollapsed ? '-translate-x-full' : 'translate-x-0'
        } h-screen`}
      >
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <span className="text-red-500 text-2xl">
              <FireIcon />
            </span>
            <span className="font-extrabold text-lg tracking-tight text-slate-800">巨盛消防設備</span>
          </div>
          <button 
            className="md:hidden text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition"
            onClick={() => setSidebarCollapsed(true)}
          >
            ✕
          </button>
        </div>

        <nav className="flex-1">
          <ul className="space-y-1">
            <li 
              className={`flex items-center gap-3.5 px-4 py-3 rounded-xl font-bold text-sm cursor-pointer transition duration-150 ${
                currentTab === 'dashboard' 
                  ? 'bg-red-50/70 text-red-500' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
              onClick={() => handleNavigate('dashboard')}
            >
              <DashboardIcon />
              <span>營運儀表板</span>
            </li>
            <li 
              className={`flex items-center gap-3.5 px-4 py-3 rounded-xl font-bold text-sm cursor-pointer transition duration-150 ${
                currentTab === 'clients' 
                  ? 'bg-red-50/70 text-red-500' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
              onClick={() => handleNavigate('clients')}
            >
              <ClientsIcon />
              <span>場所/客戶管理</span>
            </li>
            <li 
              className={`flex items-center gap-3.5 px-4 py-3 rounded-xl font-bold text-sm cursor-pointer transition duration-150 ${
                currentTab === 'equipment' 
                  ? 'bg-red-50/70 text-red-500' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
              onClick={() => handleNavigate('equipment')}
            >
              <EquipmentIcon />
              <span>消防設備管理</span>
            </li>
            <li 
              className={`flex items-center gap-3.5 px-4 py-3 rounded-xl font-bold text-sm cursor-pointer transition duration-150 ${
                currentTab === 'inspections' 
                  ? 'bg-red-50/70 text-red-500' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
              onClick={() => handleNavigate('inspections')}
            >
              <InspectionIcon />
              <span>新增安全檢查</span>
            </li>
            <li 
              className={`flex items-center gap-3.5 px-4 py-3 rounded-xl font-bold text-sm cursor-pointer transition duration-150 ${
                currentTab === 'settings' 
                  ? 'bg-red-50/70 text-red-500' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
              onClick={() => handleNavigate('settings')}
            >
              <SettingsIcon />
              <span>系統設定</span>
            </li>
          </ul>
        </nav>

        {/* 底部署標：同步連線狀態 */}
        <div className="mt-auto p-4 bg-slate-50 border border-slate-100 rounded-2xl">
          <div className="flex items-center gap-2.5">
            <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-amber-500'} animate-status-pulse`} />
            <span className="text-[11px] font-bold text-slate-500">
              {isOnline ? 'Google Sheet 雲端連線' : 'LocalStorage 本機模式'}
            </span>
          </div>
        </div>
      </aside>

      {/* 主內容區塊 */}
      <div className="flex-1 flex flex-col min-h-screen overflow-x-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 md:px-10 sticky top-0 z-30 shadow-sm shadow-slate-100/50">
          <div className="flex items-center gap-4">
            <button 
              className="md:hidden text-slate-500 hover:text-slate-800 p-2 rounded-lg hover:bg-slate-100 transition"
              onClick={() => setSidebarCollapsed(false)}
            >
              ☰
            </button>
            <h1 className="text-base md:text-lg font-extrabold text-slate-800">{getTabTitle()}</h1>
          </div>
          <div className="text-xs font-bold text-slate-400">
            <span>消防安檢點檢系統 v1.0.0</span>
          </div>
        </header>

        <section className="p-6 md:p-10 flex-1 max-w-[1600px] w-full mx-auto">
          {renderTabContent()}
        </section>
      </div>
    </div>
  );
}

export default App;
