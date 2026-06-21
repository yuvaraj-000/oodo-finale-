import { useParams, useNavigate } from 'react-router-dom';
import TopNavbar from '../../components/layout/TopNavbar';
import Breadcrumb from '../../components/layout/Breadcrumb';
import Icon from '../../components/common/Icon';
import StatusBadge from '../../components/ui/StatusBadge';
import { useData } from '../../store/dataStore';
import { formatCurrency } from '../../lib/csv';

export default function SalesOrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data } = useData();
  const order = data.salesOrders.find((o) => o.id === id);

  if (!order) return <div className="p-lg text-center"><button onClick={() => navigate('/sales')} className="text-primary">Back to Sales Orders</button></div>;

  const progress = order.orderedQty > 0 ? Math.round((order.deliveredQty / order.orderedQty) * 100) : 0;

  return (
    <>
      <TopNavbar title={`Sales Order ${order.id}`} />
      <section className="p-lg max-w-[1440px] mx-auto">
        <Breadcrumb items={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Sales', to: '/sales' }, { label: order.id }]} />
        <button onClick={() => navigate('/sales')} className="flex items-center gap-2 text-primary font-label-md mb-lg hover:underline">
          <Icon name="arrow_back" className="text-[18px]" /> Back to Sales Orders
        </button>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg">
          <div className="glass-card rounded-xl p-lg border border-outline-variant lg:col-span-2">
            <div className="flex items-center justify-between mb-lg">
              <h2 className="font-headline-md text-headline-md">{order.id}</h2>
              <StatusBadge status={order.status} />
            </div>
            <div className="grid grid-cols-2 gap-4 mb-lg">
              {[
                { label: 'Customer', value: order.customer },
                { label: 'Product', value: order.product },
                { label: 'Ordered Quantity', value: order.orderedQty },
                { label: 'Delivered Quantity', value: order.deliveredQty },
                { label: 'Order Total', value: formatCurrency(order.total) },
                { label: 'Unit Price', value: formatCurrency(order.total / order.orderedQty) },
              ].map((item) => (
                <div key={item.label} className="p-md bg-surface-container-low rounded-lg">
                  <p className="text-label-md text-on-surface-variant mb-1">{item.label}</p>
                  <p className="font-body-md font-bold text-on-surface">{item.value}</p>
                </div>
              ))}
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <span className="font-label-md text-on-surface-variant">Delivery Progress</span>
                <span className="font-data-mono text-primary">{progress}%</span>
              </div>
              <div className="w-full bg-surface-container rounded-full h-2">
                <div className="bg-primary h-2 rounded-full transition-all" style={{ width: `${progress}%` }} />
              </div>
            </div>
          </div>
          <div className="glass-card rounded-xl p-lg border border-outline-variant">
            <h3 className="font-headline-sm text-headline-sm mb-4">Customer</h3>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-primary-fixed flex items-center justify-center text-on-primary-fixed font-bold">{order.customerInitials}</div>
              <div>
                <p className="font-body-md font-bold">{order.customer}</p>
                <p className="text-on-surface-variant text-sm">B2B Client</p>
              </div>
            </div>
            <div className="space-y-2 text-body-md text-on-surface-variant">
              <p className="flex items-center gap-2"><Icon name="mail" className="text-[16px]" /> orders@{order.customer.toLowerCase().replace(/\s/g, '')}.com</p>
              <p className="flex items-center gap-2"><Icon name="location_on" className="text-[16px]" /> North America Region</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
