import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../lib/api.js'
import { formatStatus } from '../lib/format.js'

const TABS = ['components', 'operations', 'logs']

export default function ManufacturingOrderDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('components')
  const [order, setOrder] = useState(null)

  useEffect(() => {
    api.getManufacturingOrder(id).then(setOrder).catch(console.error)
  }, [id])

  if (!order) return <div className="p-lg text-on-surface-variant">Loading manufacturing order…</div>

  return (
    <div className="min-h-screen flex flex-col">
      {/* Page toolbar */}
      <div className="p-lg border-b border-outline-variant bg-surface">
        <div className="flex flex-col gap-1 mb-lg">
          <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface">{order.mo_number}</h2>
          <p className="text-on-surface-variant text-body-md">{order.product_name} · {formatStatus(order.status)}</p>
        </div>

        {/* Action toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-lg border-b border-outline-variant">
          <div className="flex flex-wrap items-center gap-3">
            <button className="px-5 py-2.5 bg-primary text-on-primary font-label-md rounded-lg shadow-sm hover:brightness-110 active:scale-95 transition-all">
              Confirm
            </button>
            <button className="px-5 py-2.5 bg-surface-container-highest text-primary font-label-md rounded-lg hover:bg-primary-fixed transition-all active:scale-95">
              Start
            </button>
            <button className="px-5 py-2.5 bg-green-600 text-white font-label-md rounded-lg shadow-sm hover:bg-green-700 active:scale-95 transition-all flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">check_circle</span>
              Produce
            </button>
            <button className="px-5 py-2.5 bg-white border border-outline-variant text-on-surface-variant font-label-md rounded-lg hover:bg-surface-container transition-all active:scale-95">
              Save
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/logs')}
              className="px-4 py-2.5 text-on-surface-variant hover:bg-surface-container-low rounded-lg transition-all flex items-center gap-2 font-label-md"
            >
              <span className="material-symbols-outlined text-[18px]">history</span>
              Logs
            </button>
            <button className="px-4 py-2.5 text-error hover:bg-error-container/20 rounded-lg transition-all flex items-center gap-2 font-label-md">
              <span className="material-symbols-outlined text-[18px]">cancel</span>
              Cancel
            </button>
            <button
              onClick={() => navigate('/manufacturing')}
              className="flex items-center gap-2 px-4 py-2 text-on-surface-variant hover:bg-surface-container-low rounded-lg transition-colors font-label-md"
            >
              <span className="material-symbols-outlined text-[20px]">arrow_back</span>
              Back
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <section className="flex-1 p-lg max-w-max-content-width w-full mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg">
          {/* Left: Form + Tabs */}
          <div className="lg:col-span-2 space-y-lg">
            {/* Order details */}
            <div className="bg-white p-lg rounded-xl border border-outline-variant shadow-sm">
              <h3 className="font-headline-sm text-headline-sm mb-lg border-b border-surface-container pb-3">Order Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-lg gap-y-xl">
                <div className="space-y-1.5">
                  <label className="block text-label-md font-label-md text-on-surface-variant">Product to Manufacture</label>
                  <div className="relative">
                    <input
                      className="w-full px-4 py-3 rounded-lg border border-outline-variant focus:ring-2 focus:ring-primary focus:border-primary transition-all font-body-md bg-surface-container-low"
                      readOnly
                      type="text"
                      defaultValue="Oak Dining Table v2"
                    />
                    <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-outline">chair</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-label-md font-label-md text-on-surface-variant">Bill of Materials (BoM)</label>
                  <select className="w-full px-4 py-3 rounded-lg border border-outline-variant focus:ring-2 focus:ring-primary focus:border-primary transition-all font-body-md bg-white">
                    <option>BOM/OAK/2024/V2 - Standard Assembly</option>
                    <option>BOM/OAK/2024/V1 - Legacy</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-label-md font-label-md text-on-surface-variant">Quantity to Produce</label>
                  <div className="flex items-center">
                    <input
                      className="w-full px-4 py-3 rounded-l-lg border border-outline-variant focus:ring-2 focus:ring-primary focus:border-primary transition-all font-body-md"
                      type="number"
                      defaultValue={50}
                    />
                    <span className="px-4 py-3 bg-surface-container border border-l-0 border-outline-variant rounded-r-lg text-on-surface-variant font-label-md">
                      Units
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-label-md font-label-md text-on-surface-variant">Responsible Person</label>
                  <div className="relative">
                    <input
                      className="w-full pl-10 pr-4 py-3 rounded-lg border border-outline-variant focus:ring-2 focus:ring-primary focus:border-primary transition-all font-body-md"
                      type="text"
                      defaultValue="Marco Verratti"
                    />
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline">person</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-xl border border-outline-variant shadow-sm overflow-hidden">
              {/* Tab bar */}
              <div className="flex border-b border-outline-variant bg-surface-container-low overflow-x-auto">
                {[
                  { key: 'components', label: 'Components' },
                  { key: 'operations', label: 'Operations' },
                  { key: 'logs',       label: 'Production Logs' },
                ].map(({ key, label }) => (
                  <button
                    key={key}
                    onClick={() => setActiveTab(key)}
                    className={`px-lg py-4 font-label-md text-label-md whitespace-nowrap border-b-2 transition-all ${
                      activeTab === key
                        ? 'text-primary border-primary'
                        : 'text-on-surface-variant border-transparent hover:text-on-surface'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Components panel */}
              {activeTab === 'components' && (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead className="bg-surface-container-low border-b border-outline-variant">
                      <tr>
                        {['Product', 'Required', 'Available', 'Consumed', 'Status'].map((h, i) => (
                          <th key={h} className={`px-lg py-4 font-label-md text-label-md text-on-surface-variant uppercase tracking-wider ${i > 0 ? 'text-right' : ''} ${h === 'Status' ? 'text-center' : ''}`}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-container">
                      {[
                        { name: 'Oak Wood Panel 240cm',    req: '100.00 m²',  avail: '450.00 m²',   availColor: 'text-green-600', cons: '0.00 m²',  status: 'Ready',    statusCls: 'bg-green-100 text-green-800' },
                        { name: 'Metal Leg Bracket - Black',req: '200.00 pcs', avail: '1,200.00 pcs', availColor: 'text-green-600', cons: '0.00 pcs', status: 'Ready',    statusCls: 'bg-green-100 text-green-800' },
                        { name: 'Wood Varnish - Matte',    req: '25.00 L',    avail: '12.50 L',      availColor: 'text-error font-bold',   cons: '0.00 L',  status: 'Shortage', statusCls: 'bg-orange-100 text-orange-800' },
                      ].map((c, i) => (
                        <tr key={i} className={`hover:bg-surface-container-lowest transition-colors ${i % 2 !== 0 ? 'bg-slate-50/50' : ''}`}>
                          <td className="px-lg py-4 font-body-md">{c.name}</td>
                          <td className="px-lg py-4 text-right font-data-mono">{c.req}</td>
                          <td className={`px-lg py-4 text-right font-data-mono ${c.availColor}`}>{c.avail}</td>
                          <td className="px-lg py-4 text-right font-data-mono">{c.cons}</td>
                          <td className="px-lg py-4 text-center">
                            <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${c.statusCls}`}>{c.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Operations panel */}
              {activeTab === 'operations' && (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead className="bg-surface-container-low border-b border-outline-variant">
                      <tr>
                        {['Name', 'Work Center', 'Duration', 'Status'].map((h) => (
                          <th key={h} className="px-lg py-4 font-label-md text-label-md text-on-surface-variant text-left">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-container">
                      {[
                        { name: 'Precision Cutting', center: 'CNC Machine 04',   dur: '120 min' },
                        { name: 'Manual Sanding',    center: 'Finishing Station B', dur: '240 min' },
                      ].map((op, i) => (
                        <tr key={i} className="hover:bg-surface-container-lowest transition-colors">
                          <td className="px-lg py-4 font-body-md">{op.name}</td>
                          <td className="px-lg py-4 font-body-md">{op.center}</td>
                          <td className="px-lg py-4 font-data-mono text-right">{op.dur}</td>
                          <td className="px-lg py-4 text-center">
                            <span className="inline-flex px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800 text-[11px] font-bold uppercase">Planned</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Logs panel */}
              {activeTab === 'logs' && (
                <div className="p-lg space-y-4">
                  {[
                    { dot: 'bg-primary', text: 'Manufacturing Order confirmed by', bold: 'System Admin', time: 'Oct 24, 2024 - 09:15 AM' },
                    { dot: 'bg-outline',  text: 'Order created in draft state',      bold: '',           time: 'Oct 24, 2024 - 08:30 AM' },
                  ].map((l, i) => (
                    <div key={i} className="flex items-start gap-4 p-4 rounded-lg bg-surface-container-lowest border border-outline-variant">
                      <div className={`mt-1 w-2 h-2 rounded-full ring-4 ring-primary-container/20 flex-shrink-0 ${l.dot}`} />
                      <div className="flex-1">
                        <p className="font-body-md text-on-surface">
                          {l.text} {l.bold && <span className="font-bold">{l.bold}</span>}
                        </p>
                        <p className="text-on-surface-variant text-xs mt-1">{l.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Status + Warehouse + Photo */}
          <div className="space-y-lg">
            {/* Status card */}
            <div className="bg-white p-lg rounded-xl border border-outline-variant shadow-sm space-y-lg">
              <div>
                <label className="block text-label-md font-label-md text-on-surface-variant mb-2">Current Status</label>
                <div className="py-3 px-4 bg-primary-container/10 border border-primary/20 rounded-lg flex items-center justify-between">
                  <span className="font-bold text-primary uppercase text-sm tracking-widest">In Progress</span>
                  <span className="material-symbols-outlined text-primary animate-spin" style={{ fontVariationSettings: "'wght' 200" }}>settings</span>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-label-md">
                  <span className="text-on-surface-variant">Production Progress</span>
                  <span className="font-bold">24%</span>
                </div>
                <div className="w-full bg-surface-container-high rounded-full h-2">
                  <div className="bg-primary h-2 rounded-full" style={{ width: '24%' }} />
                </div>
              </div>
              <div className="pt-4 border-t border-outline-variant space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-body-md text-on-surface-variant">Finished Qty</span>
                  <div className="text-right">
                    <span className="text-headline-sm font-bold">12</span>
                    <span className="text-on-surface-variant text-xs"> / 50</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-body-md text-on-surface-variant">Wastage Rate</span>
                  <span className="font-data-mono text-error">1.2%</span>
                </div>
              </div>
            </div>

            {/* Warehouse card */}
            <div className="bg-inverse-surface text-inverse-on-surface p-lg rounded-xl shadow-sm relative overflow-hidden group">
              <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
                <span className="material-symbols-outlined" style={{ fontSize: 96 }}>inventory_2</span>
              </div>
              <h4 className="font-headline-sm text-headline-sm mb-4">Inventory Check</h4>
              <p className="text-body-md opacity-80 mb-6">
                Components for 38 additional units available in Main Warehouse.
              </p>
              <div className="space-y-3">
                {[
                  { icon: 'location_on', label: 'Source: WH/Main/Production' },
                  { icon: 'input',       label: 'Dest: WH/Main/Finished' },
                ].map(({ icon, label }) => (
                  <div key={label} className="flex items-center gap-3 py-2 border-b border-white/10">
                    <span className="material-symbols-outlined text-primary-fixed-dim">{icon}</span>
                    <span className="text-label-md">{label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Workshop photo */}
            <div className="relative h-64 rounded-xl border border-outline-variant overflow-hidden group">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCXw7vBag7MRfVUvtP8rMZZVD9CX-sx16pbKEA1AZ5qZOXWHgarO1r8oTsQW1EhdUuV6gTzXEsQwm3crxestZonogvpoT17LxecFN5oVC0gHResEjU-NhieqyddgBSw41KpXWgbZEavnKauPoXCSGMulodEgIHLwch472pilIo0LTKs6J4D5haDC5icgDm4O9otSClpsb24duYZVnDoWd9e0RISU5EtdsJiiKqjan0L9rjJuKZh-LFiofxukh787m5FF1jQAHlNZzI"
                alt="Workshop"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-lg">
                <span className="text-white font-bold text-lg">Workshop Overview</span>
                <span className="text-white/70 text-xs">Real-time station monitoring active</span>
              </div>
              <div className="absolute top-4 right-4 bg-green-500/90 text-white text-[10px] px-2 py-1 rounded font-bold animate-pulse">
                LIVE
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
