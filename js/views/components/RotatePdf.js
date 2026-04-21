const RotatePdf = {
  template: `
    <div class="card">
      <h3 class="card-title">旋转PDF页面</h3>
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
          <label class="form-label">旋转方式：</label>
          <div class="radio-group">
            <div class="radio-item">
              <input type="radio" v-model="rotateMode" value="all" id="rotate-all">
              <label for="rotate-all">旋转所有页面</label>
            </div>
            <div class="radio-item">
              <input type="radio" v-model="rotateMode" value="selected" id="rotate-selected">
              <label for="rotate-selected">旋转指定页面</label>
            </div>
          </div>
        </div>
        
        <div v-if="rotateMode === 'selected'" class="form-group">
          <label class="form-label">选择要旋转的页面：</label>
          <div class="mt-10">
            <div class="mb-10 flex items-center gap-10">
              <input type="text" v-model="pageInput" class="form-input" placeholder="输入页码，如：1,3,5-10" style="width: 300px;">
              <button class="btn btn-info" @click="parsePages">确认</button>
            </div>
            <div class="checkbox-group" v-if="pageCount > 0">
              <div v-for="page in pageCount" :key="page" class="checkbox-item">
                <input type="checkbox" :value="page" v-model="pagesToRotate" :id="'rot-page-' + page">
                <label :for="'rot-page-' + page">第 {{ page }} 页</label>
              </div>
            </div>
          </div>
        </div>
        
        <div class="form-group">
          <label class="form-label">旋转角度：</label>
          <div class="rotate-buttons">
            <button 
              :class="['rotate-btn', { active: rotateAngle === 90 }]" 
              @click="rotateAngle = 90"
            >
              顺时针90°
            </button>
            <button 
              :class="['rotate-btn', { active: rotateAngle === 180 }]" 
              @click="rotateAngle = 180"
            >
              180°
            </button>
            <button 
              :class="['rotate-btn', { active: rotateAngle === 270 }]" 
              @click="rotateAngle = 270"
            >
              逆时针90°
            </button>
          </div>
        </div>
        
        <div class="form-group">
          <label class="form-label">输出文件名：</label>
          <input type="text" v-model="outputName" class="form-input" placeholder="请输入输出文件名">
        </div>
        
        <button class="btn btn-success" :disabled="rotating" @click="rotatePages">
          <span v-if="rotating" class="loading"></span>
          {{ rotating ? '处理中...' : '开始旋转' }}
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
    const rotateMode = ref('all');
    const pagesToRotate = ref([]);
    const pageInput = ref('');
    const rotateAngle = ref(90);
    const outputName = ref('旋转后的文件');
    const rotating = ref(false);
    
    const formatFileSize = window.pdfUtils.formatFileSize;
    
    const handleFileSelect = async (e) => {
      const file = e.target.files[0];
      if (file) {
        pdfFile.value = file;
        pageCount.value = await window.pdfUtils.getPageCount(file);
        pagesToRotate.value = [];
        pageInput.value = '';
        const baseName = file.name.replace('.pdf', '');
        outputName.value = baseName + '_旋转后';
      }
    };
    
    const removeFile = () => {
      pdfFile.value = null;
      pageCount.value = 0;
      pagesToRotate.value = [];
    };
    
    const parsePages = () => {
      if (pageInput.value) {
        const pages = window.pdfUtils.parsePageRanges(pageInput.value, pageCount.value);
        pagesToRotate.value = pages;
      }
    };
    
    const rotatePages = async () => {
      if (!pdfFile.value) {
        window.eventBus.emit('toast', { type: 'error', message: '请选择PDF文件' });
        return;
      }
      
      if (rotateMode.value === 'selected' && pagesToRotate.value.length === 0) {
        window.eventBus.emit('toast', { type: 'error', message: '请选择要旋转的页面' });
        return;
      }
      
      rotating.value = true;
      try {
        await window.pdfUtils.rotatePdfPages(
          pdfFile.value, 
          pagesToRotate.value, 
          rotateAngle.value, 
          rotateMode.value === 'all', 
          outputName.value
        );
        window.eventBus.emit('toast', { type: 'success', message: 'PDF旋转成功！' });
      } catch (error) {
        console.error('旋转失败:', error);
        window.eventBus.emit('toast', { type: 'error', message: 'PDF旋转失败：' + error.message });
      } finally {
        rotating.value = false;
      }
    };
    
    return {
      pdfFile,
      pageCount,
      rotateMode,
      pagesToRotate,
      pageInput,
      rotateAngle,
      outputName,
      rotating,
      formatFileSize,
      handleFileSelect,
      removeFile,
      parsePages,
      rotatePages
    };
  }
};

window.RotatePdf = RotatePdf;
