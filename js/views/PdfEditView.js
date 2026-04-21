const PdfEditView = {
  template: `
    <div>
      <div class="page-header">
        <h1 class="page-title">PDF编辑</h1>
      </div>
      
      <div class="tabs">
        <div class="tab-item" :class="{ active: activeTab === 'merge' }" @click="activeTab = 'merge'">合并PDF</div>
        <div class="tab-item" :class="{ active: activeTab === 'split' }" @click="activeTab = 'split'">拆分PDF</div>
        <div class="tab-item" :class="{ active: activeTab === 'delete' }" @click="activeTab = 'delete'">删除页面</div>
        <div class="tab-item" :class="{ active: activeTab === 'rotate' }" @click="activeTab = 'rotate'">旋转PDF</div>
      </div>
      
      <transition name="fade" mode="out-in">
        <merge-pdf v-if="activeTab === 'merge'" :key="'merge'"></merge-pdf>
        <split-pdf v-else-if="activeTab === 'split'" :key="'split'"></split-pdf>
        <delete-pdf-pages v-else-if="activeTab === 'delete'" :key="'delete'"></delete-pdf-pages>
        <rotate-pdf v-else-if="activeTab === 'rotate'" :key="'rotate'"></rotate-pdf>
      </transition>
    </div>
  `,
  components: {
    MergePdf: window.MergePdf,
    SplitPdf: window.SplitPdf,
    DeletePdfPages: window.DeletePdfPages,
    RotatePdf: window.RotatePdf
  },
  setup() {
    const { ref } = Vue;
    const activeTab = ref('merge');
    
    return {
      activeTab
    };
  }
};

window.PdfEditView = PdfEditView;
