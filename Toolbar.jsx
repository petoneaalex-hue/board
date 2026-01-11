import React from 'react';
import { 
  FaPen, FaEraser, FaMousePointer, FaMagic, 
  FaUndo, FaRedo, FaCog, FaRegCircle, FaHighlighter, 
  FaImage
} from 'react-icons/fa';
import './Toolbar.css';

const Toolbar = ({ 
  activeTool, 
  setActiveTool, 
  undo, 
  redo, 
  setSettingsOpen,
  penColor,
  setPenColor,
  penSize,
  setPenSize,
  onImageUpload,
  clearPage
}) => {
  
  const tools = [
    { id: 'select', icon: <FaMousePointer />, label: 'تحديد' },
    { id: 'pen', icon: <FaPen />, label: 'قلم' },
    { id: 'highlighter', icon: <FaHighlighter />, label: 'تظليل' },
    { id: 'eraser', icon: <FaEraser />, label: 'ممحاة' },
    { id: 'laser', icon: <FaRegCircle className="laser-icon" />, label: 'ليزر' },
    { id: 'magic', icon: <FaMagic />, label: 'سحري' },
  ];

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      onImageUpload(e.target.files[0]);
    }
  };

  return (
    <div className="toolbar-container">
      <div className="tools-group">
        {tools.map(tool => (
          <button 
            key={tool.id}
            className={`tool-btn ${activeTool === tool.id ? 'active' : ''}`}
            onClick={() => setActiveTool(tool.id)}
            title={tool.label}
          >
            {tool.icon}
          </button>
        ))}
      </div>

      <div className="divider"></div>

      {/* Settings for active tool (simplification: always show color/size if applicable) */}
      {(activeTool === 'pen' || activeTool === 'highlighter' || activeTool === 'magic') && (
        <div className="settings-group">
           <input 
             type="color" 
             value={penColor} 
             onChange={(e) => setPenColor(e.target.value)} 
             className="color-picker"
           />
           <input 
             type="range" 
             min="1" 
             max="50" 
             value={penSize} 
             onChange={(e) => setPenSize(parseInt(e.target.value))} 
             className="size-slider"
           />
        </div>
      )}

      <div className="divider"></div>

      <div className="actions-group">
        <label className="tool-btn" title="إدراج صورة" style={{cursor: 'pointer'}}>
           <FaImage />
           <input type="file" accept="image/*,application/pdf" style={{display: 'none'}} onChange={handleFileChange} />
        </label>
        <button className="tool-btn" onClick={clearPage} title="مسح الكل"><FaEraser style={{color: 'red'}} /></button>
        <button className="tool-btn" onClick={undo} title="تراجع"><FaUndo /></button>
        <button className="tool-btn" onClick={redo} title="إعادة"><FaRedo /></button>
        <button className="tool-btn" onClick={() => setSettingsOpen(true)} title="اعدادات الصفحة"><FaCog /></button>
      </div>
    </div>
  );
};

export default Toolbar;
