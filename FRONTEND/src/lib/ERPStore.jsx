import { createContext, useContext, useState, useEffect, useCallback } from 'react'

// Initial sample data for demo
const initialProducts = [
  {
    id: 1,
    name: 'Office Chair',
    sku: 'FUR-001',
    salesPrice: 12500,
    costPrice: 8500,
    onHandQty: 50,
    reservedQty: 10,
    status: 'Active',
    procureOnDemand: true,
    procurementMethod: 'Purchase',
    preferredVendor: 'Furniture Suppliers Inc',
    bomId: null
  },
  {
    id: 2,
    name: 'Conference Table',
    sku: 'FUR-002',
    salesPrice: 45000,
    costPrice: 32000,
    onHandQty: 15,
    reservedQty: 5,
    status: 'Active',
    procureOnDemand: true,
    procurementMethod: 'Manufacturing',
    preferredVendor: null,
    bomId: 1
  },
  {
    id: 3,
    name: 'Standing Desk',
    sku: 'FUR-003',
    salesPrice: 28000,
    costPrice: 19500,
    onHandQty: 8,
    reservedQty: 3,
    status: 'Active',
    procureOnDemand: false,
    procurementMethod: 'Purchase',
    preferredVendor: 'Modern Office Furniture',
    bomId: null
  },
  {
    id: 4,
    name: 'Bookshelf',
    sku: 'FUR-004',
    salesPrice: 8500,
    costPrice: 5800,
    onHandQty: 25,
    reservedQty: 0,
    status: 'Active',
    procureOnDemand: true,
    procurementMethod: 'Manufacturing',
    preferredVendor: null,
    bomId: 2
  },
  {
    id: 5,
    name: 'Filing Cabinet',
    sku: 'FUR-005',
    salesPrice: 6500,
    costPrice: 4200,
    onHandQty: 3,
    reservedQty: 2,
    status: 'Active',
    procureOnDemand: true,
    procurementMethod: 'Purchase',
    preferredVendor: 'Storage Solutions Ltd',
    bomId: null
  }
]

const initialBOMs = [
  {
    id: 1,
    bomNumber: 'BOM-001',
    product: 'Conference Table',
    productId: 2,
    reference: 'Standard Conference Table',
    status: 'Active',
    components: [
      { id: 1, productName: 'Wooden Top', quantity: 1, unit: 'pcs' },
      { id: 2, productName: 'Metal Legs', quantity: 4, unit: 'pcs' },
      { id: 3, productName: 'Screws', quantity: 16, unit: 'pcs' }
    ],
    operations: [
      { id: 1, name: 'Cutting', workCenter: 'Workshop A', duration: 2, sequence: 1 },
      { id: 2, name: 'Assembly', workCenter: 'Workshop B', duration: 3, sequence: 2 },
      { id: 3, name: 'Finishing', workCenter: 'Workshop C', duration: 1, sequence: 3 }
    ]
  },
  {
    id: 2,
    bomNumber: 'BOM-002',
    product: 'Bookshelf',
    productId: 4,
    reference: 'Standard Bookshelf',
    status: 'Active',
    components: [
      { id: 1, productName: 'Wooden Shelves', quantity: 5, unit: 'pcs' },
      { id: 2, productName: 'Side Panels', quantity: 2, unit: 'pcs' },
      { id: 3, productName: 'Back Panel', quantity: 1, unit: 'pcs' }
    ],
    operations: [
      { id: 1, name: 'Cutting', workCenter: 'Workshop A', duration: 1.5, sequence: 1 },
      { id: 2, name: 'Assembly', workCenter: 'Workshop B', duration: 2, sequence: 2 }
    ]
  }
]

const initialSalesOrders = [
  {
    id: 1,
    soNumber: 'SO-2026-0001',
    customer: 'Acme Corporation',
    customerAddress: '123 Business Park, Mumbai',
    salesPerson: 'Raj Kumar',
    status: 'Confirmed',
    orderLines: [
      { productId: 1, productName: 'Office Chair', orderedQty: 10, deliveredQty: 5, unitPrice: 12500, subtotal: 125000 }
    ],
    untaxedAmount: 125000,
    tax: 22500,
    total: 147500,
    createdAt: '2026-01-15T10:30:00'
  },
  {
    id: 2,
    soNumber: 'SO-2026-0002',
    customer: 'Tech Solutions Ltd',
    customerAddress: '456 Tech Hub, Bangalore',
    salesPerson: 'Priya Sharma',
    status: 'Draft',
    orderLines: [
      { productId: 2, productName: 'Conference Table', orderedQty: 2, deliveredQty: 0, unitPrice: 45000, subtotal: 90000 }
    ],
    untaxedAmount: 90000,
    tax: 16200,
    total: 106200,
    createdAt: '2026-01-16T14:20:00'
  }
]

const initialPurchaseOrders = [
  {
    id: 1,
    poNumber: 'PO-2026-0001',
    vendor: 'Furniture Suppliers Inc',
    responsiblePerson: 'Amit Patel',
    status: 'Confirmed',
    orderLines: [
      { productId: 1, productName: 'Office Chair', orderedQty: 20, receivedQty: 15, costPrice: 8500, total: 170000 }
    ],
    total: 170000,
    createdAt: '2026-01-14T09:00:00'
  }
]

const initialManufacturingOrders = [
  {
    id: 1,
    moNumber: 'MO-2026-0001',
    product: 'Conference Table',
    productId: 2,
    quantity: 5,
    finishedQty: 3,
    bomId: 1,
    responsiblePerson: 'Suresh Reddy',
    status: 'In Progress',
    components: [
      { productName: 'Wooden Top', requiredQty: 5, availableQty: 10, reservedQty: 5, consumedQty: 3 },
      { productName: 'Metal Legs', requiredQty: 20, availableQty: 30, reservedQty: 20, consumedQty: 12 },
      { productName: 'Screws', requiredQty: 80, availableQty: 200, reservedQty: 80, consumedQty: 48 }
    ],
    operations: [
      { name: 'Cutting', duration: 2, workCenter: 'Workshop A', status: 'Completed' },
      { name: 'Assembly', duration: 3, workCenter: 'Workshop B', status: 'In Progress' },
      { name: 'Finishing', duration: 1, workCenter: 'Workshop C', status: 'Pending' }
    ],
    createdAt: '2026-01-13T11:00:00'
  }
]

const initialUsers = [
  {
    id: 1,
    name: 'Admin User',
    email: 'admin@furnicore.com',
    mobile: '+91 98765 43210',
    position: 'Superuser',
    role: 'ADMIN',
    status: 'Active',
    permissions: {
      '*': true
    },
    initials: 'AU'
  },
  {
    id: 2,
    name: 'Sales User',
    email: 'sales@furnicore.com',
    mobile: '+91 98765 43211',
    position: 'Sales Executive',
    role: 'USER',
    status: 'Active',
    permissions: {
      sales: { create: true, view: true, edit: true, delete: false, approve: false },
      products: { create: false, view: true, edit: false, delete: false, approve: false }
    },
    initials: 'SU'
  },
  {
    id: 3,
    name: 'Purchase User',
    email: 'purchase@furnicore.com',
    mobile: '+91 98765 43212',
    position: 'Purchase Manager',
    role: 'USER',
    status: 'Active',
    permissions: {
      purchase: { create: true, view: true, edit: true, delete: false, approve: true },
      products: { create: false, view: true, edit: false, delete: false, approve: false }
    },
    initials: 'PU'
  }
]

const initialAuditLogs = [
  {
    id: 1,
    timestamp: '2026-01-16T14:25:00',
    user: 'Admin User',
    module: 'Sales',
    action: 'Created',
    details: 'Sales Order SO-2026-0002 created for Tech Solutions Ltd'
  },
  {
    id: 2,
    timestamp: '2026-01-15T10:35:00',
    user: 'Admin User',
    module: 'Sales',
    action: 'Confirmed',
    details: 'Sales Order SO-2026-0001 confirmed - Stock reserved for 10 Office Chair'
  },
  {
    id: 3,
    timestamp: '2026-01-14T09:05:00',
    user: 'Admin User',
    module: 'Purchase',
    action: 'Confirmed',
    details: 'Purchase Order PO-2026-0001 confirmed with Furniture Suppliers Inc'
  }
]

const initialNotifications = [
  {
    id: 1,
    type: 'low_stock',
    message: 'Filing Cabinet (FUR-005) is running low on stock',
    timestamp: '2026-01-16T08:00:00',
    read: false
  },
  {
    id: 2,
    type: 'sales_confirmed',
    message: 'Sales Order SO-2026-0001 has been confirmed',
    timestamp: '2026-01-15T10:35:00',
    read: true
  },
  {
    id: 3,
    type: 'manufacturing_progress',
    message: 'Manufacturing Order MO-2026-0001 is in progress',
    timestamp: '2026-01-13T11:30:00',
    read: true
  }
]

const ERPContext = createContext(null)

export function ERPProvider({ children }) {
  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem('erp_products')
    return saved ? JSON.parse(saved) : initialProducts
  })
  const [boms, setBOMs] = useState(() => {
    const saved = localStorage.getItem('erp_boms')
    return saved ? JSON.parse(saved) : initialBOMs
  })
  const [salesOrders, setSalesOrders] = useState(() => {
    const saved = localStorage.getItem('erp_salesOrders')
    return saved ? JSON.parse(saved) : initialSalesOrders
  })
  const [purchaseOrders, setPurchaseOrders] = useState(() => {
    const saved = localStorage.getItem('erp_purchaseOrders')
    return saved ? JSON.parse(saved) : initialPurchaseOrders
  })
  const [manufacturingOrders, setManufacturingOrders] = useState(() => {
    const saved = localStorage.getItem('erp_manufacturingOrders')
    return saved ? JSON.parse(saved) : initialManufacturingOrders
  })
  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem('erp_users')
    return saved ? JSON.parse(saved) : initialUsers
  })
  const [auditLogs, setAuditLogs] = useState(() => {
    const saved = localStorage.getItem('erp_auditLogs')
    return saved ? JSON.parse(saved) : initialAuditLogs
  })
  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem('erp_notifications')
    return saved ? JSON.parse(saved) : initialNotifications
  })

  // Persist data to localStorage
  useEffect(() => {
    localStorage.setItem('erp_products', JSON.stringify(products))
  }, [products])

  useEffect(() => {
    localStorage.setItem('erp_boms', JSON.stringify(boms))
  }, [boms])

  useEffect(() => {
    localStorage.setItem('erp_salesOrders', JSON.stringify(salesOrders))
  }, [salesOrders])

  useEffect(() => {
    localStorage.setItem('erp_purchaseOrders', JSON.stringify(purchaseOrders))
  }, [purchaseOrders])

  useEffect(() => {
    localStorage.setItem('erp_manufacturingOrders', JSON.stringify(manufacturingOrders))
  }, [manufacturingOrders])

  useEffect(() => {
    localStorage.setItem('erp_users', JSON.stringify(users))
  }, [users])

  useEffect(() => {
    localStorage.setItem('erp_auditLogs', JSON.stringify(auditLogs))
  }, [auditLogs])

  useEffect(() => {
    localStorage.setItem('erp_notifications', JSON.stringify(notifications))
  }, [notifications])

  // Helper function to add audit log
  const addAuditLog = useCallback((module, action, details, userName = 'System') => {
    const newLog = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      user: userName,
      module,
      action,
      details
    }
    setAuditLogs(prev => [newLog, ...prev])
  }, [])

  // Helper function to add notification
  const addNotification = useCallback((type, message) => {
    const newNotification = {
      id: Date.now(),
      type,
      message,
      timestamp: new Date().toISOString(),
      read: false
    }
    setNotifications(prev => [newNotification, ...prev])
  }, [])

  // Products CRUD
  const addProduct = useCallback((product) => {
    const newProduct = {
      ...product,
      id: Date.now(),
      freeToUseQty: product.onHandQty - product.reservedQty
    }
    setProducts(prev => [...prev, newProduct])
    addAuditLog('Products', 'Created', `Product ${product.name} (${product.sku}) created`)
    return newProduct
  }, [addAuditLog])

  const updateProduct = useCallback((id, updates) => {
    setProducts(prev => prev.map(p => 
      p.id === id 
        ? { 
            ...p, 
            ...updates, 
            freeToUseQty: (updates.onHandQty ?? p.onHandQty) - (updates.reservedQty ?? p.reservedQty) 
          } 
        : p
    ))
    addAuditLog('Products', 'Updated', `Product ID ${id} updated`)
  }, [addAuditLog])

  const deleteProduct = useCallback((id) => {
    setProducts(prev => prev.filter(p => p.id !== id))
    addAuditLog('Products', 'Deleted', `Product ID ${id} deleted`)
  }, [addAuditLog])

  // Sales Orders CRUD
  const addSalesOrder = useCallback((order) => {
    const newOrder = {
      ...order,
      id: Date.now(),
      soNumber: `SO-2026-${String(salesOrders.length + 1).padStart(4, '0')}`,
      status: 'Draft',
      createdAt: new Date().toISOString()
    }
    setSalesOrders(prev => [...prev, newOrder])
    addAuditLog('Sales', 'Created', `Sales Order ${newOrder.soNumber} created for ${order.customer}`)
    return newOrder
  }, [salesOrders.length, addAuditLog])

  const updateSalesOrder = useCallback((id, updates) => {
    setSalesOrders(prev => prev.map(so => so.id === id ? { ...so, ...updates } : so))
    addAuditLog('Sales', 'Updated', `Sales Order ID ${id} updated`)
  }, [addAuditLog])

  const confirmSalesOrder = useCallback((id, userName) => {
    setSalesOrders(prev => prev.map(so => {
      if (so.id !== id) return so
      
      // Check stock availability
      const stockIssues = []
      so.orderLines.forEach(line => {
        const product = products.find(p => p.id === line.productId)
        if (product) {
          const available = product.onHandQty - product.reservedQty
          if (available < line.orderedQty) {
            stockIssues.push({
              product: product.name,
              ordered: line.orderedQty,
              available,
              shortage: line.orderedQty - available,
              procurementMethod: product.procurementMethod,
              procureOnDemand: product.procureOnDemand
            })
          }
        }
      })

      if (stockIssues.length > 0) {
        // Handle stock shortage - could auto-create PO/MO if procureOnDemand is enabled
        addNotification('stock_shortage', `Stock shortage detected for Sales Order ${so.soNumber}`)
        return { ...so, status: 'Draft', stockIssues }
      }

      // Reserve stock
      so.orderLines.forEach(line => {
        const product = products.find(p => p.id === line.productId)
        if (product) {
          updateProduct(product.id, { reservedQty: product.reservedQty + line.orderedQty })
        }
      })

      addNotification('sales_confirmed', `Sales Order ${so.soNumber} has been confirmed`)
      addAuditLog('Sales', 'Confirmed', `Sales Order ${so.soNumber} confirmed - Stock reserved`, userName)
      return { ...so, status: 'Confirmed' }
    }))
  }, [products, updateProduct, addAuditLog, addNotification])

  const deliverSalesOrder = useCallback((id, deliveryData, userName) => {
    setSalesOrders(prev => prev.map(so => {
      if (so.id !== id) return so
      
      const updatedLines = so.orderLines.map(line => {
        const deliveredQty = deliveryData[line.productId] || 0
        return {
          ...line,
          deliveredQty: line.deliveredQty + deliveredQty
        }
      })

      // Update product stock
      updatedLines.forEach(line => {
        const product = products.find(p => p.id === line.productId)
        if (product) {
          const newlyDelivered = deliveryData[line.productId] || 0
          updateProduct(product.id, {
            onHandQty: product.onHandQty - newlyDelivered,
            reservedQty: product.reservedQty - newlyDelivered
          })
        }
      })

      const allDelivered = updatedLines.every(line => line.deliveredQty >= line.orderedQty)
      const status = allDelivered ? 'Delivered' : 'Partially Delivered'

      addNotification('sales_delivered', `Sales Order ${so.soNumber} - ${status}`)
      addAuditLog('Sales', 'Delivered', `Sales Order ${so.soNumber} - ${status}`, userName)
      
      return { 
        ...so, 
        orderLines: updatedLines, 
        status 
      }
    }))
  }, [products, updateProduct, addAuditLog, addNotification])

  const cancelSalesOrder = useCallback((id, userName) => {
    setSalesOrders(prev => prev.map(so => {
      if (so.id !== id) return so
      
      // Release reserved stock
      so.orderLines.forEach(line => {
        const product = products.find(p => p.id === line.productId)
        if (product) {
          updateProduct(product.id, { reservedQty: Math.max(0, product.reservedQty - line.orderedQty) })
        }
      })

      addAuditLog('Sales', 'Cancelled', `Sales Order ${so.soNumber} cancelled - Stock released`, userName)
      return { ...so, status: 'Cancelled' }
    }))
  }, [products, updateProduct, addAuditLog])

  // Purchase Orders CRUD
  const addPurchaseOrder = useCallback((order) => {
    const newOrder = {
      ...order,
      id: Date.now(),
      poNumber: `PO-2026-${String(purchaseOrders.length + 1).padStart(4, '0')}`,
      status: 'Draft',
      createdAt: new Date().toISOString()
    }
    setPurchaseOrders(prev => [...prev, newOrder])
    addAuditLog('Purchase', 'Created', `Purchase Order ${newOrder.poNumber} created for ${order.vendor}`)
    return newOrder
  }, [purchaseOrders.length, addAuditLog])

  const confirmPurchaseOrder = useCallback((id, userName) => {
    setPurchaseOrders(prev => prev.map(po => {
      if (po.id !== id) return po
      addNotification('purchase_confirmed', `Purchase Order ${po.poNumber} has been confirmed`)
      addAuditLog('Purchase', 'Confirmed', `Purchase Order ${po.poNumber} confirmed`, userName)
      return { ...po, status: 'Confirmed' }
    }))
  }, [addAuditLog, addNotification])

  const receivePurchaseOrder = useCallback((id, receiveData, userName) => {
    setPurchaseOrders(prev => prev.map(po => {
      if (po.id !== id) return po
      
      const updatedLines = po.orderLines.map(line => {
        const receivedQty = receiveData[line.productId] || 0
        return {
          ...line,
          receivedQty: line.receivedQty + receivedQty
        }
      })

      // Update product stock
      updatedLines.forEach(line => {
        const product = products.find(p => p.id === line.productId)
        if (product) {
          const newlyReceived = receiveData[line.productId] || 0
          updateProduct(product.id, { onHandQty: product.onHandQty + newlyReceived })
        }
      })

      const allReceived = updatedLines.every(line => line.receivedQty >= line.orderedQty)
      const status = allReceived ? 'Received' : 'Partially Received'

      addNotification('purchase_received', `Purchase Order ${po.poNumber} - ${status}`)
      addAuditLog('Purchase', 'Received', `Purchase Order ${po.poNumber} - ${status}`, userName)
      
      return { 
        ...po, 
        orderLines: updatedLines, 
        status 
      }
    }))
  }, [products, updateProduct, addAuditLog, addNotification])

  // Manufacturing Orders CRUD
  const addManufacturingOrder = useCallback((order) => {
    const newOrder = {
      ...order,
      id: Date.now(),
      moNumber: `MO-2026-${String(manufacturingOrders.length + 1).padStart(4, '0')}`,
      status: 'Draft',
      createdAt: new Date().toISOString()
    }
    setManufacturingOrders(prev => [...prev, newOrder])
    addAuditLog('Manufacturing', 'Created', `Manufacturing Order ${newOrder.moNumber} created for ${order.product}`)
    return newOrder
  }, [manufacturingOrders.length, addAuditLog])

  const confirmManufacturingOrder = useCallback((id, userName) => {
    setManufacturingOrders(prev => prev.map(mo => {
      if (mo.id !== id) return mo
      
      // Fetch BoM components and operations
      const bom = boms.find(b => b.id === mo.bomId)
      const components = bom ? bom.components.map(c => ({
        productName: c.productName,
        requiredQty: c.quantity * mo.quantity,
        availableQty: 50, // Simplified - would check actual stock
        reservedQty: c.quantity * mo.quantity,
        consumedQty: 0
      })) : []
      
      const operations = bom ? bom.operations.map(op => ({
        ...op,
        status: 'Pending'
      })) : []

      addAuditLog('Manufacturing', 'Confirmed', `Manufacturing Order ${mo.moNumber} confirmed`, userName)
      return { ...mo, status: 'Confirmed', components, operations }
    }))
  }, [boms, addAuditLog])

  const startManufacturingOrder = useCallback((id, userName) => {
    setManufacturingOrders(prev => prev.map(mo => {
      if (mo.id !== id) return mo
      
      // Reserve components
      mo.components.forEach(comp => {
        // Simplified - would actually reserve from component stock
      })

      // Update first operation to In Progress
      const updatedOperations = mo.operations.map((op, idx) => 
        idx === 0 ? { ...op, status: 'In Progress' } : op
      )

      addNotification('manufacturing_started', `Manufacturing Order ${mo.moNumber} started`)
      addAuditLog('Manufacturing', 'Started', `Manufacturing Order ${mo.moNumber} started`, userName)
      return { ...mo, status: 'In Progress', operations: updatedOperations }
    }))
  }, [addAuditLog, addNotification])

  const produceManufacturingOrder = useCallback((id, produceData, userName) => {
    setManufacturingOrders(prev => prev.map(mo => {
      if (mo.id !== id) return mo
      
      const finishedQty = produceData.finishedQty || 0
      
      // Consume components
      const updatedComponents = mo.components.map(comp => ({
        ...comp,
        consumedQty: comp.consumedQty + (comp.requiredQty * (finishedQty / mo.quantity))
      }))

      // Update finished product stock
      const product = products.find(p => p.id === mo.productId)
      if (product) {
        updateProduct(product.id, { onHandQty: product.onHandQty + finishedQty })
      }

      const newFinishedQty = mo.finishedQty + finishedQty
      const status = newFinishedQty >= mo.quantity ? 'Completed' : 'In Progress'

      addNotification('manufacturing_completed', status === 'Completed' ? `Manufacturing Order ${mo.moNumber} completed` : `Manufacturing Order ${mo.moNumber} production updated`)
      addAuditLog('Manufacturing', 'Produced', `Manufacturing Order ${mo.moNumber} - Produced ${finishedQty} units`, userName)
      
      return { 
        ...mo, 
        finishedQty: newFinishedQty,
        components: updatedComponents,
        status 
      }
    }))
  }, [products, updateProduct, addAuditLog, addNotification])

  // BOM CRUD
  const addBOM = useCallback((bom) => {
    const newBOM = {
      ...bom,
      id: Date.now(),
      bomNumber: `BOM-${String(boms.length + 1).padStart(3, '0')}`,
      status: 'Active'
    }
    setBOMs(prev => [...prev, newBOM])
    addAuditLog('BoM', 'Created', `Bill of Materials ${newBOM.bomNumber} created for ${bom.product}`)
    return newBOM
  }, [boms.length, addAuditLog])

  const updateBOM = useCallback((id, updates) => {
    setBOMs(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b))
    addAuditLog('BoM', 'Updated', `BoM ID ${id} updated`)
  }, [addAuditLog])

  const deleteBOM = useCallback((id) => {
    setBOMs(prev => prev.filter(b => b.id !== id))
    addAuditLog('BoM', 'Deleted', `BoM ID ${id} deleted`)
  }, [addAuditLog])

  // Users CRUD
  const addUser = useCallback((user) => {
    const newUser = {
      ...user,
      id: Date.now(),
      initials: user.name.split(' ').map(n => n[0]).join('').toUpperCase(),
      status: 'Active'
    }
    setUsers(prev => [...prev, newUser])
    addAuditLog('Users', 'Created', `User ${user.name} created with role ${user.role}`)
    return newUser
  }, [addAuditLog])

  const updateUser = useCallback((id, updates) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, ...updates } : u))
    addAuditLog('Users', 'Updated', `User ID ${id} updated`)
  }, [addAuditLog])

  const deleteUser = useCallback((id) => {
    setUsers(prev => prev.filter(u => u.id !== id))
    addAuditLog('Users', 'Deleted', `User ID ${id} deleted`)
  }, [addAuditLog])

  // Mark notification as read
  const markNotificationRead = useCallback((id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
  }, [])

  // Get dashboard stats
  const getDashboardStats = useCallback(() => {
    return {
      salesOrders: {
        total: salesOrders.length,
        draft: salesOrders.filter(so => so.status === 'Draft').length,
        confirmed: salesOrders.filter(so => so.status === 'Confirmed').length,
        delivered: salesOrders.filter(so => so.status === 'Delivered').length
      },
      purchaseOrders: {
        total: purchaseOrders.length,
        draft: purchaseOrders.filter(po => po.status === 'Draft').length,
        confirmed: purchaseOrders.filter(po => po.status === 'Confirmed').length,
        received: purchaseOrders.filter(po => po.status === 'Received').length
      },
      manufacturingOrders: {
        total: manufacturingOrders.length,
        draft: manufacturingOrders.filter(mo => mo.status === 'Draft').length,
        inProgress: manufacturingOrders.filter(mo => mo.status === 'In Progress').length,
        completed: manufacturingOrders.filter(mo => mo.status === 'Completed').length
      },
      products: {
        total: products.length,
        lowStock: products.filter(p => p.onHandQty - p.reservedQty < 5).length
      },
      pendingDeliveries: salesOrders.filter(so => so.status === 'Confirmed').length,
      unreadNotifications: notifications.filter(n => !n.read).length
    }
  }, [salesOrders, purchaseOrders, manufacturingOrders, products, notifications])

  const value = {
    products,
    boms,
    salesOrders,
    purchaseOrders,
    manufacturingOrders,
    users,
    auditLogs,
    notifications,
    addProduct,
    updateProduct,
    deleteProduct,
    addSalesOrder,
    updateSalesOrder,
    confirmSalesOrder,
    deliverSalesOrder,
    cancelSalesOrder,
    addPurchaseOrder,
    confirmPurchaseOrder,
    receivePurchaseOrder,
    addManufacturingOrder,
    confirmManufacturingOrder,
    startManufacturingOrder,
    produceManufacturingOrder,
    addBOM,
    updateBOM,
    deleteBOM,
    addUser,
    updateUser,
    deleteUser,
    markNotificationRead,
    getDashboardStats
  }

  return (
    <ERPContext.Provider value={value}>
      {children}
    </ERPContext.Provider>
  )
}

export function useERP() {
  const context = useContext(ERPContext)
  if (!context) {
    throw new Error('useERP must be used within an ERPProvider')
  }
  return context
}
