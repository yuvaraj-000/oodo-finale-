import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../lib/api.js'
import { formatStatus } from '../lib/format.js'

export default function BOMDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [bom, setBom] = useState(null)

  useEffect(() => {
    api.getBOM(id).then(setBom).catch(console.error)
  }, [id])

  const components = bom?.components?.map((c, i) => ({
    num: String(i + 1).padStart(2, '0'),
    icon: 'texture',
    name: c.component_name || c.product_name || '—',
    qty: String(c.quantity),
    unit: c.unit || 'pcs',
  })) || []

  const operations = bom?.operations?.map((op) => ({
    seq: String(op.sequence_no || 0).padStart(2, '0'),
    name: op.operation_name,
    center: op.work_center || '—',
    dur: `${op.duration} min`,
  })) || []

  if (!bom) return <div className="p-lg text-on-surface-variant">Loading BoM…</div>

  return (
    <div className="p-lg max-w-max-content-width mx-auto space-y-lg">
      {/* Breadcrumb + actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-on-surface-variant font-label-md">
          <button
            onClick={() => navigate('/bom')}
            className="flex items-center gap-1 hover:text-primary transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            Back to List
          </button>
          <span>/</span>
          <span className="text-on-surface font-bold truncate max-w-xs">{bom.bom_number}</span>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg border border-outline-variant hover:bg-surface-container-low transition-colors font-label-md">
            <span className="material-symbols-outlined text-[18px]">history</span>
            Logs
          </button>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg border border-error text-error hover:bg-error/5 transition-colors font-label-md">
            <span className="material-symbols-outlined text-[18px]">delete</span>
            Delete
          </button>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-container-highest border border-outline-variant hover:bg-surface-container-high transition-colors font-label-md">
            <span className="material-symbols-outlined text-[18px]">edit</span>
            Edit
          </button>
          <button className="flex items-center gap-2 px-6 py-2 rounded-lg bg-primary text-white hover:brightness-110 transition-all shadow-sm font-label-md">
            <span className="material-symbols-outlined text-[18px]">save</span>
            Save BoM
          </button>
        </div>
      </div>

      {/* Top grid: visual card + form fields */}
      <div className="grid grid-cols-12 gap-lg">
        {/* Visual summary */}
        <div className="col-span-12 lg:col-span-4 bento-card p-lg rounded-xl overflow-hidden relative group">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
          <div className="relative flex flex-col h-full justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-label-md font-bold uppercase tracking-wider">
                  Product Visual
                </span>
                <span className="material-symbols-outlined text-on-surface-variant">info</span>
              </div>
              <div className="w-full aspect-video rounded-lg overflow-hidden bg-surface-container mb-4">
                <img
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDyNyeFsqpKvQUG2u-vtUTG_yTcOQWyggsN6pY05loPhideTqzUY6QvIVC1qHuVviYmvwPo367M0Y3jQtMOi_ZG4Ae_f1v9oCCNPnMo4O_IINx7YbuTbfGw27twKWsTcpWeCqQSu25V_1XGQHsYjgwmB48TEidjrYTMZIdKJNf-WC4VXvn4QnBmZR3HdU4ZRf00xOGbgKAHA0n0FGSz7qUfib3x47eY1554IvL3gw-BzvwDBg_j3jqhlSivfntszflLJzzTgXGl_G8"
                  alt="Oak Executive Desk"
                  className="w-full h-full object-cover"
                />
              </div>
              <h2 className="font-headline-sm text-headline-sm text-on-surface mb-1">Oak Executive Desk v2</h2>
              <p className="text-body-md text-on-surface-variant">Production Ref: BOM-77291-OAK</p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-outline-variant pt-4">
              <div>
                <span className="text-label-md text-on-surface-variant uppercase block">Est. Cost</span>
                <span className="font-headline-sm text-primary font-bold">$425.50</span>
              </div>
              <div className="text-right">
                <span className="text-label-md text-on-surface-variant uppercase block">Lead Time</span>
                <span className="font-headline-sm text-on-surface font-bold">12 Days</span>
              </div>
            </div>
          </div>
        </div>

        {/* Primary details form */}
        <div className="col-span-12 lg:col-span-8 bento-card p-lg rounded-xl">
          <div className="flex items-center gap-2 mb-lg border-b border-outline-variant pb-4">
            <span className="material-symbols-outlined text-primary">fact_check</span>
            <h3 className="font-headline-sm text-headline-sm">BoM Primary Details</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-xl">
            {/* Finished Product */}
            <div className="flex flex-col gap-2">
              <label className="text-label-md text-on-surface-variant uppercase flex items-center gap-1">
                Finished Product <span className="text-error">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-on-surface-variant text-[20px]">inventory_2</span>
                <select className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all bg-surface-container-lowest appearance-none">
                  <option>Oak Executive Desk (OAK-DK-01)</option>
                  <option>Mahogany Meeting Table (MAH-MT-05)</option>
                  <option>Ergo Mesh Chair (CH-ERG-99)</option>
                </select>
                <span className="absolute right-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-on-surface-variant pointer-events-none">unfold_more</span>
              </div>
            </div>

            {/* Reference */}
            <div className="flex flex-col gap-2">
              <label className="text-label-md text-on-surface-variant uppercase">Reference Number</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-on-surface-variant text-[20px]">tag</span>
                <input
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all bg-surface-container-lowest"
                  type="text"
                  defaultValue={id || 'BOM-2023-OAK-DESK-01'}
                />
              </div>
            </div>

            {/* Status */}
            <div className="flex flex-col gap-2">
              <label className="text-label-md text-on-surface-variant uppercase">Lifecycle Status</label>
              <div className="flex items-center gap-4">
                <div className="flex-1 relative">
                  <select className="w-full pl-4 pr-10 py-2.5 rounded-lg border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all bg-surface-container-lowest appearance-none">
                    <option>Draft</option>
                    <option selected>In Production</option>
                    <option>Deprecated</option>
                    <option>Engineering Change</option>
                  </select>
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-on-surface-variant pointer-events-none">expand_more</span>
                </div>
                <div className="px-4 py-2 bg-primary/10 text-primary border border-primary/20 rounded-lg flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  <span className="font-label-md">Active</span>
                </div>
              </div>
            </div>

            {/* Info */}
            <div className="bg-surface-container rounded-lg p-4 flex gap-3 border border-outline-variant/50">
              <span className="material-symbols-outlined text-primary">info</span>
              <div>
                <span className="font-label-md text-on-surface block">Revision Control</span>
                <p className="text-body-md text-on-surface-variant">Last edited by Sarah Miller on Oct 14, 2023 at 09:42 AM.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Components table */}
      <div className="bento-card rounded-xl overflow-hidden">
        <div className="px-lg py-4 border-b border-outline-variant flex items-center justify-between bg-surface-container-low">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center">
              <span className="material-symbols-outlined text-primary">view_module</span>
            </div>
            <div>
              <h3 className="font-headline-sm text-headline-sm">Product Components</h3>
              <p className="text-body-md text-on-surface-variant">Materials and sub-assemblies required for build.</p>
            </div>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 transition-colors font-label-md">
            <span className="material-symbols-outlined text-[18px]">add</span>
            Add Component
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-surface-container-lowest border-b border-outline-variant">
                {['#', 'Component Product', 'Qty Required', 'Unit', 'Actions'].map((h, i) => (
                  <th key={h} className={`px-lg py-4 font-label-md text-label-md text-on-surface-variant uppercase tracking-wider ${i === 2 ? 'text-center' : i === 4 ? 'text-right' : 'text-left'}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30">
              {components.map((c, i) => (
                <tr key={c.num} className={`hover:bg-surface-container-low transition-colors group ${i % 2 !== 0 ? 'bg-surface-container-lowest/50' : ''}`}>
                  <td className="px-lg py-4 font-data-mono text-on-surface-variant">{c.num}</td>
                  <td className="px-lg py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-surface-container flex items-center justify-center">
                        <span className="material-symbols-outlined text-[16px]">{c.icon}</span>
                      </div>
                      <span className="font-label-md text-on-surface">{c.name}</span>
                    </div>
                  </td>
                  <td className="px-lg py-4 text-center font-data-mono text-on-surface">{c.qty}</td>
                  <td className="px-lg py-4 text-on-surface-variant">{c.unit}</td>
                  <td className="px-lg py-4 text-right">
                    <button className="p-1 hover:text-error transition-colors">
                      <span className="material-symbols-outlined text-[20px]">close</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Operations table */}
      <div className="bento-card rounded-xl overflow-hidden">
        <div className="px-lg py-4 border-b border-outline-variant flex items-center justify-between bg-surface-container-low">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-tertiary-fixed-dim/20 flex items-center justify-center">
              <span className="material-symbols-outlined text-tertiary">settings_suggest</span>
            </div>
            <div>
              <h3 className="font-headline-sm text-headline-sm">Routing &amp; Operations</h3>
              <p className="text-body-md text-on-surface-variant">The sequence of manufacturing steps and work centers.</p>
            </div>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-tertiary/10 text-tertiary border border-tertiary/20 hover:bg-tertiary/20 transition-colors font-label-md">
            <span className="material-symbols-outlined text-[18px]">add</span>
            Add Operation
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-surface-container-lowest border-b border-outline-variant">
                {['Seq', 'Operation Name', 'Work Center', 'Duration', 'Actions'].map((h, i) => (
                  <th key={h} className={`px-lg py-4 font-label-md text-label-md text-on-surface-variant uppercase tracking-wider ${i === 3 ? 'text-center' : i === 4 ? 'text-right' : 'text-left'}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30">
              {operations.map((op, i) => (
                <tr key={op.seq} className={`hover:bg-surface-container-low transition-colors ${i % 2 !== 0 ? 'bg-surface-container-lowest/50' : ''}`}>
                  <td className="px-lg py-4 font-data-mono text-on-surface-variant">{op.seq}</td>
                  <td className="px-lg py-4 font-label-md text-on-surface">{op.name}</td>
                  <td className="px-lg py-4">
                    <span className="px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-md">
                      {op.center}
                    </span>
                  </td>
                  <td className="px-lg py-4 text-center font-data-mono text-on-surface">{op.dur}</td>
                  <td className="px-lg py-4 text-right">
                    <button className="p-1 hover:text-error transition-colors">
                      <span className="material-symbols-outlined text-[20px]">close</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer stats */}
      <div className="bento-card p-lg rounded-xl flex items-center justify-between border-t-4 border-primary">
        <div className="flex gap-lg">
          <div>
            <span className="text-label-md text-on-surface-variant uppercase block">Total Components</span>
            <span className="font-headline-md text-headline-md text-on-surface">{components.length} Items</span>
          </div>
          <div className="w-px bg-outline-variant self-center h-10" />
          <div>
            <span className="text-label-md text-on-surface-variant uppercase block">Total Ops Time</span>
            <span className="font-headline-md text-headline-md text-on-surface">135 Minutes</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-body-md text-on-surface-variant italic hidden md:block">
            Configuration valid for production environment.
          </span>
          <button className="flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-white hover:shadow-lg hover:-translate-y-px transition-all font-label-md">
            <span className="material-symbols-outlined text-[20px]">rocket_launch</span>
            Finalize &amp; Release
          </button>
        </div>
      </div>
    </div>
  )
}
