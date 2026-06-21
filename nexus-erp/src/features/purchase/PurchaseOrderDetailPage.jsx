import { useParams, useNavigate } from 'react-router-dom';
import TopNavbar from '../../components/layout/TopNavbar';
import Breadcrumb from '../../components/layout/Breadcrumb';
import Icon from '../../components/common/Icon';
import StatusBadge from '../../components/ui/StatusBadge';
import { useData } from '../../store/dataStore';
import { formatCurrency } from '../../lib/csv';

export default function PurchaseOrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data } = useData();
  const order = data.purchaseOrders.find((o) => o.id === id);

  if (!order) return <div className="p-lg text-center"><button onClick={() => navigate('/purchase')} className="text-primary">Back to Purchase Orders</button></div>;

  const progress = order.orderedQty > 0 ? Math.round((order.receivedQty / order.orderedQty) * 100) : 0;

  return (
    <>
      <TopNavbar title={`Purchase Order ${order.id}`} />
      <section className="p-lg max-w-[1440px] mx-auto">
        <Breadcrumb items={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Purchase', to: '/purchase' }, { label: order.id }]} />
        <button onClick={() => navigate('/purchase')} className="flex items-center gap-2 text-primary font-label-md mb-lg hover:underline">
          <Icon name="arrow_back" className="text-[18px]" /> Back to Purchase Orders
        </button>
        <div className="glass-card rounded-xl p-lg border border-outline-variant">
          <div className="flex items-center justify-between mb-lg">
            <h2 className="font-headline-md text-headline-md">{order.id}</h2>
            <StatusBadge status={order.status} />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-lg">
            {[
              { label: 'Vendor', value: order.vendor },
              { label: 'Items', value: order.items },
              { label: 'Ordered Qty', value: order.orderedQty },
              { label: 'Received Qty', value: order.receivedQty },
              { label: 'Total', value: formatCurrency(order.total) },
              { label: 'Due Date', value: order.dueDate },
            ].map((item) => (
              <div key={item.label} className="p-md bg-surface-container-low rounded-lg">
                <p className="text-label-md text-on-surface-variant mb-1">{item.label}</p>
                <p className="font-body-md font-bold">{item.value}</p>
              </div>
            ))}
          </div>
          <div>
            <div className="flex justify-between mb-2">
              <span className="font-label-md text-on-surface-variant">Receipt Progress</span>
              <span className="font-data-mono text-primary">{progress}%</span>
            </div>
            <div className="w-full bg-surface-container rounded-full h-2">
              <div className="bg-tertiary h-2 rounded-full" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
