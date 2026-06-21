import { useParams, useNavigate } from 'react-router-dom';
import TopNavbar from '../../components/layout/TopNavbar';
import Breadcrumb from '../../components/layout/Breadcrumb';
import Icon from '../../components/common/Icon';
import StatusBadge from '../../components/ui/StatusBadge';
import { useData } from '../../store/dataStore';

export default function ManufacturingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data } = useData();
  const order = data.manufacturingOrders.find((o) => o.id === id);

  if (!order) return <div className="p-lg text-center"><button onClick={() => navigate('/manufacturing')} className="text-primary">Back</button></div>;

  const progress = order.quantity > 0 ? Math.round((order.completed / order.quantity) * 100) : 0;

  return (
    <>
      <TopNavbar title={`Manufacturing ${order.id}`} />
      <section className="p-lg max-w-[1440px] mx-auto">
        <Breadcrumb items={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Manufacturing', to: '/manufacturing' }, { label: order.id }]} />
        <button onClick={() => navigate('/manufacturing')} className="flex items-center gap-2 text-primary font-label-md mb-lg hover:underline">
          <Icon name="arrow_back" className="text-[18px]" /> Back to Manufacturing
        </button>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-lg">
          <div className="glass-card rounded-xl p-lg border border-outline-variant">
            <div className="flex items-center justify-between mb-lg">
              <h2 className="font-headline-md text-headline-md">{order.id}</h2>
              <StatusBadge status={order.status} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Product', value: order.product },
                { label: 'Production Line', value: order.line },
                { label: 'Target Quantity', value: order.quantity },
                { label: 'Completed', value: order.completed },
                { label: 'Due Date', value: order.dueDate },
                { label: 'Progress', value: `${progress}%` },
              ].map((item) => (
                <div key={item.label} className="p-md bg-surface-container-low rounded-lg">
                  <p className="text-label-md text-on-surface-variant mb-1">{item.label}</p>
                  <p className="font-body-md font-bold">{item.value}</p>
                </div>
              ))}
            </div>
            <div className="mt-lg">
              <div className="w-full bg-surface-container rounded-full h-3">
                <div className="bg-primary h-3 rounded-full transition-all" style={{ width: `${progress}%` }} />
              </div>
            </div>
          </div>
          <div className="glass-card rounded-xl overflow-hidden border border-outline-variant">
            <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuBeKEtngPbElIQ2yVXoGMhqMwATtQZT5KyciVkoxCSxyjxo-q0LGCrw98TsH-KAYu1z6DH8sL8OGrd_Hdoxk4zxvhFfowPJzyeDBnJThzSwUNzJDc7iM9l08Ny8ihyOcDusa_IHm1VO5jOgXW9CujwWfz1ma9Ppfw-QdT-xR4gzykF-niSRgCpsRp12xvZIAIZUmM5WNrWmaAWU94yIcTtDdoJ2JB8Z4eQaZ0Y1wCv8wqQhqkeSg0tYud68jFkDUCBSwiyeVCeonSs" alt="Production line" className="w-full h-64 object-cover" />
            <div className="p-lg">
              <p className="text-label-md text-on-surface-variant">Live Feed — {order.line}</p>
              <p className="font-headline-sm text-headline-sm">{order.product}</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
