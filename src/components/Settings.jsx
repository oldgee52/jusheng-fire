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
  const [gasUrl, setGasUrl] = useState((settings.gasUrl || '').trim());
  const [syncEnabled, setSyncEnabled] = useState(settings.syncEnabled || false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  // 測試連線
  const handleTestConnection = async () => {
    const trimmedUrl = gasUrl.trim();
    if (!trimmedUrl) {
      alert('請先輸入 Google Apps Script 網址');
      return;
    }
    setTesting(true);
    setTestResult(null);
    try {
      const res = await db.testConnection(trimmedUrl);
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
    const trimmedUrl = gasUrl.trim();
    onSaveSettings({
      gasUrl: trimmedUrl,
      syncEnabled: trimmedUrl ? syncEnabled : false // 沒填網址不能開啟同步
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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">系統整合設定</h2>
          <p className="text-slate-500 text-sm mt-1">
            設定雲端 Google Sheet 資料庫的對接，或者對本地快取資料進行備份與還原。
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Google 試算表對接設定 */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
          <div className="pb-4 border-b border-slate-100">
            <h3 className="text-lg font-bold text-slate-800">Google Sheet 資料庫設定</h3>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Google Apps Script 網頁應用程式 URL
              </label>
              <input
                type="url"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition"
                placeholder="https://script.google.com/macros/s/XXXXXX/exec"
                value={gasUrl}
                onChange={(e) => {
                  const val = e.target.value;
                  setGasUrl(val);
                  setTestResult(null);
                  if (!val.trim()) {
                    setSyncEnabled(false);
                  }
                }}
              />
              <span className="text-xs text-slate-400 mt-2 block leading-relaxed font-medium">
                請貼上您部署 Google Apps Script 後所產生的 Web App URL。
              </span>
            </div>

            {gasUrl.trim() && (
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 bg-slate-50 border border-slate-100 p-4 rounded-xl">
                <button 
                  type="button" 
                  className="px-3.5 py-2 bg-white hover:bg-slate-100 active:scale-[0.98] border border-slate-200 text-slate-700 font-bold text-xs rounded-lg transition shadow-sm flex-shrink-0" 
                  onClick={handleTestConnection}
                  disabled={testing}
                >
                  {testing ? '連線測試中...' : '測試連線'}
                </button>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="syncEnabled"
                    className="w-4 h-4 text-red-500 border-slate-300 rounded focus:ring-red-500 cursor-pointer"
                    checked={syncEnabled}
                    onChange={(e) => setSyncEnabled(e.target.checked)}
                  />
                  <label htmlFor="syncEnabled" className="text-xs font-bold text-slate-600 cursor-pointer select-none">
                    啟用 Google Sheets 自動同步
                  </label>
                </div>
              </div>
            )}

            {gasUrl.trim() && testResult && (
              <div className={`p-4 rounded-xl text-xs font-semibold border ${
                testResult.success 
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                  : 'bg-red-50 text-red-700 border-red-200'
              }`}>
                {testResult.message}
              </div>
            )}

            <button 
              type="submit" 
              className="px-5 py-2.5 bg-red-500 hover:bg-red-600 text-white font-semibold text-sm rounded-xl transition shadow-sm"
            >
              儲存設定
            </button>
          </form>
        </div>

        {/* 本地備份與資料重設 */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <div className="pb-4 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-800">資料備份與維護</h3>
            </div>
            
            <p className="text-slate-500 text-sm leading-relaxed font-medium">
              如果未設定 Google Sheet 或是想要手動留存，您可以將本地的場所、設備與檢查紀錄完整匯出成 JSON 備份檔，隨時上傳還原。
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <button 
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 active:scale-[0.98] border border-slate-200 text-slate-600 font-bold text-xs rounded-lg transition"
                onClick={handleExportBackup}
              >
                匯出 JSON 備份檔
              </button>

              <label className="px-4 py-2 bg-slate-100 hover:bg-slate-200 active:scale-[0.98] border border-slate-200 text-slate-600 font-bold text-xs rounded-lg transition cursor-pointer">
                還原 JSON 備份檔
                <input 
                  type="file" 
                  accept=".json" 
                  onChange={handleImportBackup} 
                  className="hidden" 
                />
              </label>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-6">
            <h4 className="text-sm font-bold text-red-500 uppercase tracking-wider mb-2">
              危險操作區
            </h4>
            <p className="text-slate-400 text-xs leading-relaxed mb-4">
              這將會清除您目前所有的自訂資料，並使設定失效，還原為初始的範例狀態。
            </p>
            <button 
              className="px-4 py-2 bg-white hover:bg-red-50 active:scale-[0.98] border border-red-200 hover:border-red-300 text-red-500 font-bold text-xs rounded-lg transition"
              onClick={handleResetData}
            >
              重設所有系統資料
            </button>
          </div>
        </div>
      </div>
      
      {/* 底部說明 */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-slate-800">
          💡 如何取得 Google Apps Script 網址？
        </h3>
        <ol className="text-slate-500 text-sm font-medium leading-relaxed list-decimal list-inside space-y-2.5">
          <li>
            前往您專案的主目錄中，閱讀 
            <a 
              href="file:///C:/Users/oldge/Documents/jushengFrie/README_GAS.md" 
              className="text-red-500 hover:text-red-650 font-bold underline mx-1"
            >
              README_GAS.md
            </a> 
            設定指南。
          </li>
          <li>
            新建一個 Google 試算表，進入「擴充功能」-「Apps Script」，複製並貼上
            <a 
              href="file:///C:/Users/oldge/Documents/jushengFrie/google_apps_script.js" 
              className="text-red-500 hover:text-red-650 font-bold underline mx-1"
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
