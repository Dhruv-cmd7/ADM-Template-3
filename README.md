# Admin Panel UI Template (`tempalate`)

A standalone, **UI-only** React + Vite + Tailwind CSS admin dashboard design system ready to reuse across future projects.

## Highlights
- **Zero Backend Dependencies**: Runs purely with local state and generic SaaS placeholder data (`src/data/mockData.js`).
- **Single-File Brand Customization**: Update `src/config/brand.js` (`appName`, `currencySymbol`, `locale`, `demoAdmin`) and `src/components/dashboard/BrandLogo.jsx` to rebrand for any project.
- **Complete Design System**:
  - **Light & Dark Mode** with View Transitions API circular radius reveal
  - **Collapsible Sidebar + Mobile Drawer** with collapsed tooltips, badge counters, and pill active indicators
  - **Global Command Search (`Ctrl+K` / `/`)**, Alerts Popover, Profile Menu
  - **Interactive SVG Area/Bar Charts** (`ProgressMetricCard`, `MetricChart`, `RevenueTimeline`)
  - **Kinetic Login Page** with animated canvas wave background (`KineticBackground`, `InteractiveHoverButton`)
  - **Reusable Primitives**: `Badge` suite, `TopMetricCard`, `AnimatedCounter`, `UserAvatar`, `RippleWaveLoader`, `ToastContainer`, `ConfirmationModal`, `UserDetailDrawer`, `ToggleSwitch`, `SegmentedControl`, `EmptyState`, `ErrorState`, `ErrorBoundary`
  - **11 Built-in Template Views**: Overview, Analytics, Projects & Catalog, Users Directory, Billing & Revenue, Team & Roles, Notifications, Support Tickets, Service Health, Settings, and an interactive **UI Kit Showcase**.

## Quick Start

```bash
cd tempalate
npm install
npm run dev
```

To build for production:

```bash
npm run build
```
