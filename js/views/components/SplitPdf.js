const SplitPdf = {
  template: `
    <div class="card">
      <h3 class="card-title">拆分PDF文件</h3>
      <div class="file-input-wrapper">
        <button class="btn btn-primary">
          <span>📤</span>
          <span>选择PDF文件</span>
        </button>
        <input type="file" accept=".pdf" @change="handleFileSelect">
      </div>
      
      <div v-if="pdfFile" class="file-list">
        <div class="file-item">
          <div class="file-info">
            <span class="file-icon">📄</span>
            <div>
              <div class="file-name">{{ pdfFile.name }}</div>
              <div class="file-size">{{ formatFileSize(pdfFile.size) }} - 共 {{ pageCount }} 页</div>
            </div>
          </div>
          <button class="btn btn-danger btn-sm" @click="removeFile">删除</button>
        </div>
      </div>
      
      <div v-if="pdfFile">
        <div class="form-group mt-20">
          <label class="form-label">拆分方式：</label>
          <div class="radio-group">
            <div class="radio-item">
              <input type="radio" v-model="splitMode" value="pages" id="split-pages">
              <label for="split-pages">按页码范围拆分</label>
            </div>
            <div class="radio-item">
              <input type="radio" v-model="splitMode" value="every" id="split-every">
              <label for="split-every">每N页拆分</label>
            </div>
          </div>
        </div>
        
        <div v-if="splitMode === 'pages'" class="form-group">
          <label class="form-label">页码范围（如：1-3,5,7-10）：</label>
          <input type="text" v-model="pageRanges" class="form-input" placeholder="例如：1-3,5,7-10">
        </div>
        
        <div v-if="splitMode === 'every'" class="form-group">
          <label class="form-label">每多少页拆分：</label>
          <input type="number" v-model.number="everyN" min="1" class="form-input form-input-sm">
        </div>
        
        <div class="form-group">
          <label class="form-label">输出文件名前缀：</label>
          <input type="text" v-model="outputPrefix" class="form-input" placeholder="请输入输出文件名前缀">
        </div>
        
        <button class="btn btn-success" :disabled="splitting" @click="splitPdf">
          <span v-if="splitting" class="loading"></span>
          {{ splitting ? '拆分中...' : '开始拆分' }}
        </button>
      </div>
      
      <div v-else class="empty-state mt-20">
        <div class="empty-state-icon">📂</div>
        <div class="empty-state-text">请上传PDF文件进行拆分</div>
      </div>
    </div>
  `,
  setup() {
    const { ref, watch } = Vue;
    
    const pdfFile = ref(null);
    const pageCount = ref(0);
    const splitMode = ref('pages');
    const pageRanges = ref('');
    const everyN = ref(1);
    const outputPrefix = ref('拆分文件');
    const splitting = ref(false);
    
    const formatFileSize = window.pdfUtils.formatFileSize;
    
    const handleFileSelect = async (e) => {
      const file = e.target.files[0];
      if (file) {
        pdfFile.value = file;
        pageCount.value = await window.pdfUtils.getPageCount(file);
        pageRanges.value = '';
        everyN.value = 1;
        const baseName = file.name.replace('.pdf', '');
        outputPrefix.value = baseName + '_part';
      }
    };
    
    const removeFile = () => {
      pdfFile.value = null;
      pageCount.value = 0;
    };
    
    const splitPdf = async () => {
      if (!pdfFile.value) {
        window.eventBus.emit('toast', { type: 'error', message: '请选择PDF文件' });
        return;
      }
      
      splitting.value = true;
      try {
        if (splitMode.value === 'pages') {
          if (!pageRanges.value) {
            window.eventBus.emit('toast', { type: 'error', message: '请输入页码范围' });
            splitting.value = false;
            return;
          }
          
          await window.pdfUtils.splitPdfByRanges(pdfFile.value, pageRanges.value, outputPrefix.value);
        } else {
          await window.pdfUtils.splitPdfByEveryN(pdfFile.value, everyN.value, outputPrefix.value);
        }
        
        window.eventBus.emit('toast', { type: 'success', message: 'PDF拆分成功！' });
      } catch (error) {
        console.error('拆分失败:', error);
        window.eventBus.emit('toast', { type: 'error', message: 'PDF拆分失败：' + error.message });
      } finally {
        splitting.value = false;
      }
    };
    
    return {
      pdfFile,
      pageCount,
      splitMode,
      pageRanges,
      everyN,
      outputPrefix,
      splitting,
      formatFileSize,
      handleFileSelect,
      removeFile,
      splitPdf
    };
  }
};

window.SplitPdf = SplitPdf;
