const DeletePdfPages = {
  template: `
    <div class="card">
      <h3 class="card-title">删除PDF中的页面</h3>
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
          <label class="form-label">选择要删除的页面：</label>
          <div class="mt-10">
            <div class="mb-10 flex items-center gap-10">
              <input type="text" v-model="pageInput" class="form-input" placeholder="输入页码，如：1,3,5-10" style="width: 300px;">
              <button class="btn btn-info" @click="parsePages">确认</button>
            </div>
            <div class="checkbox-group" v-if="pageCount > 0">
              <div v-for="page in pageCount" :key="page" class="checkbox-item">
                <input type="checkbox" :value="page" v-model="pagesToDelete" :id="'del-page-' + page">
                <label :for="'del-page-' + page">第 {{ page }} 页</label>
              </div>
            </div>
          </div>
        </div>
        
        <div class="form-group">
          <label class="form-label">输出文件名：</label>
          <input type="text" v-model="outputName" class="form-input" placeholder="请输入输出文件名">
        </div>
        
        <button class="btn btn-success" :disabled="deleting || pagesToDelete.length === 0" @click="deletePages">
          <span v-if="deleting" class="loading"></span>
          {{ deleting ? '处理中...' : '开始删除' }}
        </button>
      </div>
      
      <div v-else class="empty-state mt-20">
        <div class="empty-state-icon">📂</div>
        <div class="empty-state-text">请上传PDF文件</div>
      </div>
    </div>
  `,
  setup() {
    const { ref } = Vue;
    
    const pdfFile = ref(null);
    const pageCount = ref(0);
    const pagesToDelete = ref([]);
    const pageInput = ref('');
    const outputName = ref('删除页面后的文件');
    const deleting = ref(false);
    
    const formatFileSize = window.pdfUtils.formatFileSize;
    
    const handleFileSelect = async (e) => {
      const file = e.target.files[0];
      if (file) {
        pdfFile.value = file;
        pageCount.value = await window.pdfUtils.getPageCount(file);
        pagesToDelete.value = [];
        pageInput.value = '';
        const baseName = file.name.replace('.pdf', '');
        outputName.value = baseName + '_删除后';
      }
    };
    
    const removeFile = () => {
      pdfFile.value = null;
      pageCount.value = 0;
      pagesToDelete.value = [];
    };
    
    const parsePages = () => {
      if (pageInput.value) {
        const pages = window.pdfUtils.parsePageRanges(pageInput.value, pageCount.value);
        pagesToDelete.value = pages;
      }
    };
    
    const deletePages = async () => {
      if (!pdfFile.value) {
        window.eventBus.emit('toast', { type: 'error', message: '请选择PDF文件' });
        return;
      }
      
      if (pagesToDelete.value.length === 0) {
        window.eventBus.emit('toast', { type: 'error', message: '请选择要删除的页面' });
        return;
      }
      
      deleting.value = true;
      try {
        await window.pdfUtils.deletePdfPages(pdfFile.value, pagesToDelete.value, outputName.value);
        window.eventBus.emit('toast', { type: 'success', message: '页面删除成功！' });
      } catch (error) {
        console.error('删除失败:', error);
        window.eventBus.emit('toast', { type: 'error', message: '删除页面失败：' + error.message });
      } finally {
        deleting.value = false;
      }
    };
    
    return {
      pdfFile,
      pageCount,
      pagesToDelete,
      pageInput,
      outputName,
      deleting,
      formatFileSize,
      handleFileSelect,
      removeFile,
      parsePages,
      deletePages
    };
  }
};

window.DeletePdfPages = DeletePdfPages;
