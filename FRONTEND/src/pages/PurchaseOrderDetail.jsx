import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../lib/api.js'
import { formatMoney, formatStatus } from '../lib/format.js'

export default function PurchaseOrderDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const item = order?.items?.[0]
  const [qty, setQty] = useState(150)
  const [price, setPrice] = useState(45.50)

  useEffect(() => {
    api.getPurchaseOrder(id).then((o) => {
      setOrder(o)
      if (o.items?.[0]) {
        setQty(o.items[0].ordered_qty)
        setPrice(Number(o.items[0].cost_price))
      }
    }).catch(console.error)
  }, [id])

  const total = item ? Number(item.subtotal).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : (qty * price).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

  if (!order) return <div className="p-lg text-on-surface-variant">Loading purchase order…</div>

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* Content */}
      <div className="flex-1 overflow-y-auto p-lg space-y-lg">
        {/* Breadcrumb & status */}
        <div className="flex justify-between items-center">
          <nav className="flex items-center text-on-surface-variant text-label-md gap-1">
            <button onClick={() => navigate('/purchase')} className="hover:text-primary cursor-pointer transition-colors">Purchase Orders</button>
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            <span className="font-bold text-on-surface">{order.po_number}</span>
          </nav>
          <div className="flex items-center gap-2">
            <span className="text-label-md text-outline uppercase tracking-wider">Status:</span>
            <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-label-md font-bold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-700" />
              {formatStatus(order.status)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-lg items-start">
          {/* Main form */}
          <div className="col-span-12 lg:col-span-8 space-y-lg">
            {/* Order details */}
            <div className="bg-white border border-outline-variant rounded-xl p-lg shadow-sm">
              <h3 className="font-headline-sm text-headline-sm mb-lg flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">info</span>
                Order Details
              </h3>
              <div className="grid grid-cols-2 gap-x-lg gap-y-6">
                <div className="space-y-2">
                  <label className="font-label-md text-label-md text-on-surface-variant">Vendor</label>
                  <div className="relative">
                    <select className="w-full h-11 bg-white border border-outline-variant rounded-lg px-4 font-body-md text-on-surface appearance-none focus:ring-2 focus:ring-primary focus:border-primary outline-none">
                      <option>Lumber Global Solutions</option>
                      <option>Oak & Iron Co.</option>
                      <option>Nordic Textiles Ltd.</option>
                    </select>
                    <span className="material-symbols-outlined absolute right-3 top-2.5 pointer-events-none text-outline">expand_more</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="font-label-md text-label-md text-on-surface-variant">Responsible Person</label>
                  <div className="relative">
                    <input
                      className="w-full h-11 bg-white border border-outline-variant rounded-lg px-4 pr-10 font-body-md text-on-surface focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                      type="text"
                      defaultValue="Jonathan Doe"
                    />
                    <span className="material-symbols-outlined absolute right-3 top-2.5 text-outline">person</span>
                  </div>
                </div>
                <div className="col-span-2 space-y-2">
                  <label className="font-label-md text-label-md text-on-surface-variant">Product</label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <input
                        className="w-full h-11 bg-white border border-outline-variant rounded-lg px-10 font-body-md text-on-surface focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                        placeholder="Search product by SKU or name..."
                        type="text"
                      />
                      <span className="material-symbols-outlined absolute left-3 top-2.5 text-outline">search</span>
                    </div>
                    <button className="h-11 px-4 bg-surface-container text-primary font-label-md rounded-lg flex items-center gap-2 hover:bg-surface-container-high transition-colors">
                      <span className="material-symbols-outlined text-[18px]">add</span>
                      Add New
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Line items table */}
            <div className="bg-white border border-outline-variant rounded-xl overflow-hidden shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    {['Ordered Qty', 'Received Qty', 'Cost Price', 'Total'].map(h => (
                      <th key={h} className={`px-6 py-4 font-label-md text-label-md text-on-surface-variant uppercase tracking-wider ${h === 'Total' ? 'text-right' : ''}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  <tr className="hover:bg-surface-container-lowest transition-colors">
                    <td className="px-6 py-4">
                      <input
                        className="w-24 h-10 bg-white border border-outline-variant rounded-lg px-3 font-data-mono text-center focus:ring-2 focus:ring-primary outline-none"
                        type="number"
                        value={qty}
                        onChange={e => setQty(parseFloat(e.target.value) || 0)}
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <input
                          className="w-24 h-10 bg-surface-container-low border border-outline-variant rounded-lg px-3 font-data-mono text-center text-outline"
                          readOnly
                          type="number"
                          value={0}
                        />
                        <span className="text-[12px] bg-red-50 text-red-600 px-2 py-0.5 rounded font-bold">Pending</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="relative">
                        <span className="absolute left-3 top-2 text-outline">$</span>
                        <input
                          className="w-32 h-10 bg-white border border-outline-variant rounded-lg pl-7 pr-3 font-data-mono focus:ring-2 focus:ring-primary outline-none"
                          type="number"
                          step="0.01"
                          value={price}
                          onChange={e => setPrice(parseFloat(e.target.value) || 0)}
                        />
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="font-headline-sm text-headline-sm text-primary">${total}</span>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div className="p-6 bg-surface-container-lowest flex justify-between items-center border-t border-outline-variant/50">
                <span className="text-body-md text-on-surface-variant italic">* Last updated 2 minutes ago</span>
                <div className="flex items-center gap-4">
                  <span className="font-label-md text-on-surface-variant">
                    Tax (8%): ${(qty * price * 0.08).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                  <div className="h-8 w-px bg-outline-variant" />
                  <span className="font-headline-sm text-headline-sm">
                    Grand Total: <span className="text-primary">${(qty * price * 1.08).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="col-span-12 lg:col-span-4 space-y-lg">
            {/* Actions */}
            <div className="bg-white border border-outline-variant rounded-xl p-lg shadow-sm space-y-4">
              <button className="w-full py-4 bg-primary text-white rounded-xl font-headline-sm flex items-center justify-center gap-3 hover:bg-blue-700 transition-all shadow-md shadow-primary/20">
                <span className="material-symbols-outlined">check_circle</span>
                Confirm Order
              </button>
              <div className="grid grid-cols-2 gap-3">
                <button className="py-3 bg-green-600 text-white rounded-lg font-label-md flex items-center justify-center gap-2 hover:bg-green-700 transition-all">
                  <span className="material-symbols-outlined text-[20px]">inventory_2</span>
                  Receive
                </button>
                <button className="py-3 bg-white border border-outline-variant text-on-surface rounded-lg font-label-md flex items-center justify-center gap-2 hover:bg-surface-container transition-all">
                  <span className="material-symbols-outlined text-[20px]">save</span>
                  Save
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button className="py-2.5 bg-red-50 text-error border border-red-200 rounded-lg font-label-md flex items-center justify-center gap-2 hover:bg-red-100 transition-all">
                  <span className="material-symbols-outlined text-[20px]">cancel</span>
                  Cancel
                </button>
                <button onClick={() => navigate('/logs')} className="py-2.5 bg-white border border-outline-variant text-on-surface rounded-lg font-label-md flex items-center justify-center gap-2 hover:bg-surface-container transition-all">
                  <span className="material-symbols-outlined text-[20px]">history</span>
                  Logs
                </button>
              </div>
            </div>

            {/* Vendor insight */}
            <div className="bg-surface-container-high rounded-xl p-lg space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-headline-sm text-headline-sm">Vendor Insight</h4>
                <span className="bg-white px-2 py-1 rounded text-[10px] font-bold text-primary border border-primary/20">PREFERRED</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center">
                  <span className="material-symbols-outlined text-outline">factory</span>
                </div>
                <div>
                  <p className="font-label-md">Lumber Global Solutions</p>
                  <p className="text-[12px] text-on-surface-variant">Lead Time: 5-7 days</p>
                </div>
              </div>
              <div className="space-y-3 pt-2">
                <div className="flex justify-between text-body-md">
                  <span className="text-on-surface-variant">Reliability Score</span>
                  <span className="font-data-mono text-green-600">98%</span>
                </div>
                <div className="w-full bg-white h-2 rounded-full overflow-hidden">
                  <div className="bg-green-500 h-full w-[98%]" />
                </div>
                <div className="flex justify-between text-body-md">
                  <span className="text-on-surface-variant">Active Orders</span>
                  <span className="font-data-mono">4</span>
                </div>
              </div>
            </div>

            {/* Visual */}
            <div className="relative h-48 rounded-xl overflow-hidden group">
              <div
                className="w-full h-full bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                style={{ backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuCbIyMCai_YDYYZaeuPGFyaVSZG63vYRTYScZOp7IkS1ylviwJ8MiKY3zV570tPpd71dgtqf3vCmazVaSNM3ENuWa_Hxi7FH5lp9PObdlmQqT9vQCqi6m4oQ7eVjbV14dA1QQ8W0Jmj5NhAM0cqgTA_d0TbOC2BnaB1s9vREP35jXvB0qChIjWKJylh8NUZK4wZcNTO29SpVBOcRwliQmZxU_2-iFdmoJeKDTLdGwAxfJAhAT-zzY9uYRIkH9rbHMCov2WAhicL5s0')` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a]/80 to-transparent flex items-end p-4">
                <div>
                  <p className="text-white font-headline-sm">Premium Oak Panels</p>
                  <p className="text-white/70 text-[12px]">Category: Raw Materials</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Back button */}
      <div className="flex justify-end p-lg border-t border-outline-variant bg-surface">
        <button
          onClick={() => navigate('/purchase')}
          className="bg-inverse-surface text-inverse-on-surface px-6 py-3 rounded-full flex items-center gap-2 shadow-xl hover:-translate-y-1 transition-all"
        >
          <span className="material-symbols-outlined text-[20px]">keyboard_return</span>
          <span className="font-label-md">Back to List</span>
        </button>
      </div>
    </div>
  )
}
