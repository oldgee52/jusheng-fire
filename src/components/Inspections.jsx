import React, { useState, useEffect } from 'react';
import { PlusIcon, SearchIcon, CloseIcon, CheckIcon } from './Icons';

export default function Inspections({ 
  clients, 
  equipment, 
  inspections, 
  onAddInspection, 
  navigationParams, 
  onClearNavigationParams 
}) {
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'new'
  const [selectedInsDetail, setSelectedInsDetail] = useState(null); // 當前查看細節的檢查紀錄

  // 新增檢查的 Form State
  const [selectedClientId, setSelectedClientId] = useState('');
  const [inspector, setInspector] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [itemDetails, setItemDetails] = useState({}); // { eqId: { status: '正常'|'異常', comment: '' } }

  // 監聽來自場所詳細頁面「安全檢查此場所」的導航跳轉
  useEffect(() => {
    if (navigationParams) {
      if (navigationParams.clientId) {
        setSelectedClientId(navigationParams.clientId);
        setViewMode('new');
        onClearNavigationParams();
      } else if (navigationParams.viewDetailId) {
        const ins = inspections.find(i => i.id === navigationParams.viewDetailId);
        if (ins) {
          setSelectedInsDetail(ins);
        }
        onClearNavigationParams();
      }
    }
  }, [navigationParams, inspections]);

  // 依場所動態載入設備並初始化勾選狀態
  useEffect(() => {
    if (selectedClientId) {
      const clientEq = equipment.filter(e => e.client_id === selectedClientId);
      const initialDetails = {};
      clientEq.forEach(eq => {
        initialDetails[eq.id] = {
          status: eq.status || '正常',
          comment: ''
        };
      });
      setItemDetails(initialDetails);
    } else {
      setItemDetails({});
    }
  }, [selectedClientId, equipment]);

  // 取得場所名稱
  const getClientName = (clientId) => {
    const client = clients.find(c => c.id === clientId);
    return client ? client.name : '未知場所';
  };

  // 取得場所地址
  const getClientAddress = (clientId) => {
    const client = clients.find(c => c.id === clientId);
    return client ? client.address : '';
  };

  // 修改個別設備的檢查狀態
  const handleItemStatusChange = (eqId, status) => {
    setItemDetails(prev => ({
      ...prev,
      [eqId]: {
        ...prev[eqId],
        status
      }
    }));
  };

  // 修改個別設備的檢查備註
  const handleItemCommentChange = (eqId, comment) => {
    setItemDetails(prev => ({
      ...prev,
      [eqId]: {
        ...prev[eqId],
        comment
      }
    }));
  };

  // 送出安全檢查
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedClientId) {
      alert('請選擇檢查場所');
      return;
    }
    if (!inspector) {
      alert('請填寫檢查人員');
      return;
    }

    // 判斷整體檢查結果是否合格 (若有任何一個設備為異常，則整體為不合格)
    let overallStatus = '合格';
    Object.values(itemDetails).forEach(item => {
      if (item.status === '異常') {
        overallStatus = '不合格';
      }
    });

    const inspectionRecord = {
      client_id: selectedClientId,
      inspector,
      date,
      status: overallStatus,
      notes,
      item_details: itemDetails
    };

    onAddInspection(inspectionRecord);
    
    // 重設表單並返回列表
    setSelectedClientId('');
    setInspector('');
    setDate(new Date().toISOString().split('T')[0]);
    setNotes('');
    setViewMode('list');
  };

  // 取得選取場所底下的所有設備
  const activeClientEq = equipment.filter(e => e.client_id === selectedClientId);

  return (
    <div>
      {viewMode === 'new' ? (
        /* ==================== 模式：新增消防檢查 ==================== */
        <div>
          <div style={{ marginBottom: '20px' }}>
            <span 
              onClick={() => setViewMode('list')} 
              style={{ color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '14px', fontWeight: 500 }}
            >
              ← 返回歷史紀錄
            </span>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '24px' }}>填寫安全檢查紀錄</h3>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                <div className="form-group">
                  <label className="form-label">受檢場所 *</label>
                  <select 
                    className="form-control"
                    required
                    value={selectedClientId}
                    onChange={(e) => setSelectedClientId(e.target.value)}
                  >
                    <option value="">-- 請選擇場所 --</option>
                    {clients.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">檢查人員 *</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="請輸入檢查員姓名"
                    required
                    value={inspector}
                    onChange={(e) => setInspector(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">檢查日期 *</label>
                  <input
                    type="date"
                    className="form-control"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
              </div>

              {/* 設備動態檢查表 */}
              {selectedClientId && (
                <div style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid var(--border-color)' }}>
                  <h4 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px', color: 'var(--accent-red)' }}>
                    場所設備現場狀態勾選 ({activeClientEq.length})
                  </h4>

                  {activeClientEq.length === 0 ? (
                    <div style={{ padding: '30px', textAlign: 'center', backgroundColor: 'var(--bg-tertiary)', borderRadius: 'var(--border-radius-md)', color: 'var(--text-secondary)' }}>
                      該場所尚未登錄任何設備。請先到「場所管理」或「設備管理」中為該場所新增消防設備。
                    </div>
                  ) : (
                    <div>
                      {activeClientEq.map(eq => {
                        const state = itemDetails[eq.id] || { status: '正常', comment: '' };
                        return (
                          <div key={eq.id} className="inspection-item-row">
                            <div className="inspection-item-info">
                              <span className="inspection-item-name">{eq.name}</span>
                              <span style={{ marginLeft: '10px', fontSize: '12px', padding: '2px 6px', backgroundColor: 'var(--bg-secondary)', borderRadius: '4px', color: 'var(--text-secondary)' }}>
                                {eq.type}
                              </span>
                              <div className="inspection-item-loc">放置位置: {eq.location}</div>
                            </div>

                            <div className="inspection-item-actions">
                              <input
                                type="text"
                                className="form-control"
                                placeholder="填寫檢驗評語 (如: 指針在綠色範圍)"
                                value={state.comment}
                                onChange={(e) => handleItemCommentChange(eq.id, e.target.value)}
                                style={{ width: '260px', padding: '8px 12px', fontSize: '13px' }}
                              />

                              <div className="switch-group">
                                <button
                                  type="button"
                                  className={`switch-btn ${state.status === '正常' ? 'active normal' : ''}`}
                                  onClick={() => handleItemStatusChange(eq.id, '正常')}
                                >
                                  正常
                                </button>
                                <button
                                  type="button"
                                  className={`switch-btn ${state.status === '異常' ? 'active abnormal' : ''}`}
                                  onClick={() => handleItemStatusChange(eq.id, '異常')}
                                >
                                  異常
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* 總結評語 */}
              <div className="form-group" style={{ marginTop: '24px' }}>
                <label className="form-label">安全檢查總結與改善建議</label>
                <textarea
                  className="form-control"
                  rows="3"
                  placeholder="請輸入本次檢查的綜合評估與建議..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  style={{ resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setViewMode('list')}>取消</button>
                <button type="submit" className="btn btn-primary" disabled={selectedClientId && activeClientEq.length === 0}>
                  送出安全檢查表
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : (
        /* ==================== 模式：歷史檢查清單 ==================== */
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <div>
              <h2 style={{ fontSize: '24px', fontWeight: 700 }}>消防安全檢查紀錄</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>記錄每次消防安全現場檢查結果，包含滅火設備、逃生通道等狀態申報。</p>
            </div>
            <button className="btn btn-primary" onClick={() => setViewMode('new')}>
              <PlusIcon /> 新增檢查
            </button>
          </div>

          <div className="card" style={{ padding: 0 }}>
            {inspections.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-secondary)' }}>
                目前尚無任何檢查紀錄。請點擊右上角新增安全檢查。
              </div>
            ) : (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>檢查日期</th>
                      <th>受檢場所</th>
                      <th>檢查人員</th>
                      <th>檢驗結果</th>
                      <th>綜合評估</th>
                      <th style={{ width: '100px', textAlign: 'center' }}>明細</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...inspections]
                      .sort((a, b) => new Date(b.date) - new Date(a.date))
                      .map(ins => (
                        <tr key={ins.id}>
                          <td style={{ fontWeight: 500 }}>{ins.date}</td>
                          <td style={{ fontWeight: 600 }}>{getClientName(ins.client_id)}</td>
                          <td>{ins.inspector}</td>
                          <td>
                            <span className={`badge ${ins.status === '合格' ? 'badge-success' : 'badge-danger'}`}>
                              {ins.status}
                            </span>
                          </td>
                          <td style={{ color: 'var(--text-secondary)', maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {ins.notes || '無備註'}
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <button 
                              className="btn btn-secondary btn-sm" 
                              onClick={() => setSelectedInsDetail(ins)}
                              style={{ padding: '6px 12px' }}
                            >
                              檢視
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== 視窗：安全檢查明細 Modal ==================== */}
      {selectedInsDetail && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '600px', padding: '28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', pb: '12px', borderBottom: '1px solid var(--border-color)' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 700 }}>消防安全檢查明細</h3>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>單號: {selectedInsDetail.id}</span>
              </div>
              <button 
                onClick={() => setSelectedInsDetail(null)}
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
              >
                <CloseIcon />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px', fontSize: '14px' }}>
              <div>
                <span style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '12px' }}>受檢場所</span>
                <strong style={{ fontSize: '15px' }}>{getClientName(selectedInsDetail.client_id)}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '12px' }}>地址</span>
                <span style={{ fontSize: '13px' }}>{getClientAddress(selectedInsDetail.client_id)}</span>
              </div>
              <div>
                <span style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '12px' }}>檢查人員</span>
                <strong>{selectedInsDetail.inspector}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '12px' }}>檢查日期</span>
                <strong>{selectedInsDetail.date}</strong>
              </div>
            </div>

            <div style={{ backgroundColor: 'var(--bg-tertiary)', padding: '16px', borderRadius: 'var(--border-radius-md)', marginBottom: '20px', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>安全評估總評</span>
                <span className={`badge ${selectedInsDetail.status === '合格' ? 'badge-success' : 'badge-danger'}`}>
                  {selectedInsDetail.status}
                </span>
              </div>
              <p style={{ fontSize: '14px', whiteSpace: 'pre-wrap', color: 'var(--text-primary)' }}>
                {selectedInsDetail.notes || '無特殊備註與改善要求。'}
              </p>
            </div>

            <h4 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '10px' }}>各項消防設備點檢清冊</h4>
            <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-md)' }}>
              {Object.entries(
                typeof selectedInsDetail.item_details === 'string' 
                  ? JSON.parse(selectedInsDetail.item_details) 
                  : selectedInsDetail.item_details
              ).map(([eqId, detail]) => {
                const eq = equipment.find(e => e.id === eqId) || { name: `未知設備 (ID: ${eqId})`, location: '未知位置', type: '' };
                return (
                  <div key={eqId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--bg-secondary)' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '13px' }}>{eq.name}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{eq.location}</div>
                      {detail.comment && (
                        <div style={{ fontSize: '12px', color: 'var(--accent-yellow)', marginTop: '4px' }}>
                          评: {detail.comment}
                        </div>
                      )}
                    </div>
                    <span className={`badge ${detail.status === '正常' ? 'badge-success' : 'badge-danger'}`} style={{ fontSize: '11px' }}>
                      {detail.status}
                    </span>
                  </div>
                );
              })}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px' }}>
              <button className="btn btn-secondary" onClick={() => setSelectedInsDetail(null)}>關閉視窗</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
