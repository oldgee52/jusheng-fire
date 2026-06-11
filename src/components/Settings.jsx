import React, { useState } from 'react';
import { SyncIcon } from './Icons';
import { db } from '../services/db';

export default function Settings({ 
  settings, 
  onSaveSettings, 
  onForceSync, 
  syncStatus, 
  clients, 
  equipment, 
  inspections, 
  onImportData, 
  onResetData 
}) {
  const [gasUrl, setGasUrl] = useState(settings.gasUrl || '');
  const [syncEnabled, setSyncEnabled] = useState(settings.syncEnabled || false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  // 測試連線
  const handleTestConnection = async () => {
    if (!gasUrl) {
      alert('請先輸入 Google Apps Script 網址');
      return;
    }
    setTesting(true);
    setTestResult(null);
    try {
      const res = await db.testConnection(gasUrl);
      if (res.success) {
        setTestResult({
          success: true,
          message: `連線成功！讀取到 ${res.data.clients?.length || 0} 個場所，${res.data.equipment?.length || 0} 件設備，${res.data.inspections?.length || 0} 筆檢查紀錄。`
        });
      } else {
        setTestResult({
          success: false,
          message: `連線失敗: ${res.message}`
        });
      }
    } catch (e) {
      setTestResult({
        success: false,
        message: `連線異常: ${e.message}`
      });
    } finally {
      setTesting(false);
    }
  };

  // 儲存設定
  const handleSave = (e) => {
    e.preventDefault();
    onSaveSettings({
      gasUrl,
      syncEnabled: gasUrl ? syncEnabled : false // 沒填網址不能開啟同步
    });
    alert('設定已儲存！');
  };

  // 匯出 JSON 備份
  const handleExportBackup = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(
      JSON.stringify({ clients, equipment, inspections }, null, 2)
    );
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `消防檢查資料備份_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // 匯入 JSON 備份
  const handleImportBackup = (e) => {
    const fileReader = new FileReader();
    const file = e.target.files[0];
    if (!file) return;

    fileReader.onload = (event) => {
      try {
        const parsedData = JSON.parse(event.target.result);
        if (!parsedData.clients || !parsedData.equipment || !parsedData.inspections) {
          throw new Error('JSON 格式不符 (缺少 clients, equipment 或 inspections 欄位)');
        }
        
        if (window.confirm('匯入備份檔將會完全覆蓋您目前的本地資料，確定要繼續嗎？')) {
          onImportData(parsedData);
          alert('資料還原成功！');
        }
      } catch (err) {
        alert(`匯入失敗: ${err.message}`);
      }
    };
    fileReader.readAsText(file);
    e.target.value = ''; // 清空檔案選擇器
  };

  // 重設資料
  const handleResetData = () => {
    if (window.confirm('⚠️ 警告：這將會清除您目前所有的檢查場所、設備與紀錄，並還原成出廠的範例資料。確定要繼續嗎？')) {
      onResetData();
      setGasUrl('');
      setSyncEnabled(false);
      alert('已成功重設為預設資料！');
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 700 }}>系統整合設定</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
          設定雲端 Google Sheet 資料庫的對接，或者對本機快取進行備份與還原。
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
        {/* Google 試算表對接設定 */}
        <div className="card" style={{ marginBottom: 0 }}>
          <div className="card-title">
            <span>Google Sheet 資料庫設定</span>
          </div>

          <form onSubmit={handleSave}>
            <div className="form-group">
              <label className="form-label">Google Apps Script 網頁應用程式 URL</label>
              <input
                type="url"
                className="form-control"
                placeholder="https://script.google.com/macros/s/XXXXXX/exec"
                value={gasUrl}
                onChange={(e) => {
                  setGasUrl(e.target.value);
                  setTestResult(null);
                }}
              />
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginTop: '6px' }}>
                請貼上您部署 Google Apps Script 後所產生的 Web App URL。
              </span>
            </div>

            {gasUrl && (
              <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary btn-sm" 
                  onClick={handleTestConnection}
                  disabled={testing}
                >
                  {testing ? '連線測試中...' : '測試連線'}
                </button>

                <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: 0 }}>
                  <input
                    type="checkbox"
                    id="syncEnabled"
                    checked={syncEnabled}
                    onChange={(e) => setSyncEnabled(e.target.checked)}
                    style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                  />
                  <label htmlFor="syncEnabled" style={{ fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>
                    啟用 Google Sheets 自動同步
                  </label>
                </div>
              </div>
            )}

            {testResult && (
              <div style={{ 
                padding: '12px 16px', 
                borderRadius: 'var(--border-radius-md)', 
                fontSize: '13px', 
                marginBottom: '20px',
                backgroundColor: testResult.success ? 'var(--accent-green-glow)' : 'var(--accent-red-glow)',
                color: testResult.success ? 'var(--accent-green-actual)' : 'var(--accent-red)',
                border: `1px solid ${testResult.success ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 77, 79, 0.2)'}`
              }}>
                {testResult.message}
              </div>
            )}

            <button type="submit" className="btn btn-primary">儲存設定</button>
          </form>
        </div>

        {/* 本地備份與資料重設 */}
        <div className="card" style={{ marginBottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="card-title">
              <span>資料備份與維護</span>
            </div>
            
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
              如果未設定 Google Sheet 或是想要手動留存，您可以將本地的場所、設備與檢查紀錄完整匯出成 JSON 備份檔，隨時上傳還原。
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
              <button className="btn btn-secondary" onClick={handleExportBackup}>
                匯出 JSON 備份檔
              </button>

              <label className="btn btn-secondary" style={{ cursor: 'pointer', display: 'inline-flex' }}>
                還原 JSON 備份檔
                <input 
                  type="file" 
                  accept=".json" 
                  onChange={handleImportBackup} 
                  style={{ display: 'none' }} 
                />
              </label>
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
            <h4 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--accent-red)', marginBottom: '8px' }}>
              危險操作區
            </h4>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
              這將會清除您目前所有的自訂資料，並使設定失效，還原為初始的範例狀態。
            </p>
            <button className="btn btn-secondary" onClick={handleResetData} style={{ color: 'var(--accent-red)', borderColor: 'rgba(255, 77, 79, 0.3)' }}>
              重設所有系統資料
            </button>
          </div>
        </div>
      </div>
      
      {/* 底部說明 */}
      <div className="card" style={{ marginTop: '24px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '12px' }}>
          💡 如何取得 Google Apps Script 網址？
        </h3>
        <ol style={{ fontSize: '14px', color: 'var(--text-secondary)', paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            前往您專案的主目錄中，閱讀 
            <a 
              href="file:///C:/Users/oldge/Documents/jushengFrie/README_GAS.md" 
              style={{ color: 'var(--accent-red)', textDecoration: 'underline', margin: '0 4px' }}
            >
              README_GAS.md
            </a> 
            設定指南。
          </li>
          <li>
            新建一個 Google 試算表，進入「擴充功能」-「Apps Script」，複製並貼上
            <a 
              href="file:///C:/Users/oldge/Documents/jushengFrie/google_apps_script.js" 
              style={{ color: 'var(--accent-red)', textDecoration: 'underline', margin: '0 4px' }}
            >
              google_apps_script.js
            </a>
            檔案內容。
          </li>
          <li>點選「部署」-「新增部署」，選取「網頁應用程式」，並設定存取權為「任何人 (Anyone)」。</li>
          <li>部署後複製所產生的 URL 貼入上方輸入框，即可將您的網頁與雲端試算表連通。</li>
        </ol>
      </div>
    </div>
  );
}
