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
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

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
    // 若開啟了同步，儲存設定後自動進行一次強制同步以拉取雲端資料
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

  return (
    <div className="app-container">
      {/* 側邊導覽列 */}
      <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-brand">
          <span className="sidebar-logo">
            <FireIcon />
          </span>
          <span className="sidebar-title">巨盛消防設備</span>
        </div>

        <nav style={{ flexGrow: 1 }}>
          <ul className="sidebar-menu">
            <li 
              className={`menu-item ${currentTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => handleNavigate('dashboard')}
            >
              <span className="menu-icon"><DashboardIcon /></span>
              <span>營運儀表板</span>
            </li>
            <li 
              className={`menu-item ${currentTab === 'clients' ? 'active' : ''}`}
              onClick={() => handleNavigate('clients')}
            >
              <span className="menu-icon"><ClientsIcon /></span>
              <span>場所/客戶管理</span>
            </li>
            <li 
              className={`menu-item ${currentTab === 'equipment' ? 'active' : ''}`}
              onClick={() => handleNavigate('equipment')}
            >
              <span className="menu-icon"><EquipmentIcon /></span>
              <span>消防設備管理</span>
            </li>
            <li 
              className={`menu-item ${currentTab === 'inspections' ? 'active' : ''}`}
              onClick={() => handleNavigate('inspections')}
            >
              <span className="menu-icon"><InspectionIcon /></span>
              <span>新增安全檢查</span>
            </li>
            <li 
              className={`menu-item ${currentTab === 'settings' ? 'active' : ''}`}
              onClick={() => handleNavigate('settings')}
            >
              <span className="menu-icon"><SettingsIcon /></span>
              <span>系統設定</span>
            </li>
          </ul>
        </nav>

        {/* 底部署標：同步連線狀態 */}
        <div className="sidebar-status">
          <div className="status-indicator">
            <span className={`status-dot ${settings.gasUrl && settings.syncEnabled ? 'status-online' : 'status-offline'}`}></span>
            <span>
              {settings.gasUrl && settings.syncEnabled ? 'Google Sheet 雲端連線' : 'LocalStorage 本機模式'}
            </span>
          </div>
        </div>
      </aside>

      {/* 主內容區塊 */}
      <main className="main-content">
        <header className="header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button 
              className="hamburger" 
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              style={{ display: window.innerWidth <= 768 ? 'block' : 'none' }}
            >
              ☰
            </button>
            <h1 className="header-title">{getTabTitle()}</h1>
          </div>
          <div className="header-meta">
            <span>消防安檢紀錄系統 v1.0.0</span>
          </div>
        </header>

        <section className="page-body">
          {renderTabContent()}
        </section>
      </main>
    </div>
  );
}

export default App;
