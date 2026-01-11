import * as fabric from 'fabric';

export const configureBrush = (canvas, tool, color, width) => {
  if (!canvas) return;

  canvas.isDrawingMode = true;
  let brush;

  if (tool === 'pen' || tool === 'magic') {
    // Standard Pen (PencilBrush)
    brush = new fabric.PencilBrush(canvas);
    brush.color = color;
    brush.width = width;
    brush.strokeLineCap = 'round';
    brush.strokeLineJoin = 'round';
  } else if (tool === 'highlighter') {
    // Highlighter: High transparency, thicker
    brush = new fabric.PencilBrush(canvas);
    // Convert hex to rgba for opacity
    const opacity = 0.4;
    brush.color = hexToRgba(color, opacity);
    brush.width = width * 3; // Highlighter is usually thicker
    brush.strokeLineCap = 'square'; // Marker style
  } else if (tool === 'eraser') {
    // Eraser Logic
    // Fabric v6 has EraserBrush. If not, we use white brush or object removal
    // Assuming v6 logic:
    if (fabric.EraserBrush) {
      brush = new fabric.EraserBrush(canvas);
      brush.width = width * 2;
    } else {
      // Fallback: White brush (not ideal for backgrounds) or logic in main component
      brush = new fabric.PencilBrush(canvas);
      brush.color = 'white'; // Hacky fallback
      brush.width = width * 2;
    }
  } else if (tool === 'laser') {
    brush = new fabric.PencilBrush(canvas);
    brush.color = 'red';
    brush.width = 4;
    brush.shadow = new fabric.Shadow({ color: 'red', blur: 10 });
  } else {
    canvas.isDrawingMode = false;
    return;
  }

  canvas.freeDrawingBrush = brush;
};

// Helper to convert hex to rgba
function hexToRgba(hex, alpha) {
  let c;
  if(/^#([A-Fa-f0-9]{3}){1,2}$/.test(hex)){
      c= hex.substring(1).split('');
      if(c.length== 3){
          c= [c[0], c[0], c[1], c[1], c[2], c[2]];
      }
      c= '0x'+c.join('');
      return 'rgba('+[(c>>16)&255, (c>>8)&255, c&255].join(',')+','+alpha+')';
  }
  return hex; // Return original if not hex
}
