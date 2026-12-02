try {
  if (localStorage.getItem('nexus_admin_theme') === 'dark') {
    document.documentElement.classList.add('dark');
  }
} catch (e) {}
