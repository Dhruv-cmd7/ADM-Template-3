/**
 * Central Brand & Template Configuration
 * Customize this single file when adapting the UI template to a new project.
 */
export const BRAND_CONFIG = {
  appName: 'Nexus',
  appSubtitle: 'ADMIN PANEL',
  version: 'v2.0',
  storagePrefix: 'nexus_admin_',
  currencySymbol: '$',
  currencyCode: 'USD',
  locale: 'en-US',
  supportEmail: 'support@nexuspanel.io',
  demoAdmin: {
    id: 'adm-001',
    name: 'Alex Morgan',
    email: 'admin@nexuspanel.io',
    role: 'admin',
    title: 'Workspace Administrator',
  },
};

export function formatCurrency(amount, { maximumFractionDigits = 0 } = {}) {
  const num = Number(amount || 0);
  return `${BRAND_CONFIG.currencySymbol}${num.toLocaleString(BRAND_CONFIG.locale, {
    maximumFractionDigits,
  })}`;
}
