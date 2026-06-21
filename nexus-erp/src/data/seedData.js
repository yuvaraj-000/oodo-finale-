export const defaultData = {
  products: [
    { id: 'PRD-001', sku: 'FC-DESK-402', name: 'Mid-Century Oak Desk', category: 'Desks', stock: 48, minStock: 20, costPrice: 1200, salePrice: 1800, status: 'In Stock', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCDa8wbuiRDLmGI-zS4hFgP4BYTVlpjqGuyebSngOJwRQbyOXHVhIcXrkQJze6bY2k-PtNc-Jmug98mplqbKch9CkymiZh3KuC5nNtxO4NFfkYPWjR1OwEqmDVt9i2L0WUHWVOrLT-5Hk7DPA60B7PrmBE8LFos8_80iGTzjumvgnfdoZUFXSooQB7uKgjmUzALC7dF97ATIgBolj-AQ812ln8M51WajlArPqqQoAcxwLuCNPFM24TdrJTe3byLMGza4BreYcQk788' },
    { id: 'PRD-002', sku: 'FC-CHAIR-105', name: 'Lounge Chair Pro', category: 'Chairs', stock: 12, minStock: 25, costPrice: 650, salePrice: 850, status: 'Low Stock', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBeKEtngPbElIQ2yVXoGMhqMwATtQZT5KyciVkoxCSxyjxo-q0LGCrw98TsH-KAYu1z6DH8sL8OGrd_Hdoxk4zxvhFfowPJzyeDBnJThzSwUNzJDc7iM9l08Ny8ihyOcDusa_IHm1VO5jOgXW9CujwWfz1ma9Ppfw-QdT-xR4gzykF-niSRgCpsRp12xvZIAIZUmM5WNrWmaAWU94yIcTtDdoJ2JB8Z4eQaZ0Y1wCv8wqQhqkeSg0tYud68jFkDUCBSwiyeVCeonSs' },
    { id: 'PRD-003', sku: 'FC-SHELF-220', name: 'Modular Shelf System', category: 'Storage', stock: 85, minStock: 15, costPrice: 950, salePrice: 1750, status: 'In Stock', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCEYDTnznmozeGI6mNrpqMdBkzNCPqZZaY1OQQ5w4pAiYIW5Oab3oapbByHY4H6dFmiCKIDbeeS04GM69Gwd_KHSjEwaGCZkKBxE3G2debmmHP_P_9ZVSzzMjxKZaFcrIymxdYQ1gsHzCoBv5WmNrpdmpRxGLticoYPk-KDnMc_y_g_WWLXiMcmDX2cbMtmNHWYY3eFnHQb4BtFdH6VnaOBTIac-L3RK36-XbIbXcefRGzNIyFSNiFQKXJwlgJNK9ulp1L-dutzuN0' },
    { id: 'PRD-004', sku: 'FC-SOFA-088', name: 'Velvet Sofa - Forest Green', category: 'Sofas', stock: 6, minStock: 10, costPrice: 1100, salePrice: 1600, status: 'Low Stock', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCQtzRrvIlotZOMMPCya35xkhhHwG8IZRspP06QIrNtUImF7kpiDxgEMV13iX0nlo1klQV0rIAHTc5UbqqN5U4ogkpFGuq3qZDCd_PCa9cgc9vI8zEtOy66tBa0gcBPzlcagNB6oklk_wQNTs8CEMCE2i-Vp6VOh-Y_osOc3L7HDXWA9ef0jigf508keNvFJ78fCmx6yGUikwiAyQxBdVVNMkTz7lhztemGu4YbB-YXw3C_sDkOcsAyl3kJPfXMsZtptsYgAxBTKJo' },
  ],
  salesOrders: [
    { id: 'SO-2023-001', customer: 'Artisan Loft Co.', customerInitials: 'AL', product: 'Mid-Century Oak Desk', productId: 'PRD-001', orderedQty: 12, deliveredQty: 0, status: 'Draft', total: 14400 },
    { id: 'SO-2023-002', customer: 'Nordic Hospitality', customerInitials: 'NH', product: 'Lounge Chair Pro', productId: 'PRD-002', orderedQty: 50, deliveredQty: 20, status: 'Partially Delivered', total: 42500 },
    { id: 'SO-2023-003', customer: 'Global Interiors', customerInitials: 'GI', product: 'Modular Shelf System', productId: 'PRD-003', orderedQty: 5, deliveredQty: 0, status: 'Confirmed', total: 8750 },
    { id: 'SO-2023-004', customer: 'Urban Mod', customerInitials: 'UM', product: 'Velvet Sofa - Forest Green', productId: 'PRD-004', orderedQty: 2, deliveredQty: 2, status: 'Delivered', total: 3200 },
  ],
  purchaseOrders: [
    { id: 'PO-2023-101', vendor: 'Oak Timber Supply Co.', vendorInitials: 'OT', items: 'Oak Lumber (500 units)', orderedQty: 500, receivedQty: 0, status: 'Draft', total: 12500, dueDate: '2024-03-15' },
    { id: 'PO-2023-102', vendor: 'Premium Fabrics Ltd.', vendorInitials: 'PF', items: 'Velvet Fabric Roll (x20)', orderedQty: 20, receivedQty: 10, status: 'Partially Received', total: 8400, dueDate: '2024-03-10' },
    { id: 'PO-2023-103', vendor: 'Steel Frame Industries', vendorInitials: 'SF', items: 'Metal Brackets (x200)', orderedQty: 200, receivedQty: 0, status: 'Confirmed', total: 6200, dueDate: '2024-03-20' },
    { id: 'PO-2023-104', vendor: 'Hardware Direct', vendorInitials: 'HD', items: 'Screws & Fasteners Kit', orderedQty: 50, receivedQty: 50, status: 'Received', total: 1850, dueDate: '2024-02-28' },
  ],
  manufacturingOrders: [
    { id: 'MO-2023-501', product: 'Mid-Century Oak Desk', productId: 'PRD-001', quantity: 12, completed: 0, status: 'Draft', line: 'Unit A-04', dueDate: '2024-03-25' },
    { id: 'MO-2023-502', product: 'Lounge Chair Pro', productId: 'PRD-002', quantity: 30, completed: 12, status: 'In Progress', line: 'Unit B-12', dueDate: '2024-03-18' },
    { id: 'MO-2023-503', product: 'Modular Shelf System', productId: 'PRD-003', quantity: 8, completed: 8, status: 'Completed', line: 'Unit C-01', dueDate: '2024-03-01' },
    { id: 'MO-2023-504', product: 'Velvet Sofa - Forest Green', productId: 'PRD-004', quantity: 5, completed: 0, status: 'Confirmed', line: 'Unit D-07', dueDate: '2024-03-22' },
  ],
  bomRecipes: [
    {
      id: 'BOM-001',
      productId: 'PRD-001',
      productName: 'Mid-Century Oak Desk',
      version: 'v2.1',
      status: 'Active',
      components: [
        { id: 'c1', name: 'Oak Lumber Panel', sku: 'RAW-OAK-01', qty: 4, unit: 'pcs', cost: 120 },
        { id: 'c2', name: 'Steel Leg Bracket', sku: 'RAW-STL-12', qty: 4, unit: 'pcs', cost: 35 },
        { id: 'c3', name: 'Wood Finish Varnish', sku: 'RAW-FIN-03', qty: 0.5, unit: 'L', cost: 45 },
        { id: 'c4', name: 'Drawer Slide Rail', sku: 'RAW-DRW-08', qty: 2, unit: 'pcs', cost: 28 },
      ],
      totalCost: 758,
    },
    {
      id: 'BOM-002',
      productId: 'PRD-002',
      productName: 'Lounge Chair Pro',
      version: 'v1.4',
      status: 'Active',
      components: [
        { id: 'c1', name: 'Foam Cushion Block', sku: 'RAW-FOAM-02', qty: 2, unit: 'pcs', cost: 85 },
        { id: 'c2', name: 'Birch Frame', sku: 'RAW-BIR-05', qty: 1, unit: 'set', cost: 210 },
        { id: 'c3', name: 'Fabric Upholstery', sku: 'RAW-FAB-11', qty: 3, unit: 'm', cost: 42 },
      ],
      totalCost: 463,
    },
  ],
  users: [
    { id: 'USR-001', name: 'Alex Rivera', email: 'alex.rivera@nexus.com', role: 'Plant Manager', status: 'Active', department: 'Operations', permissions: { dashboard: true, products: true, sales: true, purchase: true, manufacturing: true, users: false, audit: false } },
    { id: 'USR-002', name: 'Jordan Davis', email: 'jordan.davis@nexus.com', role: 'Procurement Lead', status: 'Active', department: 'Procurement', permissions: { dashboard: true, products: true, sales: false, purchase: true, manufacturing: false, users: false, audit: false } },
    { id: 'USR-003', name: 'Sam Chen', email: 'sam.chen@nexus.com', role: 'System Admin', status: 'Active', department: 'IT', permissions: { dashboard: true, products: true, sales: true, purchase: true, manufacturing: true, users: true, audit: true } },
    { id: 'USR-004', name: 'Morgan Lee', email: 'morgan.lee@nexus.com', role: 'Sales Rep', status: 'Inactive', department: 'Sales', permissions: { dashboard: true, products: true, sales: true, purchase: false, manufacturing: false, users: false, audit: false } },
  ],
  auditLogs: [
    { id: 'LOG-001', timestamp: '2024-03-08T09:15:00Z', user: 'Alex Rivera', action: 'Updated', module: 'Products', details: 'Changed stock level for Mid-Century Oak Desk', severity: 'info' },
    { id: 'LOG-002', timestamp: '2024-03-08T10:30:00Z', user: 'Jordan Davis', action: 'Created', module: 'Purchase Orders', details: 'Created PO-2023-101 for Oak Timber Supply Co.', severity: 'info' },
    { id: 'LOG-003', timestamp: '2024-03-08T11:45:00Z', user: 'Sam Chen', action: 'Deleted', module: 'Users', details: 'Deactivated user account for Morgan Lee', severity: 'warning' },
    { id: 'LOG-004', timestamp: '2024-03-08T14:20:00Z', user: 'Alex Rivera', action: 'Confirmed', module: 'Sales Orders', details: 'Confirmed SO-2023-003 for Global Interiors', severity: 'info' },
    { id: 'LOG-005', timestamp: '2024-03-08T16:00:00Z', user: 'System', action: 'Alert', module: 'Inventory', details: 'Low stock alert triggered for Lounge Chair Pro', severity: 'error' },
  ],
  notifications: [
    { id: 'n1', title: 'Low Stock Alert', message: 'Lounge Chair Pro is below minimum stock level', time: '2h ago', read: false },
    { id: 'n2', title: 'PO Awaiting Receipt', message: 'PO-2023-102 partially received - 10 of 20 units', time: '4h ago', read: false },
    { id: 'n3', title: 'Manufacturing Complete', message: 'MO-2023-503 completed on Unit C-01', time: '1d ago', read: true },
  ],
};
