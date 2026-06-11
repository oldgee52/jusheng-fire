import React from 'react';
import { ClientsIcon, EquipmentIcon, InspectionIcon, SyncIcon } from './Icons';

export default function Dashboard({ clients, equipment, inspections, settings, syncStatus, onNavigate, onForceSync }) {
  // 統計計算
  const totalClients = clients.length;
  const totalEq = equipment.length;
  const abnormalEq = equipment.filter(e => e.status === '異常').length;
  const totalInspections = inspections.length;
  
  // 最近 5 筆檢查紀錄
  const recentInspections = [...inspections]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  // 所有的異常設備
  const abnormalList = equipment.filter(e => e.status === '異常');

  // 輔助函式：取得場所名稱
  const getClientName = (clientId) => {
    const client = clients.find(c => c.id === clientId);
    return client ? client.name : '未知場所';
  };

  return (
    <div className="space-y-8">
      {/* 頂部同步狀態列 */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">營運概況 Dashboard</h2>
          <p className="text-slate-500 text-sm mt-1">
            目前數據來源：
            <span className="font-semibold text-red-500">{syncStatus.source}</span>
            {syncStatus.error && <span className="text-red-600 font-medium ml-1"> (連線異常: {syncStatus.error})</span>}
          </p>
        </div>
        {settings.gasUrl && (
          <button 
            className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-slate-50 active:scale-[0.98] text-slate-700 border border-slate-200 font-semibold text-sm rounded-xl transition shadow-sm"
            onClick={onForceSync}
            disabled={syncStatus.syncing}
          >
            <SyncIcon className={`w-4 h-4 text-slate-500 ${syncStatus.syncing ? 'animate-spin' : ''}`} />
            <span>{syncStatus.syncing ? '同步中...' : '手動同步'}</span>
          </button>
        )}
      </div>

      {/* 數據統計格網 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div 
          className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition duration-200 flex items-center gap-5 cursor-pointer"
          onClick={() => onNavigate('clients')}
        >
          <div className="w-12 h-12 rounded-xl flex items-center justify-center text-sky-600 bg-sky-50 border border-sky-100">
            <ClientsIcon />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">檢查場所</span>
            <span className="text-3xl font-extrabold text-slate-800 mt-1 block leading-none">{totalClients}</span>
          </div>
        </div>

        <div 
          className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition duration-200 flex items-center gap-5 cursor-pointer"
          onClick={() => onNavigate('equipment')}
        >
          <div className="w-12 h-12 rounded-xl flex items-center justify-center text-amber-600 bg-amber-50 border border-amber-100">
            <EquipmentIcon />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">列管設備總數</span>
            <span className="text-3xl font-extrabold text-slate-800 mt-1 block leading-none">{totalEq}</span>
          </div>
        </div>

        <div 
          className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition duration-200 flex items-center gap-5 cursor-pointer"
          onClick={() => onNavigate('equipment')}
        >
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${abnormalEq > 0 ? 'text-red-600 bg-red-50 border-red-100' : 'text-slate-400 bg-slate-50 border-slate-100'} border`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">異常待修設備</span>
            <span className={`text-3xl font-extrabold mt-1 block leading-none ${abnormalEq > 0 ? 'text-red-500' : 'text-slate-800'}`}>{abnormalEq}</span>
          </div>
        </div>

        <div 
          className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition duration-200 flex items-center gap-5 cursor-pointer"
          onClick={() => onNavigate('inspections')}
        >
          <div className="w-12 h-12 rounded-xl flex items-center justify-center text-emerald-600 bg-emerald-50 border border-emerald-100">
            <InspectionIcon />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">累計檢查紀錄</span>
            <span className="text-3xl font-extrabold text-slate-800 mt-1 block leading-none">{totalInspections}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* 最近檢查紀錄 */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition duration-200">
          <div className="flex items-center justify-between pb-5 border-b border-slate-100 mb-5">
            <h3 className="text-lg font-bold text-slate-800">最近消防檢查</h3>
            <button 
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-xs rounded-lg transition"
              onClick={() => onNavigate('inspections')}
            >
              查看全部
            </button>
          </div>
          {recentInspections.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-sm">
              目前尚無檢查紀錄，請點擊左側「新增檢查」開始。
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="text-xs font-bold text-slate-400 uppercase border-b border-slate-100">
                    <th className="pb-3">檢查日期</th>
                    <th className="pb-3">檢查場所</th>
                    <th className="pb-3">檢查員</th>
                    <th className="pb-3 text-right">結果</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {recentInspections.map(ins => (
                    <tr key={ins.id} className="hover:bg-slate-50/50 transition">
                      <td className="py-3 text-slate-500 font-medium">{ins.date}</td>
                      <td className="py-3 font-semibold text-slate-700">{getClientName(ins.client_id)}</td>
                      <td className="py-3 text-slate-600">{ins.inspector}</td>
                      <td className="py-3 text-right">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          ins.status === '合格' 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                            : 'bg-red-50 text-red-700 border-red-200'
                        }`}>
                          {ins.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* 異常設備告警欄 */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition duration-200">
          <div className="flex items-center justify-between pb-5 border-b border-slate-100 mb-5">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              {abnormalList.length > 0 && (
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse inline-block" />
              )}
              <span>異常故障設備告警 ({abnormalList.length})</span>
            </h3>
            <button 
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-xs rounded-lg transition"
              onClick={() => onNavigate('equipment')}
            >
              設備管理
            </button>
          </div>
          {abnormalList.length === 0 ? (
            <div className="text-center py-10 flex flex-col items-center justify-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-500 flex items-center justify-center text-xl font-bold">
                ✓
              </div>
              <div>
                <h4 className="text-sm font-bold text-emerald-700">全系統設備狀態良好</h4>
                <p className="text-slate-400 text-xs mt-0.5">目前無任何異常故障設備。</p>
              </div>
            </div>
          ) : (
            <div className="max-h-[300px] overflow-y-auto space-y-3 pr-1">
              {abnormalList.map(eq => (
                <div 
                  key={eq.id} 
                  className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-xl hover:border-slate-200 transition"
                >
                  <div>
                    <h4 className="font-bold text-sm text-slate-700">{eq.name}</h4>
                    <p className="text-xs text-slate-400 mt-1">
                      {getClientName(eq.client_id)} · {eq.location}
                    </p>
                  </div>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
                    異常
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
