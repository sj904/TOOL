const Toast = {
  template: `
    <transition name="fade">
      <div v-if="show" class="toast" :class="type">
        {{ message }}
      </div>
    </transition>
  `,
  setup() {
    const { ref, onMounted } = Vue;
    
    const show = ref(false);
    const message = ref('');
    const type = ref('info');
    
    let timer = null;
    
    const showToast = ({ message: msg, type: t }) => {
      if (timer) {
        clearTimeout(timer);
      }
      
      message.value = msg;
      type.value = t || 'info';
      show.value = true;
      
      timer = setTimeout(() => {
        show.value = false;
      }, 3000);
    };
    
    onMounted(() => {
      window.eventBus.on('toast', showToast);
    });
    
    return {
      show,
      message,
      type
    };
  }
};

window.Toast = Toast;
