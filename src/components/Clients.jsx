import React, { useState } from 'react';
import { PlusIcon, SearchIcon, CloseIcon, InspectionIcon } from './Icons';

export default function Clients({ clients, equipment, inspections, onAddClient, onAddEquipment, onNavigate }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null); // 目前選中的場所詳情
  const [showAddEqModal, setShowAddEqModal] = useState(false); // 新增設備模態框

  // 新增場所的 Form State
  const [newClient, setNewClient] = useState({
    name: '',
    address: '',
    contact_person: '',
    phone: ''
  });

  // 新增設備的 Form State
  const [newEq, setNewEq] = useState({
    name: '',
    type: '滅火器',
    location: '',
    status: '正常',
    install_date: new Date().toISOString().split('T')[0]
  });

  // 取得特定場所的設備數量
  const getEqCount = (clientId) => {
    return equipment.filter(e => e.client_id === clientId).length;
  };

  // 取得特定場所的異常設備數量
  const getAbnormalEqCount = (clientId) => {
    return equipment.filter(e => e.client_id === clientId && e.status === '異常').length;
  };

  // 篩選場所
  const filteredClients = clients.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 提交新增場所
  const handleAddClientSubmit = (e) => {
    e.preventDefault();
    if (!newClient.name || !newClient.address) {
      alert('請填寫場所名稱與地址');
      return;
    }
    onAddClient(newClient);
    setNewClient({ name: '', address: '', contact_person: '', phone: '' });
    setShowAddModal(false);
  };

  // 提交新增設備
  const handleAddEqSubmit = (e) => {
    e.preventDefault();
    if (!newEq.name || !newEq.location) {
      alert('請填寫設備名稱與放置位置');
      return;
    }
    onAddEquipment({
      ...newEq,
      client_id: selectedClient.id
    });
    setNewEq({
      name: '',
      type: '滅火器',
      location: '',
      status: '正常',
      install_date: new Date().toISOString().split('T')[0]
    });
    setShowAddEqModal(false);
  };

  // 取得場所設備清單
  const clientEquipment = selectedClient 
    ? equipment.filter(e => e.client_id === selectedClient.id) 
    : [];

  // 取得場所歷史檢查清單
  const clientInspections = selectedClient
    ? [...inspections].filter(i => i.client_id === selectedClient.id).sort((a, b) => new Date(b.date) - new Date(a.date))
    : [];

  return (
    <div>
      {selectedClient ? (
        /* ==================== 場所詳細資訊子頁面 ==================== */
        <div>
          {/* 麵包屑導覽 */}
          <div style={{ marginBottom: '20px' }}>
            <span 
              onClick={() => setSelectedClient(null)} 
              style={{ color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '14px', fontWeight: 500 }}
            >
              ← 返回場所列表
            </span>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h2 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)' }}>{selectedClient.name}</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"/><circle cx="12" cy="10" r="3"/></svg>
                  {selectedClient.address}
                </p>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button className="btn btn-primary btn-sm" onClick={() => onNavigate('inspections', { clientId: selectedClient.id })}>
                  安全檢查此場所
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginTop: '10px', paddingTop: '20px', borderTop: '1px solid var(--border-color)' }}>
              <div>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)', display: 'block' }}>聯絡人</span>
                <span style={{ fontSize: '16px', fontWeight: 600 }}>{selectedClient.contact_person || '未登錄'}</span>
              </div>
              <div>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)', display: 'block' }}>電話</span>
                <span style={{ fontSize: '16px', fontWeight: 600 }}>{selectedClient.phone || '未登錄'}</span>
              </div>
              <div>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)', display: 'block' }}>設備狀態</span>
                <span style={{ fontSize: '16px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  共 {clientEquipment.length} 件設備
                  {getAbnormalEqCount(selectedClient.id) > 0 ? (
                    <span className="badge badge-danger">{getAbnormalEqCount(selectedClient.id)} 件異常</span>
                  ) : (
                    <span className="badge badge-success">狀態良好</span>
                  )}
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
            {/* 設備管理 */}
            <div className="card">
              <div className="card-title">
                <span>場所設備清單 ({clientEquipment.length})</span>
                <button className="btn btn-secondary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '4px' }} onClick={() => setShowAddEqModal(true)}>
                  <PlusIcon /> 新增設備
                </button>
              </div>

              {clientEquipment.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-secondary)' }}>
                  本場所目前尚無登記消防設備。請點擊上方「新增設備」進行登錄。
                </div>
              ) : (
                <div className="table-container">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>設備名稱</th>
                        <th>類型</th>
                        <th>放置位置</th>
                        <th>狀態</th>
                        <th>安裝日期</th>
                      </tr>
                    </thead>
                    <tbody>
                      {clientEquipment.map(eq => (
                        <tr key={eq.id}>
                          <td style={{ fontWeight: 600 }}>{eq.name}</td>
                          <td>{eq.type}</td>
                          <td>{eq.location}</td>
                          <td>
                            <span className={`badge ${eq.status === '正常' ? 'badge-success' : 'badge-danger'}`}>
                              {eq.status}
                            </span>
                          </td>
                          <td>{eq.install_date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* 歷史安全檢查 */}
            <div className="card">
              <div className="card-title">
                <span>檢查歷史紀錄</span>
              </div>
              {clientInspections.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-secondary)' }}>
                  尚無此場所的歷史檢查。
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {clientInspections.map(ins => (
                    <div 
                      key={ins.id} 
                      style={{ 
                        padding: '16px', 
                        backgroundColor: 'var(--bg-tertiary)', 
                        borderRadius: 'var(--border-radius-md)', 
                        border: '1px solid var(--border-color)',
                        cursor: 'pointer'
                      }}
                      onClick={() => onNavigate('inspections', { viewDetailId: ins.id })}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: 600, fontSize: '14px' }}>{ins.date}</span>
                        <span className={`badge ${ins.status === '合格' ? 'badge-success' : 'badge-danger'}`}>
                          {ins.status}
                        </span>
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '6px' }}>
                        檢查員: {ins.inspector}
                      </div>
                      {ins.notes && (
                        <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '8px', borderTop: '1px dashed var(--border-color)', paddingTop: '6px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          備註: {ins.notes}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* ==================== 場所列表頁面 ==================== */
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <div>
              <h2 style={{ fontSize: '24px', fontWeight: 700 }}>場所/客戶管理</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>登記與追蹤需要進行消防申報與檢查的各大樓、工廠與商場。</p>
            </div>
            <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
              <PlusIcon /> 新增場所
            </button>
          </div>

          {/* 搜尋欄 */}
          <div className="card" style={{ padding: '16px 20px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ color: 'var(--text-secondary)', display: 'flex' }}><SearchIcon /></div>
              <input
                type="text"
                className="form-control"
                placeholder="搜尋場所名稱、地址..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ border: 'none', background: 'transparent', padding: '4px 0' }}
              />
            </div>
          </div>

          {/* 場所卡片列表 */}
          {filteredClients.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-secondary)' }}>
              找不到符合搜尋條件的場所，或請點擊右上角新增場所。
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
              {filteredClients.map(client => {
                const abnormalCount = getAbnormalEqCount(client.id);
                return (
                  <div key={client.id} className="card" style={{ marginBottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '180px' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <h3 
                          onClick={() => setSelectedClient(client)}
                          style={{ fontSize: '18px', fontWeight: 700, cursor: 'pointer', hover: { color: 'var(--accent-red)' } }}
                          className="client-link"
                        >
                          {client.name}
                        </h3>
                        {abnormalCount > 0 ? (
                          <span className="badge badge-danger">{abnormalCount} 異常</span>
                        ) : (
                          <span className="badge badge-success">良好</span>
                        )}
                      </div>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '8px', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                        {client.address}
                      </p>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', paddingTop: '12px', borderTop: '1px solid var(--border-color)', fontSize: '13px', color: 'var(--text-secondary)' }}>
                      <span>設備數量: <strong style={{ color: 'var(--text-primary)' }}>{getEqCount(client.id)}</strong></span>
                      <button className="btn btn-secondary btn-sm" onClick={() => setSelectedClient(client)}>
                        進入管理
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================== 視窗：新增場所 Modal ==================== */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>新增場所</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
              >
                <CloseIcon />
              </button>
            </div>
            <form onSubmit={handleAddClientSubmit}>
              <div className="form-group">
                <label className="form-label">場所/客戶名稱 *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="例如: 巨盛科技辦公大樓"
                  required
                  value={newClient.name}
                  onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">地址 *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="請輸入完整地址"
                  required
                  value={newClient.address}
                  onChange={(e) => setNewClient({ ...newClient, address: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">聯絡人</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="現場負責人姓名"
                  value={newClient.contact_person}
                  onChange={(e) => setNewClient({ ...newClient, contact_person: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">電話</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="聯絡電話"
                  value={newClient.phone}
                  onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                />
              </div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>取消</button>
                <button type="submit" className="btn btn-primary">新增</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== 視窗：新增設備 Modal ==================== */}
      {showAddEqModal && selectedClient && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>新增消防設備</h3>
              <button 
                onClick={() => setShowAddEqModal(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
              >
                <CloseIcon />
              </button>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              登錄至場所: <strong>{selectedClient.name}</strong>
            </p>
            <form onSubmit={handleAddEqSubmit}>
              <div className="form-group">
                <label className="form-label">設備名稱 *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="例如: ABC乾粉滅火器"
                  required
                  value={newEq.name}
                  onChange={(e) => setNewEq({ ...newEq, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">設備類型 *</label>
                <select 
                  className="form-control"
                  value={newEq.type}
                  onChange={(e) => setNewEq({ ...newEq, type: e.target.value })}
                >
                  <option value="滅火器">滅火器</option>
                  <option value="探測器">火警探測器 (偵煙/差動)</option>
                  <option value="消防栓">消防栓/水帶</option>
                  <option value="指示燈">出口指示燈/避難引導</option>
                  <option value="廣播主機">緊急廣播/受信總機</option>
                  <option value="其他">其他</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">放置位置 *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="例如: 2F 西側走廊旁"
                  required
                  value={newEq.location}
                  onChange={(e) => setNewEq({ ...newEq, location: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">安裝日期</label>
                <input
                  type="date"
                  className="form-control"
                  value={newEq.install_date}
                  onChange={(e) => setNewEq({ ...newEq, install_date: e.target.value })}
                />
              </div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddEqModal(false)}>取消</button>
                <button type="submit" className="btn btn-primary">新增設備</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 局部樣式 */}
      <style>{`
        .client-link:hover {
          color: var(--accent-red) !important;
          transition: color 0.2s;
        }
      `}</style>
    </div>
  );
}
