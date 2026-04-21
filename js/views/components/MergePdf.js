const MergePdf = {
  template: `
    <div class="card">
      <h3 class="card-title">合并多个PDF文件</h3>
      <div 
        class="drag-area" 
        :class="{ dragover: dragOver }"
        @dragover.prevent="dragOver = true"
        @dragleave="dragOver = false"
        @drop.prevent="handleDrop"
        ref="dropZone"
      >
        <div class="drag-icon">📤</div>
        <div class="drag-text">点击或拖拽PDF文件到此处上传</div>
        <div class="drag-hint">支持多文件上传，可拖拽调整顺序</div>
      </div>
      
      <div v-if="files.length > 0" class="file-list">
        <div v-for="(file, index) in files" :key="index" class="file-item">
          <div class="file-info">
            <span class="file-icon">📄</span>
            <div>
              <div class="file-name">{{ file.name }}</div>
              <div class="file-size">{{ formatFileSize(file.size) }} - {{ file.pageCount }} 页</div>
            </div>
          </div>
          <div class="action-buttons">
            <button v-if="index > 0" class="btn btn-info btn-sm" @click="moveUp(index)">↑</button>
            <button v-if="index < files.length - 1" class="btn btn-info btn-sm" @click="moveDown(index)">↓</button>
            <button class="btn btn-danger btn-sm" @click="removeFile(index)">删除</button>
          </div>
        </div>
      </div>
      
      <div v-if="files.length > 0" class="mt-20">
        <div class="form-group">
          <label class="form-label">输出文件名：</label>
          <input type="text" v-model="outputName" class="form-input" placeholder="请输入输出文件名">
        </div>
        <button class="btn btn-success" :disabled="merging || files.length < 2" @click="mergeFiles">
          <span v-if="merging" class="loading"></span>
          {{ merging ? '合并中...' : '开始合并' }}
        </button>
      </div>
      
      <div v-else class="empty-state mt-20">
        <div class="empty-state-icon">📂</div>
        <div class="empty-state-text">请上传至少2个PDF文件进行合并</div>
      </div>
    </div>
  `,
  setup() {
    const { ref, onMounted } = Vue;
    
    const files = ref([]);
    const dragOver = ref(false);
    const outputName = ref('合并后的文件');
    const merging = ref(false);
    const dropZone = ref(null);
    
    const formatFileSize = window.pdfUtils.formatFileSize;
    
    const addFiles = async (fileList) => {
      for (let i = 0; i < fileList.length; i++) {
        const file = fileList[i];
        if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
          try {
            const pdfItem = await window.pdfUtils.loadPdfFile(file);
            files.value.push(pdfItem);
          } catch (error) {
            console.error('加载PDF失败:', error);
            window.eventBus.emit('toast', { type: 'error', message: `加载文件 ${file.name} 失败` });
          }
        }
      }
    };
    
    const handleDrop = (e) => {
      dragOver.value = false;
      const droppedFiles = e.dataTransfer.files;
      addFiles(droppedFiles);
    };
    
    const moveUp = (index) => {
      if (index > 0) {
        const temp = files.value[index];
        files.value[index] = files.value[index - 1];
        files.value[index - 1] = temp;
      }
    };
    
    const moveDown = (index) => {
      if (index < files.value.length - 1) {
        const temp = files.value[index];
        files.value[index] = files.value[index + 1];
        files.value[index + 1] = temp;
      }
    };
    
    const removeFile = (index) => {
      files.value.splice(index, 1);
    };
    
    const mergeFiles = async () => {
      if (files.value.length < 2) {
        window.eventBus.emit('toast', { type: 'error', message: '请至少选择2个PDF文件' });
        return;
      }
      
      merging.value = true;
      try {
        await window.pdfUtils.mergePdfs(files.value, outputName.value);
        window.eventBus.emit('toast', { type: 'success', message: 'PDF合并成功！' });
      } catch (error) {
        console.error('合并失败:', error);
        window.eventBus.emit('toast', { type: 'error', message: 'PDF合并失败：' + error.message });
      } finally {
        merging.value = false;
      }
    };
    
    onMounted(() => {
      if (dropZone.value) {
        dropZone.value.addEventListener('click', () => {
          const input = document.createElement('input');
          input.type = 'file';
          input.accept = '.pdf';
          input.multiple = true;
          input.onchange = (e) => addFiles(e.target.files);
          input.click();
        });
      }
    });
    
    return {
      files,
      dragOver,
      outputName,
      merging,
      dropZone,
      formatFileSize,
      handleDrop,
      moveUp,
      moveDown,
      removeFile,
      mergeFiles
    };
  }
};

window.MergePdf = MergePdf;
