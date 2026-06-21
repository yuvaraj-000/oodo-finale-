import { useParams, useNavigate } from 'react-router-dom';
import TopNavbar from '../../components/layout/TopNavbar';
import Breadcrumb from '../../components/layout/Breadcrumb';
import Icon from '../../components/common/Icon';
import StatusBadge from '../../components/ui/StatusBadge';
import { useData } from '../../store/dataStore';
import { formatCurrency } from '../../lib/csv';

export default function BillOfMaterialsDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data } = useData();
  const bom = data.bomRecipes.find((b) => b.id === id);
  const product = bom ? data.products.find((p) => p.id === bom.productId) : null;

  if (!bom) return <div className="p-lg text-center"><button onClick={() => navigate('/bom')} className="text-primary">Back to BoM</button></div>;

  return (
    <>
      <TopNavbar title={`BoM | ${bom.productName}`} />
      <section className="p-lg max-w-[1440px] mx-auto">
        <Breadcrumb items={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'BoM', to: '/bom' }, { label: bom.productName }]} />
        <button onClick={() => navigate('/bom')} className="flex items-center gap-2 text-primary font-label-md mb-lg hover:underline">
          <Icon name="arrow_back" className="text-[18px]" /> Back to BoM List
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg">
          <div className="glass-card rounded-xl p-lg border border-outline-variant">
            <h2 className="font-headline-md text-headline-md mb-2">{bom.productName}</h2>
            <p className="font-data-mono text-primary mb-4">{bom.id} · Version {bom.version}</p>
            <StatusBadge status={bom.status} />
            <div className="mt-lg space-y-3">
              <div className="p-md bg-surface-container-low rounded-lg">
                <p className="text-label-md text-on-surface-variant">Total Component Cost</p>
                <p className="font-display-lg text-display-lg text-primary">{formatCurrency(bom.totalCost)}</p>
              </div>
              <div className="p-md bg-surface-container-low rounded-lg">
                <p className="text-label-md text-on-surface-variant">Components</p>
                <p className="font-headline-sm font-bold">{bom.components.length}</p>
              </div>
              {product && (
                <button onClick={() => navigate(`/products/${product.id}`)} className="w-full py-2 text-primary font-label-md border border-primary/20 rounded-lg hover:bg-primary-container/5">
                  View Product Detail
                </button>
              )}
            </div>
          </div>
          <div className="lg:col-span-2 glass-card rounded-xl border border-outline-variant overflow-hidden">
            <div className="px-lg py-md bg-surface-container-low border-b border-outline-variant">
              <h3 className="font-headline-sm text-headline-sm">Recipe Components</h3>
            </div>
            <table className="w-full text-left">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant">
                  {['Component', 'SKU', 'Quantity', 'Unit', 'Unit Cost', 'Line Total'].map((h) => (
                    <th key={h} className="px-6 py-4 font-label-md text-on-surface-variant">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {bom.components.map((c) => (
                  <tr key={c.id} className="hover:bg-surface-container transition-colors">
                    <td className="px-6 py-4 font-body-md">{c.name}</td>
                    <td className="px-6 py-4 font-data-mono text-primary text-sm">{c.sku}</td>
                    <td className="px-6 py-4 font-data-mono text-center">{c.qty}</td>
                    <td className="px-6 py-4 font-body-md text-on-surface-variant">{c.unit}</td>
                    <td className="px-6 py-4 font-data-mono">{formatCurrency(c.cost)}</td>
                    <td className="px-6 py-4 font-data-mono font-bold">{formatCurrency(c.cost * c.qty)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-surface-container-low">
                  <td colSpan={5} className="px-6 py-4 font-label-md text-right">Total Recipe Cost</td>
                  <td className="px-6 py-4 font-data-mono font-bold text-primary">{formatCurrency(bom.totalCost)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
