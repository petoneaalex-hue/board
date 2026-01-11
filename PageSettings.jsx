import React from 'react';
import './PageSettings.css';

const PageSettings = ({ isOpen, onClose, setBackground }) => {
  if (!isOpen) return null;

  const patterns = [
    { id: 'blank', label: 'فارغ', type: 'color', val: '#ffffff' },
    { id: 'grid-s', label: 'مربعات صغيرة', type: 'pattern', url: 'grid-s' }, // we will generate dataURL for patterns
    { id: 'lines-s', label: 'سطور', type: 'pattern', url: 'lines-s' },
  ];

  return (
    <div className="settings-modal">
      <div className="settings-content">
        <h3>إعدادات الصفحة</h3>
        
        <div className="setting-section">
          <h4>الخلفية</h4>
          <div className="pattern-grid">
             {patterns.map(p => (
               <button key={p.id} onClick={() => setBackground(p.type, p.val || p.url)}>
                 {p.label}
               </button>
             ))}
          </div>
        </div>

        <button className="close-btn" onClick={() => onClose(false)}>إغلاق</button>
      </div>
    </div>
  );
};

export default PageSettings;
