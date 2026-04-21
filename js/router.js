const { createRouter, createWebHashHistory } = VueRouter;

const routes = [
  { path: '/', component: window.HomeView },
  { path: '/pdf-edit', component: window.PdfEditView, name: 'pdf-edit' }
];

const router = createRouter({
  history: createWebHashHistory(),
  routes
});

window.router = router;
