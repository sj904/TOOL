const Sidebar = {
  template: `
    <aside class="sidebar">
      <div class="sidebar-title">PDF工具包</div>
      <div class="menu-item" :class="{ active: isPdfMenuActive }" @click="togglePdfMenu">
        <span class="menu-icon">📄</span>
        <span>PDF管理</span>
        <span style="margin-left: auto; transition: transform 0.3s;" :style="{ transform: pdfMenuOpen ? 'rotate(90deg)' : 'rotate(0)' }">▶</span>
      </div>
      <div class="submenu" :class="{ show: pdfMenuOpen }">
        <div class="submenu-item" :class="{ active: activeRoute === 'pdf-edit' }" @click="navigateTo('pdf-edit')">
          PDF编辑
        </div>
      </div>
    </aside>
  `,
  setup() {
    const { ref, computed, getCurrentInstance } = Vue;
    const router = VueRouter.useRouter();
    const route = VueRouter.useRoute();
    
    const pdfMenuOpen = ref(true);
    const activeRoute = ref('home');
    
    const isPdfMenuActive = computed(() => {
      return activeRoute.value === 'pdf-edit';
    });
    
    const togglePdfMenu = () => {
      pdfMenuOpen.value = !pdfMenuOpen.value;
    };
    
    const navigateTo = (routeName) => {
      activeRoute.value = routeName;
      if (routeName === 'pdf-edit') {
        router.push('/pdf-edit');
      } else {
        router.push('/');
      }
    };
    
    const { onMounted, watch } = Vue;
    
    onMounted(() => {
      if (route.path === '/pdf-edit') {
        activeRoute.value = 'pdf-edit';
      }
    });
    
    watch(() => route.path, (newPath) => {
      if (newPath === '/pdf-edit') {
        activeRoute.value = 'pdf-edit';
      } else {
        activeRoute.value = 'home';
      }
    });
    
    return {
      pdfMenuOpen,
      activeRoute,
      isPdfMenuActive,
      togglePdfMenu,
      navigateTo
    };
  }
};

window.Sidebar = Sidebar;
