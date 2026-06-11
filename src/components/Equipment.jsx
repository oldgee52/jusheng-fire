import React, { useState } from 'react';
import { PlusIcon, SearchIcon, CloseIcon, TrashIcon, EditIcon } from './Icons';

export default function Equipment({ clients, equipment, onAddEquipment, onUpdateEquipment, onDeleteEquipment }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterClient, setFilterClient] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingEq, setEditingEq] = useState(null);

  // 新增設備的 Form State
  const [newEq, setNewEq] = useState({
    client_id: '',
    name: '',
    type: '滅火器',
    location: '',
    status: '正常',
    install_date: new Date().toISOString().split('T')[0]
  });

  // 取得場所名稱
  const getClientName = (clientId) => {
    const client = clients.find(c => c.id === clientId);
    return client ? client.name : '未知場所';
  };

  // 篩選後設備
  const filteredEquipment = equipment.filter(eq => {
    const matchesSearch = eq.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          eq.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClient = filterClient === 'all' || eq.client_id === filterClient;
    const matchesType = filterType === 'all' || eq.type === filterType;
    const matchesStatus = filterStatus === 'all' || eq.status === filterStatus;
    
    return matchesSearch && matchesClient && matchesType && matchesStatus;
  });

  // 提交新增設備
  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newEq.client_id) {
      alert('請選擇所屬場所');
      return;
    }
    if (!newEq.name || !newEq.location) {
      alert('請填寫設備名稱與位置');
      return;
    }
    onAddEquipment(newEq);
    // 重設狀態
    setNewEq({
      client_id: clients[0]?.id || '',
      name: '',
      type: '滅火器',
      location: '',
      status: '正常',
      install_date: new Date().toISOString().split('T')[0]
    });
    setShowAddModal(false);
  };

  // 開啟編輯模態框
  const openEditModal = (eq) => {
    setEditingEq({ ...eq });
    setShowEditModal(true);
  };

  // 提交編輯設備
  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!editingEq.name || !editingEq.location) {
      alert('請填寫設備名稱與位置');
      return;
    }
    onUpdateEquipment(editingEq);
    setShowEditModal(false);
    setEditingEq(null);
  };

  // 刪除設備
  const handleDeleteClick = (id, name) => {
    if (window.confirm(`確定要刪除設備「${name}」嗎？這將會同步從 Google Sheet 中移除。`)) {
      onDeleteEquipment(id);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: 700 }}>消防設備管理</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
            檢視與管理所有場所登記的消防栓、滅火器、偵煙器等各類防護設備。
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => {
          if (clients.length === 0) {
            alert('請先到「場所管理」頁面新增場所！');
            return;
          }
          setNewEq(prev => ({ ...prev, client_id: clients[0].id }));
          setShowAddModal(true);
        }}>
          <PlusIcon /> 新增設備
        </button>
      </div>

      {/* 複合篩選與搜尋欄 */}
      <div className="card" style={{ padding: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          {/* 關鍵字搜尋 */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">搜尋關鍵字</label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <span style={{ position: 'absolute', left: '12px', color: 'var(--text-secondary)' }}><SearchIcon /></span>
              <input
                type="text"
                className="form-control"
                placeholder="搜尋名稱或位置..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ paddingLeft: '36px' }}
              />
            </div>
          </div>

          {/* 依場所篩選 */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">篩選場所</label>
            <select className="form-control" value={filterClient} onChange={(e) => setFilterClient(e.target.value)}>
              <option value="all">所有場所</option>
              {clients.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* 依類型篩選 */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">設備類型</label>
            <select className="form-control" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
              <option value="all">所有類型</option>
              <option value="滅火器">滅火器</option>
              <option value="探測器">火警探測器</option>
              <option value="消防栓">消防栓/水帶</option>
              <option value="指示燈">出口指示燈</option>
              <option value="廣播主機">緊急廣播/受信總機</option>
              <option value="其他">其他</option>
            </select>
          </div>

          {/* 依狀態篩選 */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">狀態</label>
            <select className="form-control" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option value="all">所有狀態</option>
              <option value="正常">正常</option>
              <option value="異常">異常</option>
            </select>
          </div>
        </div>
      </div>

      {/* 設備列表表格 */}
      <div className="card" style={{ padding: 0 }}>
        {filteredEquipment.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-secondary)' }}>
            找不到符合條件的設備。
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>設備名稱</th>
                  <th>所屬場所</th>
                  <th>類型</th>
                  <th>放置位置</th>
                  <th>目前狀態</th>
                  <th>安裝日期</th>
                  <th style={{ width: '100px', textAlign: 'center' }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {filteredEquipment.map(eq => (
                  <tr key={eq.id}>
                    <td style={{ fontWeight: 600 }}>{eq.name}</td>
                    <td>{getClientName(eq.client_id)}</td>
                    <td>{eq.type}</td>
                    <td>{eq.location}</td>
                    <td>
                      <span className={`badge ${eq.status === '正常' ? 'badge-success' : 'badge-danger'}`}>
                        {eq.status}
                      </span>
                    </td>
                    <td>{eq.install_date}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                        <button 
                          className="btn btn-secondary btn-sm" 
                          onClick={() => openEditModal(eq)}
                          style={{ padding: '6px 10px', display: 'flex', alignItems: 'center' }}
                          title="編輯設備"
                        >
                          <EditIcon />
                        </button>
                        <button 
                          className="btn btn-secondary btn-sm" 
                          onClick={() => handleDeleteClick(eq.id, eq.name)}
                          style={{ padding: '6px 10px', display: 'flex', alignItems: 'center', color: 'var(--accent-red)' }}
                          title="刪除設備"
                        >
                          <TrashIcon />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ==================== 視窗：新增設備 Modal ==================== */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>新增列管設備</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
              >
                <CloseIcon />
              </button>
            </div>
            <form onSubmit={handleAddSubmit}>
              <div className="form-group">
                <label className="form-label">選擇所屬場所 *</label>
                <select 
                  className="form-control"
                  required
                  value={newEq.client_id}
                  onChange={(e) => setNewEq({ ...newEq, client_id: e.target.value })}
                >
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">設備名稱 *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="例如: 3F走廊乾粉滅火器"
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
                  <option value="探測器">火警探測器</option>
                  <option value="消防栓">消防栓/水帶</option>
                  <option value="指示燈">出口指示燈</option>
                  <option value="廣播主機">緊急廣播/受信總機</option>
                  <option value="其他">其他</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">放置位置 *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="例如: 3樓逃生梯口旁"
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
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>取消</button>
                <button type="submit" className="btn btn-primary">新增設備</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== 視窗：編輯設備 Modal ==================== */}
      {showEditModal && editingEq && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>編輯列管設備</h3>
              <button 
                onClick={() => {
                  setShowEditModal(false);
                  setEditingEq(null);
                }}
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
              >
                <CloseIcon />
              </button>
            </div>
            <form onSubmit={handleEditSubmit}>
              <div className="form-group">
                <label className="form-label">所屬場所</label>
                <input
                  type="text"
                  className="form-control"
                  value={getClientName(editingEq.client_id)}
                  disabled
                  style={{ opacity: 0.7 }}
                />
              </div>
              <div className="form-group">
                <label className="form-label">設備名稱 *</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={editingEq.name}
                  onChange={(e) => setEditingEq({ ...editingEq, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">設備類型 *</label>
                <select 
                  className="form-control"
                  value={editingEq.type}
                  onChange={(e) => setEditingEq({ ...editingEq, type: e.target.value })}
                >
                  <option value="滅火器">滅火器</option>
                  <option value="探測器">火警探測器</option>
                  <option value="消防栓">消防栓/水帶</option>
                  <option value="指示燈">出口指示燈</option>
                  <option value="廣播主機">緊急廣播/受信總機</option>
                  <option value="其他">其他</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">放置位置 *</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={editingEq.location}
                  onChange={(e) => setEditingEq({ ...editingEq, location: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">目前狀態 *</label>
                <select 
                  className="form-control"
                  value={editingEq.status}
                  onChange={(e) => setEditingEq({ ...editingEq, status: e.target.value })}
                >
                  <option value="正常">正常</option>
                  <option value="異常">異常</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">安裝日期</label>
                <input
                  type="date"
                  className="form-control"
                  value={editingEq.install_date}
                  onChange={(e) => setEditingEq({ ...editingEq, install_date: e.target.value })}
                />
              </div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingEq(null);
                  }}
                >
                  取消
                </button>
                <button type="submit" className="btn btn-primary">儲存修改</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
