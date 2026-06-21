import TopNavbar from '../../components/layout/TopNavbar';
import Breadcrumb from '../../components/layout/Breadcrumb';
import Icon from '../../components/common/Icon';

const COLORS = [
  { name: 'Primary Blue', hex: '#0058be', token: 'primary' },
  { name: 'Navy Night', hex: '#0f172a', token: 'sidebar' },
  { name: 'Surface', hex: '#f8f9ff', token: 'surface' },
  { name: 'Tertiary', hex: '#924700', token: 'tertiary' },
  { name: 'Error', hex: '#ba1a1a', token: 'error' },
  { name: 'Success Green', hex: '#16a34a', token: 'success' },
];

const TYPOGRAPHY = [
  { name: 'Display LG', font: 'Hanken Grotesk', size: '36px', weight: '700', sample: 'Operational Overview' },
  { name: 'Headline MD', font: 'Hanken Grotesk', size: '24px', weight: '600', sample: 'Product Inventory' },
  { name: 'Headline SM', font: 'Hanken Grotesk', size: '20px', weight: '600', sample: 'Sales Orders' },
  { name: 'Body MD', font: 'Inter', size: '14px', weight: '400', sample: 'Manage and monitor your furniture manufacturing catalog.' },
  { name: 'Label MD', font: 'Inter', size: '12px', weight: '600', sample: 'TOTAL PRODUCTS' },
  { name: 'Data Mono', font: 'JetBrains Mono', size: '13px', weight: '500', sample: 'SO-2023-001' },
];

export default function IndustrialPrecisionPage() {
  return (
    <main className="min-h-screen">
      <TopNavbar title="Industrial Precision Design System" />
      <section className="p-lg max-w-[1440px] mx-auto">
        <Breadcrumb items={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Industrial Precision' }]} />

        <div className="mb-xl">
          <h1 className="font-display-lg text-display-lg text-on-background mb-2">Industrial Precision</h1>
          <p className="text-body-lg text-on-surface-variant max-w-2xl">
            The design system engineered for high-stakes furniture manufacturing — clarity, efficiency, and reliability with a Corporate Modern aesthetic.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-lg mb-lg">
          <div className="glass-card rounded-xl p-lg border border-outline-variant">
            <h3 className="font-headline-sm text-headline-sm mb-4 flex items-center gap-2"><Icon name="palette" className="text-primary" /> Color Palette</h3>
            <div className="grid grid-cols-2 gap-3">
              {COLORS.map((c) => (
                <div key={c.name} className="flex items-center gap-3 p-3 bg-surface-container-low rounded-lg">
                  <div className="w-10 h-10 rounded-lg border border-outline-variant" style={{ backgroundColor: c.hex }} />
                  <div>
                    <p className="font-label-md text-label-md">{c.name}</p>
                    <p className="font-data-mono text-[12px] text-on-surface-variant">{c.hex}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card rounded-xl p-lg border border-outline-variant">
            <h3 className="font-headline-sm text-headline-sm mb-4 flex items-center gap-2"><Icon name="text_fields" className="text-primary" /> Typography</h3>
            <div className="space-y-4">
              {TYPOGRAPHY.map((t) => (
                <div key={t.name} className="p-3 bg-surface-container-low rounded-lg">
                  <div className="flex justify-between mb-1">
                    <span className="font-label-md text-label-md text-on-surface-variant">{t.name}</span>
                    <span className="font-data-mono text-[11px] text-outline">{t.font} · {t.size} · {t.weight}</span>
                  </div>
                  <p style={{ fontFamily: t.font, fontSize: t.size, fontWeight: t.weight }} className="text-on-surface">{t.sample}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="glass-card rounded-xl p-lg border border-outline-variant mb-lg">
          <h3 className="font-headline-sm text-headline-sm mb-4 flex items-center gap-2"><Icon name="widgets" className="text-primary" /> Component Samples</h3>
          <div className="flex flex-wrap gap-4 items-center">
            <button className="px-6 py-2.5 bg-primary text-on-primary rounded-lg font-label-md shadow-sm">Primary CTA</button>
            <button className="px-6 py-2.5 border border-outline-variant rounded-lg font-label-md hover:bg-surface-container-low">Secondary</button>
            <span className="status-badge bg-green-100 text-green-700">Success</span>
            <span className="status-badge bg-tertiary-fixed text-on-tertiary-fixed-variant">Warning</span>
            <span className="status-badge bg-error-container text-on-error-container">Error</span>
            <input className="px-4 py-2 border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary" placeholder="Input field" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
          {[
            { title: 'Cards & Sections', desc: 'rounded-xl (1.5rem) containers for manufacturing modules', icon: 'crop_square' },
            { title: 'Data Tables', desc: 'Sticky headers, zebra-striping, JetBrains Mono for SKUs', icon: 'table' },
            { title: 'Sidebar Nav', desc: '#0f172a background with 4px blue active indicator', icon: 'side_navigation' },
          ].map((item) => (
            <div key={item.title} className="glass-card rounded-xl p-lg border border-outline-variant">
              <Icon name={item.icon} className="text-primary text-2xl mb-3" />
              <h4 className="font-headline-sm text-headline-sm mb-2">{item.title}</h4>
              <p className="text-body-md text-on-surface-variant">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
