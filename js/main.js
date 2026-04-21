const { createApp } = Vue;

const App = {
  template: `
    <div class="app-container">
      <sidebar></sidebar>
      <main class="main-content">
        <router-view></router-view>
      </main>
      <toast></toast>
    </div>
  `,
  components: {
    Sidebar: window.Sidebar,
    Toast: window.Toast
  }
};

const app = createApp(App);
app.use(window.router);
app.mount('#app');
