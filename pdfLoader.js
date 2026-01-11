import * as pdfjsLib from 'pdfjs-dist';

// Configure worker. 
// In a real build, this needs to point to the file in node_modules or public.
// For Vite dev, we can try importing the worker entry directly or use CDN.
// CDN is safest for this sandbox environment.
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

export const loadPdfPage = async (fileData) => {
  try {
    const loadingTask = pdfjsLib.getDocument(fileData);
    const pdf = await loadingTask.promise;
    
    // Fetch the first page
    const page = await pdf.getPage(1);
    
    const scale = 1.5;
    const viewport = page.getViewport({ scale });

    // Prepare canvas using PDF page dimensions
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.height = viewport.height;
    canvas.width = viewport.width;

    // Render PDF page into canvas context
    const renderContext = {
      canvasContext: context,
      viewport: viewport
    };
    await page.render(renderContext).promise;
    
    // Return data URL
    return canvas.toDataURL();
  } catch (err) {
    console.error('Error rendering PDF', err);
    return null;
  }
};
