import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../lib/api.js'
import { formatMoney, procurementLabel, productStatusLabel } from '../lib/format.js'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)

  useEffect(() => {
    api.getProduct(id).then(setProduct).catch(console.error)
  }, [id])

  if (!product) {
    return <div className="p-lg text-on-surface-variant">Loading product…</div>
  }

  const freeQty = product.free_to_use_qty ?? Math.max(0, product.on_hand_qty - product.reserved_qty)
  const fields = [
    ['SKU', product.sku],
    ['Category', product.category || '—'],
    ['Sales Price', formatMoney(product.sales_price)],
    ['Cost Price', formatMoney(product.cost_price)],
    ['On Hand Qty', String(product.on_hand_qty)],
    ['Free To Use', String(freeQty)],
    ['Procurement', procurementLabel(product.procurement_method)],
    ['Status', productStatusLabel(product.status)],
  ]

  return (
    <div className="p-lg max-w-max-content-width mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-on-surface-variant font-label-md mb-lg">
        <button onClick={() => navigate('/products')} className="flex items-center gap-1 hover:text-primary transition-colors">
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          Products
        </button>
        <span>/</span>
        <span className="text-on-surface font-bold">{product.product_name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg">
        {/* Main details */}
        <div className="lg:col-span-2 space-y-lg">
          <div className="bento-card p-lg rounded-xl">
            <h2 className="font-headline-sm text-headline-sm mb-lg">{product.product_name}</h2>
            <div className="grid grid-cols-2 gap-xl">
              {fields.map(([k, v]) => (
                <div key={k}>
                  <p className="text-label-md text-on-surface-variant uppercase mb-1">{k}</p>
                  <p className="font-body-md font-semibold text-on-surface">{v}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Stock movements */}
          <div className="bento-card rounded-xl overflow-hidden">
            <div className="px-lg py-4 border-b border-outline-variant bg-surface-container-low">
              <h3 className="font-headline-sm text-headline-sm">Stock Movements</h3>
            </div>
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-surface-container-lowest border-b border-outline-variant">
                  {['Date', 'Type', 'Qty', 'Reference', 'Balance'].map(h => (
                    <th key={h} className="px-lg py-3 text-left font-label-md text-on-surface-variant uppercase text-xs tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {[
                  ['Oct 24', 'IN', '+50', 'PO-2023-8821', '124'],
                  ['Oct 20', 'RESERVED', '-30', 'SO-2023-002', '74'],
                  ['Oct 15', 'OUT', '-20', 'SO-2023-001', '104'],
                ].map(([date, type, qty, ref, bal], i) => (
                  <tr key={i} className="hover:bg-surface-container transition-colors">
                    <td className="px-lg py-3 font-data-mono text-xs">{date}</td>
                    <td className="px-lg py-3">
                      <span className={`status-badge ${type === 'IN' ? 'bg-green-100 text-green-800' : type === 'OUT' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'}`}>
                        {type}
                      </span>
                    </td>
                    <td className={`px-lg py-3 font-data-mono font-bold ${qty.startsWith('+') ? 'text-green-600' : 'text-error'}`}>{qty}</td>
                    <td className="px-lg py-3 font-data-mono text-primary text-xs">{ref}</td>
                    <td className="px-lg py-3 font-data-mono font-bold">{bal}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Side panel */}
        <div className="space-y-lg">
          <div className="bento-card p-lg rounded-xl">
            <h3 className="font-headline-sm text-headline-sm mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button className="w-full flex items-center gap-2 px-4 py-2.5 bg-primary text-on-primary rounded-lg font-label-md text-label-md shadow-sm hover:brightness-110">
                <span className="material-symbols-outlined text-[18px]">edit</span>
                Edit Product
              </button>
              <button className="w-full flex items-center gap-2 px-4 py-2.5 border border-outline-variant text-on-surface rounded-lg font-label-md text-label-md hover:bg-surface-container-low">
                <span className="material-symbols-outlined text-[18px]">history</span>
                View Audit Logs
              </button>
              <button className="w-full flex items-center gap-2 px-4 py-2.5 border border-error text-error rounded-lg font-label-md text-label-md hover:bg-error/5">
                <span className="material-symbols-outlined text-[18px]">archive</span>
                Archive Product
              </button>
            </div>
          </div>

          <div className="bento-card p-lg rounded-xl">
            <h3 className="font-headline-sm text-headline-sm mb-4">Linked BoM</h3>
            <div className="p-md bg-surface-container rounded-lg border border-outline-variant/50">
              <p className="font-label-md text-on-surface">BOM-2023-SOFA-01</p>
              <p className="text-body-md text-on-surface-variant mt-1">8 components · 3 operations</p>
              <button
                onClick={() => navigate('/bom/1')}
                className="mt-3 text-primary font-label-md text-label-md hover:underline flex items-center gap-1"
              >
                View BoM <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
