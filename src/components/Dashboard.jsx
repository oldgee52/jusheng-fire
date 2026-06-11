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
    <div>
      {/* 頂部同步狀態列 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: 700 }}>營運概況 Dashboard</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
            目前數據來源：<strong style={{ color: 'var(--accent-red)' }}>{syncStatus.source}</strong>
            {syncStatus.error && ` (連線異常: ${syncStatus.error})`}
          </p>
        </div>
        {settings.gasUrl && (
          <button 
            className="btn btn-secondary btn-sm" 
            onClick={onForceSync}
            disabled={syncStatus.syncing}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <SyncIcon className={syncStatus.syncing ? 'spin-animation' : ''} />
            {syncStatus.syncing ? '同步中...' : '手動同步'}
          </button>
        )}
      </div>

      {/* 數據統計格網 */}
      <div className="stat-grid">
        <div className="card stat-card" onClick={() => onNavigate('clients')} style={{ cursor: 'pointer' }}>
          <div className="stat-icon" style={{ color: '#00b0ff', backgroundColor: 'rgba(0, 176, 255, 0.1)' }}>
            <ClientsIcon />
          </div>
          <div className="stat-info">
            <span className="stat-label">檢查場所</span>
            <span className="stat-value">{totalClients}</span>
          </div>
        </div>

        <div className="card stat-card" onClick={() => onNavigate('equipment')} style={{ cursor: 'pointer' }}>
          <div className="stat-icon" style={{ color: '#ffc107', backgroundColor: 'rgba(255, 193, 7, 0.1)' }}>
            <EquipmentIcon />
          </div>
          <div className="stat-info">
            <span className="stat-label">列管設備總數</span>
            <span className="stat-value">{totalEq}</span>
          </div>
        </div>

        <div className="card stat-card" onClick={() => onNavigate('equipment')} style={{ cursor: 'pointer' }}>
          <div className="stat-icon" style={{ color: 'var(--accent-red)', backgroundColor: 'var(--accent-red-glow)' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">異常待修設備</span>
            <span className="stat-value" style={{ color: abnormalEq > 0 ? 'var(--accent-red)' : 'inherit' }}>{abnormalEq}</span>
          </div>
        </div>

        <div className="card stat-card" onClick={() => onNavigate('inspections')} style={{ cursor: 'pointer' }}>
          <div className="stat-icon" style={{ color: '#10b981', backgroundColor: 'rgba(16, 185, 129, 0.1)' }}>
            <InspectionIcon />
          </div>
          <div className="stat-info">
            <span className="stat-label">累計檢查紀錄</span>
            <span className="stat-value">{totalInspections}</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
        {/* 最近檢查紀錄 */}
        <div className="card" style={{ marginBottom: 0 }}>
          <div className="card-title">
            <span>最近消防檢查</span>
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('inspections')}>查看全部</button>
          </div>
          {recentInspections.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-secondary)' }}>
              目前尚無檢查紀錄，請點擊左側「新增檢查」開始。
            </div>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>檢查日期</th>
                    <th>檢查場所</th>
                    <th>檢查員</th>
                    <th>結果</th>
                  </tr>
                </thead>
                <tbody>
                  {recentInspections.map(ins => (
                    <tr key={ins.id}>
                      <td>{ins.date}</td>
                      <td style={{ fontWeight: 500 }}>{getClientName(ins.client_id)}</td>
                      <td>{ins.inspector}</td>
                      <td>
                        <span className={`badge ${ins.status === '合格' ? 'badge-success' : 'badge-danger'}`}>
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
        <div className="card" style={{ marginBottom: 0 }}>
          <div className="card-title">
            <span style={{ color: abnormalList.length > 0 ? 'var(--accent-red)' : 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              {abnormalList.length > 0 && <span className="status-dot status-offline" style={{ display: 'inline-block' }}></span>}
              異常故障設備告警 ({abnormalList.length})
            </span>
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('equipment')}>設備管理</button>
          </div>
          {abnormalList.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '32px', color: '#10b981' }}>✓</span>
              <span style={{ color: '#10b981', fontWeight: 600 }}>全系統設備狀態良好</span>
              <span>無任何異常故障設備</span>
            </div>
          ) : (
            <div style={{ maxHeight: '300px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {abnormalList.map(eq => (
                <div key={eq.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', backgroundColor: 'var(--bg-tertiary)', borderRadius: 'var(--border-radius-md)', borderLeft: '3px solid var(--accent-red)' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '14px' }}>{eq.name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                      {getClientName(eq.client_id)} · {eq.location}
                    </div>
                  </div>
                  <span className="badge badge-danger">異常</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* CSS 動畫樣式注入 */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .spin-animation {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
}
