import { useParams, useNavigate } from 'react-router-dom';
import TopNavbar from '../../components/layout/TopNavbar';
import Breadcrumb from '../../components/layout/Breadcrumb';
import Icon from '../../components/common/Icon';
import StatusBadge from '../../components/ui/StatusBadge';
import { useData } from '../../store/dataStore';
import { formatCurrency } from '../../lib/csv';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data } = useData();
  const product = data.products.find((p) => p.id === id);
  const bom = data.bomRecipes.find((b) => b.productId === id);

  if (!product) {
    return (
      <div className="p-lg text-center">
        <p className="text-on-surface-variant mb-4">Product not found.</p>
        <button onClick={() => navigate('/products')} className="text-primary font-label-md">Back to Products</button>
      </div>
    );
  }

  return (
    <>
      <TopNavbar title="Product Detail" />
      <section className="p-lg max-w-[1440px] mx-auto">
        <Breadcrumb items={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Products', to: '/products' }, { label: product.name }]} />
        <button onClick={() => navigate('/products')} className="flex items-center gap-2 text-primary font-label-md text-label-md mb-lg hover:underline">
          <Icon name="arrow_back" className="text-[18px]" /> Back to Products
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg">
          <div className="lg:col-span-1">
            <div className="glass-card rounded-xl overflow-hidden border border-outline-variant">
              <img src={product.image} alt={product.name} className="w-full h-64 object-cover" />
              <div className="p-lg">
                <h2 className="font-headline-md text-headline-md text-on-surface mb-2">{product.name}</h2>
                <p className="font-data-mono text-data-mono text-primary mb-4">{product.sku}</p>
                <StatusBadge status={product.status} />
              </div>
            </div>
          </div>
          <div className="lg:col-span-2 space-y-lg">
            <div className="glass-card rounded-xl p-lg border border-outline-variant">
              <h3 className="font-headline-sm text-headline-sm mb-4">Specifications</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                  { label: 'Category', value: product.category },
                  { label: 'Stock Level', value: product.stock },
                  { label: 'Min Stock', value: product.minStock },
                  { label: 'Cost Price', value: formatCurrency(product.costPrice) },
                  { label: 'Sale Price', value: formatCurrency(product.salePrice) },
                  { label: 'Margin', value: `${Math.round(((product.salePrice - product.costPrice) / product.salePrice) * 100)}%` },
                ].map((item) => (
                  <div key={item.label} className="p-md bg-surface-container-low rounded-lg">
                    <p className="text-label-md text-on-surface-variant mb-1">{item.label}</p>
                    <p className="font-data-mono text-on-surface font-bold">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>
            {bom && (
              <div className="glass-card rounded-xl p-lg border border-outline-variant">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-headline-sm text-headline-sm">Bill of Materials</h3>
                  <button onClick={() => navigate(`/bom/${bom.id}`)} className="text-primary font-label-md text-label-md flex items-center gap-1 hover:underline">
                    View Full BoM <Icon name="chevron_right" className="text-[16px]" />
                  </button>
                </div>
                <table className="w-full">
                  <thead><tr className="border-b border-outline-variant">{['Component', 'SKU', 'Qty', 'Cost'].map((h) => <th key={h} className="text-left py-2 font-label-md text-on-surface-variant">{h}</th>)}</tr></thead>
                  <tbody>
                    {bom.components.map((c) => (
                      <tr key={c.id} className="border-b border-outline-variant/30">
                        <td className="py-2 font-body-md">{c.name}</td>
                        <td className="py-2 font-data-mono text-primary text-sm">{c.sku}</td>
                        <td className="py-2 font-data-mono">{c.qty} {c.unit}</td>
                        <td className="py-2 font-data-mono">{formatCurrency(c.cost)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
