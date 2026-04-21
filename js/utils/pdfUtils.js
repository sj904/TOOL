const pdfUtils = {
  formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  },
  
  parsePageRanges(input, maxPages) {
    const pages = new Set();
    const parts = input.split(',');
    
    for (const part of parts) {
      const trimmed = part.trim();
      if (trimmed.includes('-')) {
        const [start, end] = trimmed.split('-').map(s => parseInt(s.trim()));
        if (!isNaN(start) && !isNaN(end) && start >= 1 && end <= maxPages && start <= end) {
          for (let i = start; i <= end; i++) {
            pages.add(i);
          }
        }
      } else {
        const page = parseInt(trimmed);
        if (!isNaN(page) && page >= 1 && page <= maxPages) {
          pages.add(page);
        }
      }
    }
    
    return Array.from(pages).sort((a, b) => a - b);
  },
  
  async getPageCount(file) {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      return pdfDoc.getPageCount();
    } catch (error) {
      console.error('获取页码失败:', error);
      return 0;
    }
  },
  
  async loadPdfFile(file) {
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);
    return {
      file,
      name: file.name,
      size: file.size,
      arrayBuffer,
      pageCount: pdfDoc.getPageCount()
    };
  },
  
  async mergePdfs(pdfItems, outputName) {
    const mergedPdf = await PDFDocument.create();
    
    for (const item of pdfItems) {
      const pdfDoc = await PDFDocument.load(item.arrayBuffer);
      const pages = await mergedPdf.copyPages(pdfDoc, pdfDoc.getPageIndices());
      pages.forEach(page => mergedPdf.addPage(page));
    }
    
    const pdfBytes = await mergedPdf.save();
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    const fileName = outputName.endsWith('.pdf') ? outputName : outputName + '.pdf';
    download(blob, fileName, 'application/pdf');
    
    return true;
  },
  
  async splitPdfByRanges(sourceFile, pageRanges, outputPrefix) {
    const arrayBuffer = await sourceFile.arrayBuffer();
    const sourcePdf = await PDFDocument.load(arrayBuffer);
    const maxPages = await this.getPageCount(sourceFile);
    const pages = this.parsePageRanges(pageRanges, maxPages);
    
    if (pages.length === 0) {
      throw new Error('未找到有效的页码');
    }
    
    const newPdf = await PDFDocument.create();
    const pageIndices = pages.map(p => p - 1);
    const copiedPages = await newPdf.copyPages(sourcePdf, pageIndices);
    copiedPages.forEach(page => newPdf.addPage(page));
    
    const pdfBytes = await newPdf.save();
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    const fileName = outputPrefix.endsWith('.pdf') ? outputPrefix : outputPrefix + '.pdf';
    download(blob, fileName, 'application/pdf');
    
    return true;
  },
  
  async splitPdfByEveryN(sourceFile, everyN, outputPrefix) {
    const arrayBuffer = await sourceFile.arrayBuffer();
    const sourcePdf = await PDFDocument.load(arrayBuffer);
    const totalPages = await this.getPageCount(sourceFile);
    
    if (everyN < 1) {
      throw new Error('每页数量必须大于0');
    }
    
    for (let i = 0; i < totalPages; i += everyN) {
      const start = i + 1;
      const end = Math.min(i + everyN, totalPages);
      const pages = [];
      for (let j = start; j <= end; j++) {
        pages.push(j);
      }
      
      const newPdf = await PDFDocument.create();
      const pageIndices = pages.map(p => p - 1);
      const copiedPages = await newPdf.copyPages(sourcePdf, pageIndices);
      copiedPages.forEach(page => newPdf.addPage(page));
      
      const pdfBytes = await newPdf.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const fileName = `${outputPrefix}_${Math.floor(i / everyN) + 1}.pdf`;
      download(blob, fileName, 'application/pdf');
      
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    return true;
  },
  
  async deletePdfPages(sourceFile, pagesToDelete, outputName) {
    const arrayBuffer = await sourceFile.arrayBuffer();
    const sourcePdf = await PDFDocument.load(arrayBuffer);
    const totalPages = await this.getPageCount(sourceFile);
    
    const deleteIndices = new Set(pagesToDelete.map(p => p - 1));
    const keepIndices = [];
    
    for (let i = 0; i < totalPages; i++) {
      if (!deleteIndices.has(i)) {
        keepIndices.push(i);
      }
    }
    
    if (keepIndices.length === 0) {
      throw new Error('不能删除所有页面');
    }
    
    const newPdf = await PDFDocument.create();
    const pages = await newPdf.copyPages(sourcePdf, keepIndices);
    pages.forEach(page => newPdf.addPage(page));
    
    const pdfBytes = await newPdf.save();
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    const fileName = outputName.endsWith('.pdf') ? outputName : outputName + '.pdf';
    download(blob, fileName, 'application/pdf');
    
    return true;
  },
  
  async rotatePdfPages(sourceFile, pagesToRotate, rotateAngle, rotateAll, outputName) {
    const arrayBuffer = await sourceFile.arrayBuffer();
    const sourcePdf = await PDFDocument.load(arrayBuffer);
    const totalPages = await this.getPageCount(sourceFile);
    
    let rotateIndices = [];
    if (rotateAll) {
      for (let i = 0; i < totalPages; i++) {
        rotateIndices.push(i);
      }
    } else {
      if (pagesToRotate.length === 0) {
        throw new Error('请选择要旋转的页面');
      }
      rotateIndices = pagesToRotate.map(p => p - 1);
    }
    
    const newPdf = await PDFDocument.create();
    const allPageIndices = [];
    for (let i = 0; i < totalPages; i++) {
      allPageIndices.push(i);
    }
    
    const pages = await newPdf.copyPages(sourcePdf, allPageIndices);
    
    for (const idx of rotateIndices) {
      if (idx < pages.length) {
        const page = pages[idx];
        const currentAngle = page.getRotation().angle;
        const newAngle = (currentAngle + rotateAngle) % 360;
        page.setRotation(newAngle);
      }
    }
    
    pages.forEach(page => newPdf.addPage(page));
    
    const pdfBytes = await newPdf.save();
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    const fileName = outputName.endsWith('.pdf') ? outputName : outputName + '.pdf';
    download(blob, fileName, 'application/pdf');
    
    return true;
  }
};

window.pdfUtils = pdfUtils;
