import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import * as fabric from 'fabric'; // Using v6+ syntax
import localforage from 'localforage';
import Toolbar from './Toolbar';
import PageSettings from './PageSettings';
import { configureBrush } from '../../utils/canvasBrushes';
import { recognizeShape } from '../../utils/shapeRecognizer';
import { loadPdfPage } from '../../utils/pdfLoader';
import './Canvas.css';

const Canvas = () => {
  const { id } = useParams();
  const canvasRef = useRef(null);
  const [fabricCanvas, setFabricCanvas] = useState(null);
  
  // Toolbar State
  const [activeTool, setActiveTool] = useState('pen');
  const [penColor, setPenColor] = useState('#000000');
  const [penSize, setPenSize] = useState(3);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Background Logic
  const setBackground = (type, val) => {
    if (!fabricCanvas) return;
    
    if (type === 'color') {
      fabricCanvas.backgroundColor = val;
      fabricCanvas.requestRenderAll();
    } else if (type === 'pattern') {
      // Basic pattern generation (simulated)
      // Real app would load image
      if (val === 'grid-s') {
        // Create a pattern
        const patternSourceCanvas = new fabric.StaticCanvas(null, { width: 20, height: 20 });
        const rect = new fabric.Rect({ width: 20, height: 20, fill: 'white', stroke: '#eee', strokeWidth: 1 });
        patternSourceCanvas.add(rect);
        // This is complex in v6 without DOM. 
        // Simplification: just draw lines
        // For MVP, just set color to light blue to simulate change
        fabricCanvas.backgroundColor = '#eef';
      } else {
        fabricCanvas.backgroundColor = '#fff'; 
      }
      fabricCanvas.requestRenderAll();
    }
  };

  useEffect(() => {
    // Initialize Fabric Canvas
    if (!canvasRef.current) return;

    const parent = canvasRef.current.parentElement;
    
    const canvas = new fabric.Canvas(canvasRef.current, {
      width: parent.clientWidth,
      height: parent.clientHeight,
      isDrawingMode: true,
      backgroundColor: '#ffffff',
    });

    setFabricCanvas(canvas);

    const handleResize = () => {
       canvas.setDimensions({
         width: parent.clientWidth,
         height: parent.clientHeight
       });
    };
    
    window.addEventListener('resize', handleResize);

    // Load initial data
    const loadCanvas = async () => {
       const saved = await localforage.getItem(`note_data_${id}`);
       if (saved) {
         canvas.loadFromJSON(saved, () => {
           canvas.renderAll();
         });
       }
    };
    loadCanvas();

    return () => {
      window.removeEventListener('resize', handleResize);
      canvas.dispose();
    };
  }, [id]);

  // Update Brush when tools change
  useEffect(() => {
    if (fabricCanvas) {
      configureBrush(fabricCanvas, activeTool, penColor, penSize);

      // Highlighter logic: Send to back after drawing?
      // Fabric doesn't automatically layer brushes, but we can hook into path:created
      const handlePathCreated = (e) => {
        const path = e.path;
        if (activeTool === 'highlighter') {
           path.globalCompositeOperation = 'multiply'; 
           fabricCanvas.renderAll();
        } else if (activeTool === 'magic') {
           // Recognize Shape
           const shape = recognizeShape(path);
           if (shape) {
             fabricCanvas.remove(path);
             fabricCanvas.add(shape);
             fabricCanvas.renderAll();
           }
        } else if (activeTool === 'laser') {
           // Laser pointer: fade out
           setTimeout(() => {
             path.animate('opacity', 0, {
               duration: 1000,
               onChange: fabricCanvas.renderAll.bind(fabricCanvas),
               onComplete: () => {
                 fabricCanvas.remove(path);
                 fabricCanvas.requestRenderAll();
               }
             });
           }, 500); // Wait 500ms then fade
        }
      };

      fabricCanvas.on('path:created', handlePathCreated);
      return () => {
         fabricCanvas.off('path:created', handlePathCreated);
      }
    }
  }, [fabricCanvas, activeTool, penColor, penSize]);

  // Eraser and Selection Logic
  useEffect(() => {
    if (!fabricCanvas) return;

    if (activeTool === 'select') {
      fabricCanvas.isDrawingMode = false;
      fabricCanvas.selection = true;
    } else {
      fabricCanvas.isDrawingMode = true;
      fabricCanvas.selection = false;
      // Re-configure brush if switching back to drawing
      configureBrush(fabricCanvas, activeTool, penColor, penSize);
    }
  }, [fabricCanvas, activeTool, penColor, penSize]);

  // Handle Delete Key for selection
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (fabricCanvas && fabricCanvas.getActiveObjects().length > 0) {
          fabricCanvas.getActiveObjects().forEach(obj => fabricCanvas.remove(obj));
          fabricCanvas.discardActiveObject();
          fabricCanvas.requestRenderAll();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [fabricCanvas]);

  const clearPage = () => {
    if (confirm('هل أنت متأكد من مسح الصفحة بالكامل؟')) {
      fabricCanvas.clear();
      fabricCanvas.backgroundColor = '#ffffff';
    }
  };

  // Auto-save logic
  useEffect(() => {
    if (!fabricCanvas) return;

    const saveCanvas = async () => {
      const json = fabricCanvas.toJSON();
      await localforage.setItem(`note_data_${id}`, json);
      // Also update preview in Home (optional, omitted for speed)
    };

    const interval = setInterval(saveCanvas, 5000); // Save every 5s
    
    // Also save on mouse up
    fabricCanvas.on('mouse:up', saveCanvas);

    // Zoom and Panning Logic
    fabricCanvas.on('mouse:wheel', function(opt) {
      if (opt.e.ctrlKey) {
        // Zoom
        const delta = opt.e.deltaY;
        let zoom = fabricCanvas.getZoom();
        zoom *= 0.999 ** delta;
        if (zoom > 20) zoom = 20;
        if (zoom < 0.01) zoom = 0.01;
        fabricCanvas.zoomToPoint({ x: opt.e.offsetX, y: opt.e.offsetY }, zoom);
      } else {
        // Pan
        const vpt = this.viewportTransform;
        vpt[4] -= opt.e.deltaX;
        vpt[5] -= opt.e.deltaY;
        this.requestRenderAll();
      }
      opt.e.preventDefault();
      opt.e.stopPropagation();
    });
    
    // Basic Touch Gesture Support (Pinch/Pan)
    // Fabric v6+ handles some gestures, but often needs custom logic or 'touch:gesture' event
    // if 'gestures' module is included. 
    // Assuming minimal support:
    fabricCanvas.on('touch:gesture', function(opt) {
        if (opt.e.touches && opt.e.touches.length === 2) {
           // Pinch to zoom handled by Fabric usually if configured?
           // Or custom handling. For MVP, we stick to mouse wheel/trackpad.
           // However, let's enable panning with 2 fingers if possible.
           // This requires tracking touch points manually if Fabric doesn't do it automatically.
           // Fabric's 'touch:drag' might help.
        }
    });

    return () => {
      clearInterval(interval);
      fabricCanvas.off('mouse:up', saveCanvas);
    };
  }, [fabricCanvas, id]);

  // Image Upload Logic
  const handleImageUpload = (file) => {
    if (!fabricCanvas || !file) return;

    // Check if PDF
    if (file.type === 'application/pdf') {
       const reader = new FileReader();
       reader.onload = async (f) => {
         const pdfData = f.target.result;
         // Render first page
         const imgData = await loadPdfPage(pdfData);
         if (imgData) {
             fabric.Image.fromURL(imgData).then(img => {
                img.set({ left: 50, top: 50 });
                fabricCanvas.add(img);
                fabricCanvas.setActiveObject(img);
                fabricCanvas.renderAll();
             });
         } else {
             alert('Failed to load PDF.');
         }
       };
       reader.readAsArrayBuffer(file);
       return;
    }

    const reader = new FileReader();
    reader.onload = (f) => {
      const data = f.target.result;
      fabric.Image.fromURL(data).then(img => {
        // Center the image
        img.set({
           left: 100,
           top: 100,
           scaleX: 0.5,
           scaleY: 0.5
        });
        fabricCanvas.add(img);
        fabricCanvas.setActiveObject(img);
        fabricCanvas.renderAll();
      });
    };
    reader.readAsDataURL(file);
  };

  // Undo/Redo Logic
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const isUndoRedoRef = useRef(false);

  // Save history on modification
  useEffect(() => {
    if (!fabricCanvas) return;

    const saveHistory = () => {
      if (isUndoRedoRef.current) return;
      
      const json = fabricCanvas.toJSON();
      // If we are in middle of history, discard future
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(json);
      // Limit history size to 20
      if (newHistory.length > 20) newHistory.shift();
      
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
    };

    // Events that trigger history save
    // 'object:modified', 'object:added', 'object:removed'
    fabricCanvas.on('object:modified', saveHistory);
    fabricCanvas.on('object:added', saveHistory);
    // Removed is tricky because 'clear' might trigger it. 
    // We can rely on 'path:created' which is covered by added.
    // 'selection:created' is not a state change.
    
    // Also save initial state
    if (history.length === 0) {
       saveHistory();
    }

    return () => {
      fabricCanvas.off('object:modified', saveHistory);
      fabricCanvas.off('object:added', saveHistory);
    };
  }, [fabricCanvas, history, historyIndex]);

  const undo = () => {
    if (historyIndex > 0) {
      isUndoRedoRef.current = true;
      const index = historyIndex - 1;
      setHistoryIndex(index);
      fabricCanvas.loadFromJSON(history[index], () => {
        fabricCanvas.renderAll();
        isUndoRedoRef.current = false;
      });
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      isUndoRedoRef.current = true;
      const index = historyIndex + 1;
      setHistoryIndex(index);
      fabricCanvas.loadFromJSON(history[index], () => {
        fabricCanvas.renderAll();
        isUndoRedoRef.current = false;
      });
    }
  };

  return (
    <div className="canvas-wrapper">
       <Toolbar 
         activeTool={activeTool}
         setActiveTool={setActiveTool}
         undo={undo}
         redo={redo}
         setSettingsOpen={setSettingsOpen}
         penColor={penColor}
         setPenColor={setPenColor}
         penSize={penSize}
         setPenSize={setPenSize}
         onImageUpload={handleImageUpload}
         // Pass clearPage to toolbar if needed, or add a button there.
         // For now, let's just use it or remove warning. 
         // Adding a clear button to toolbar seems useful.
         clearPage={clearPage}
       />
       <PageSettings 
         isOpen={settingsOpen} 
         onClose={setSettingsOpen} 
         setBackground={setBackground}
       />
       <canvas ref={canvasRef} />
    </div>
  );
};

export default Canvas;
