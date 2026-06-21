import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../lib/api.js'
import { formatMoney, formatStatus } from '../lib/format.js'

export default function SalesOrderDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)

  useEffect(() => {
    api.getSalesOrder(id).then(setOrder).catch(console.error)
  }, [id])

  if (!order) return <div className="p-lg text-on-surface-variant">Loading order…</div>

  const status = formatStatus(order.status)

  return (
    <div className="p-lg max-w-max-content-width mx-auto">
      <div className="flex items-center gap-2 text-on-surface-variant font-label-md mb-lg">
        <button onClick={() => navigate('/sales')} className="flex items-center gap-1 hover:text-primary transition-colors">
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          Sales Orders
        </button>
        <span>/</span>
        <span className="text-on-surface font-bold">{order.so_number}</span>
      </div>

      {/* Action bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-lg pb-lg border-b border-outline-variant">
        <div className="flex items-center gap-3">
          <span className="status-badge bg-primary-container/10 text-primary">{status}</span>
        </div>
        <div className="flex gap-3">
          <button className="px-5 py-2.5 bg-primary text-on-primary font-label-md text-label-md rounded-lg shadow-sm hover:brightness-110 active:scale-95 transition-all">
            Deliver
          </button>
          <button className="px-5 py-2.5 bg-white border border-outline-variant text-on-surface-variant font-label-md text-label-md rounded-lg hover:bg-surface-container transition-all">
            Edit
          </button>
          <button className="px-5 py-2.5 border border-error text-error font-label-md text-label-md rounded-lg hover:bg-error/5 transition-all">
            Cancel
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg">
        <div className="lg:col-span-2 space-y-lg">
          {/* Order info */}
          <div className="bento-card p-lg rounded-xl">
            <h3 className="font-headline-sm text-headline-sm mb-lg border-b border-surface-container pb-3">Order Details</h3>
            <div className="grid grid-cols-2 gap-x-lg gap-y-xl">
              {[
                ['SO Number', order.so_number],
                ['Customer', order.customer_name],
                ['Sales Person', order.sales_person || '—'],
                ['Total', formatMoney(order.total)],
              ].map(([k, v]) => (
                <div key={k}>
                  <label className="block text-label-md font-label-md text-on-surface-variant mb-1">{k}</label>
                  <p className="font-body-md text-on-surface">{v}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Order lines */}
          <div className="bento-card rounded-xl overflow-hidden">
            <div className="px-lg py-4 border-b border-outline-variant bg-surface-container-low">
              <h3 className="font-headline-sm text-headline-sm">Order Lines</h3>
            </div>
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-surface-container-lowest border-b border-outline-variant">
                  {['Product', 'Qty Ordered', 'Qty Delivered', 'Unit Price', 'Subtotal'].map(h => (
                    <th key={h} className="px-lg py-3 text-left font-label-md text-on-surface-variant uppercase text-xs tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                <tr className="hover:bg-surface-container-lowest transition-colors">
                  <td className="px-lg py-4 font-body-md">Modular Shelf System</td>
                  <td className="px-lg py-4 text-right font-data-mono">5</td>
                  <td className="px-lg py-4 text-right font-data-mono">0</td>
                  <td className="px-lg py-4 text-right font-data-mono">$1,750.00</td>
                  <td className="px-lg py-4 text-right font-data-mono font-bold">$8,750.00</td>
                </tr>
              </tbody>
            </table>
            <div className="p-lg border-t border-outline-variant flex justify-end">
              <div className="space-y-2 text-right min-w-[200px]">
                <div className="flex justify-between gap-8">
                  <span className="text-on-surface-variant">Untaxed Amount</span>
                  <span className="font-data-mono">$8,750.00</span>
                </div>
                <div className="flex justify-between gap-8">
                  <span className="text-on-surface-variant">Taxes (10%)</span>
                  <span className="font-data-mono">$875.00</span>
                </div>
                <div className="flex justify-between gap-8 text-on-surface font-bold pt-2 border-t border-outline-variant">
                  <span>Total</span>
                  <span className="font-data-mono">$9,625.00</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Side info */}
        <div className="space-y-lg">
          <div className="bento-card p-lg rounded-xl">
            <h3 className="font-headline-sm text-headline-sm mb-4">Status Timeline</h3>
            <div className="space-y-4">
              {[
                { label: 'Order Created', done: true, date: 'Oct 23, 2023' },
                { label: 'Confirmed', done: true, date: 'Oct 24, 2023' },
                { label: 'Delivery In Progress', done: false },
                { label: 'Fully Delivered', done: false },
              ].map((s, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${s.done ? 'bg-primary' : 'bg-surface-container border-2 border-outline-variant'}`}>
                    {s.done && <span className="material-symbols-outlined text-white text-[14px]">check</span>}
                  </div>
                  <div>
                    <p className={`font-label-md ${s.done ? 'text-on-surface' : 'text-on-surface-variant'}`}>{s.label}</p>
                    {s.date && <p className="text-[11px] text-on-surface-variant">{s.date}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
