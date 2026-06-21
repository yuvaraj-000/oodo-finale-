function rowToProduct(row) {
  if (!row) return null;
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    category: row.category,
    brand: row.brand || '',
    supplier: row.supplier || '',
    warehouse: row.warehouse || '',
    description: row.description || '',
    image: row.image || '',
    costPrice: row.cost_price,
    salePrice: row.sale_price,
    stock: row.stock,
    minStock: row.min_stock,
    status: row.status,
  };
}

function productToRow(data) {
  const stock = data.stock ?? 0;
  const minStock = data.minStock ?? 10;
  let status = data.status;
  if (!status || ['In Stock', 'Low Stock', 'Out of Stock'].includes(status) === false) {
    status = stock === 0 ? 'Out of Stock' : stock <= minStock ? 'Low Stock' : 'In Stock';
  }
  return {
    id: data.id,
    sku: data.sku,
    name: data.name,
    category: data.category || '',
    brand: data.brand || '',
    supplier: data.supplier || '',
    warehouse: data.warehouse || '',
    description: data.description || '',
    image: data.image || '',
    cost_price: data.costPrice ?? 0,
    sale_price: data.salePrice ?? 0,
    stock,
    min_stock: minStock,
    status,
  };
}

function rowToSalesOrder(row) {
  return {
    id: row.id,
    customer: row.customer,
    customerInitials: row.customer_initials,
    product: row.product,
    productId: row.product_id,
    orderedQty: row.ordered_qty,
    deliveredQty: row.delivered_qty,
    status: row.status,
    total: row.total,
  };
}

function rowToPurchaseOrder(row) {
  return {
    id: row.id,
    vendor: row.vendor,
    vendorInitials: row.vendor_initials,
    items: row.items,
    orderedQty: row.ordered_qty,
    receivedQty: row.received_qty,
    status: row.status,
    total: row.total,
    dueDate: row.due_date,
  };
}

function rowToManufacturingOrder(row) {
  return {
    id: row.id,
    product: row.product,
    productId: row.product_id,
    quantity: row.quantity,
    completed: row.completed,
    status: row.status,
    line: row.line,
    dueDate: row.due_date,
  };
}

function rowToBOM(row, components = []) {
  return {
    id: row.id,
    productId: row.product_id,
    productName: row.product_name,
    version: row.version,
    status: row.status,
    totalCost: row.total_cost,
    components: components.map((c) => ({
      id: c.id,
      name: c.name,
      sku: c.sku,
      qty: c.qty,
      unit: c.unit,
      cost: c.cost,
    })),
  };
}

function rowToUser(row) {
  if (!row) return null;
  const { password, permissions, ...rest } = row;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    department: row.department,
    position: row.position,
    status: row.status,
    permissions: typeof permissions === 'string' ? JSON.parse(permissions || '{}') : permissions,
  };
}

function rowToAuditLog(row) {
  return {
    id: row.id,
    timestamp: row.timestamp,
    user: row.user_name,
    action: row.action,
    module: row.module,
    details: row.details,
    severity: row.severity,
  };
}

function rowToNotification(row) {
  return {
    id: row.id,
    title: row.title,
    message: row.message,
    time: row.time,
    read: !!row.read,
  };
}

module.exports = {
  rowToProduct,
  productToRow,
  rowToSalesOrder,
  rowToPurchaseOrder,
  rowToManufacturingOrder,
  rowToBOM,
  rowToUser,
  rowToAuditLog,
  rowToNotification,
};
