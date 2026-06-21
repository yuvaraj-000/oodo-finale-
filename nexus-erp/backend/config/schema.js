const db = require('./db');

async function initSchema() {
  // Run each statement individually to avoid issues with multipleStatements
  const tables = [
    `CREATE TABLE IF NOT EXISTS users (
      id          VARCHAR(36) PRIMARY KEY,
      name        VARCHAR(255) NOT NULL,
      email       VARCHAR(255) NOT NULL UNIQUE,
      password    VARCHAR(255) NOT NULL,
      role        ENUM('ADMIN','USER') NOT NULL DEFAULT 'USER',
      department  VARCHAR(255) DEFAULT '',
      position    VARCHAR(255) DEFAULT '',
      status      ENUM('ACTIVE','INACTIVE') NOT NULL DEFAULT 'ACTIVE',
      created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,

    `CREATE TABLE IF NOT EXISTS user_permissions (
      id          INT AUTO_INCREMENT PRIMARY KEY,
      user_id     VARCHAR(36) NOT NULL,
      module_name VARCHAR(100) NOT NULL,
      can_view    TINYINT(1) DEFAULT 0,
      can_create  TINYINT(1) DEFAULT 0,
      can_edit    TINYINT(1) DEFAULT 0,
      can_delete  TINYINT(1) DEFAULT 0,
      can_confirm TINYINT(1) DEFAULT 0,
      can_approve TINYINT(1) DEFAULT 0,
      can_receive TINYINT(1) DEFAULT 0,
      can_produce TINYINT(1) DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE KEY uq_user_module (user_id, module_name)
    )`,

    `CREATE TABLE IF NOT EXISTS products (
      id                   VARCHAR(36) PRIMARY KEY,
      sku                  VARCHAR(100) NOT NULL UNIQUE,
      product_name         VARCHAR(255) NOT NULL,
      category             VARCHAR(255) DEFAULT '',
      description          TEXT,
      cost_price           DECIMAL(12,2) NOT NULL DEFAULT 0,
      sales_price          DECIMAL(12,2) NOT NULL DEFAULT 0,
      on_hand_qty          INT NOT NULL DEFAULT 0,
      reserved_qty         INT NOT NULL DEFAULT 0,
      reorder_level        INT NOT NULL DEFAULT 10,
      procurement_method   ENUM('PURCHASE','MANUFACTURING') NOT NULL DEFAULT 'PURCHASE',
      procure_on_demand    TINYINT(1) NOT NULL DEFAULT 0,
      vendor               VARCHAR(255) DEFAULT '',
      bom_id               VARCHAR(36) DEFAULT NULL,
      status               ENUM('ACTIVE','LOW_STOCK','ARCHIVED') NOT NULL DEFAULT 'ACTIVE',
      image                VARCHAR(2000) DEFAULT '',
      brand                VARCHAR(255) DEFAULT '',
      warehouse            VARCHAR(255) DEFAULT '',
      created_at           TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at           TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,

    `CREATE TABLE IF NOT EXISTS boms (
      id                  VARCHAR(36) PRIMARY KEY,
      bom_number          VARCHAR(50) NOT NULL UNIQUE,
      finished_product_id VARCHAR(36) DEFAULT NULL,
      version             VARCHAR(20) DEFAULT 'v1.0',
      status              ENUM('DRAFT','ACTIVE','ARCHIVED') NOT NULL DEFAULT 'DRAFT',
      created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (finished_product_id) REFERENCES products(id) ON DELETE SET NULL
    )`,

    `CREATE TABLE IF NOT EXISTS bom_components (
      id                   INT AUTO_INCREMENT PRIMARY KEY,
      bom_id               VARCHAR(36) NOT NULL,
      component_product_id VARCHAR(36) DEFAULT NULL,
      component_name       VARCHAR(255) DEFAULT '',
      component_sku        VARCHAR(100) DEFAULT '',
      quantity             DECIMAL(10,4) NOT NULL DEFAULT 1,
      unit                 VARCHAR(20) DEFAULT 'pcs',
      FOREIGN KEY (bom_id) REFERENCES boms(id) ON DELETE CASCADE
    )`,

    `CREATE TABLE IF NOT EXISTS bom_operations (
      id          INT AUTO_INCREMENT PRIMARY KEY,
      bom_id      VARCHAR(36) NOT NULL,
      operation_name VARCHAR(255) NOT NULL,
      work_center  VARCHAR(255) DEFAULT '',
      duration     DECIMAL(10,2) DEFAULT 0,
      sequence_no  INT DEFAULT 1,
      FOREIGN KEY (bom_id) REFERENCES boms(id) ON DELETE CASCADE
    )`,

    `CREATE TABLE IF NOT EXISTS sales_orders (
      id                VARCHAR(36) PRIMARY KEY,
      so_number         VARCHAR(50) NOT NULL UNIQUE,
      customer_name     VARCHAR(255) NOT NULL,
      customer_address  TEXT,
      sales_person      VARCHAR(255) DEFAULT '',
      untaxed_amount    DECIMAL(12,2) NOT NULL DEFAULT 0,
      tax               DECIMAL(12,2) NOT NULL DEFAULT 0,
      total             DECIMAL(12,2) NOT NULL DEFAULT 0,
      status            ENUM('DRAFT','CONFIRMED','PARTIALLY_DELIVERED','DELIVERED','CANCELLED') NOT NULL DEFAULT 'DRAFT',
      created_by        VARCHAR(36) DEFAULT NULL,
      created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,

    `CREATE TABLE IF NOT EXISTS sales_order_items (
      id              INT AUTO_INCREMENT PRIMARY KEY,
      sales_order_id  VARCHAR(36) NOT NULL,
      product_id      VARCHAR(36) DEFAULT NULL,
      product_name    VARCHAR(255) DEFAULT '',
      ordered_qty     INT NOT NULL DEFAULT 0,
      delivered_qty   INT NOT NULL DEFAULT 0,
      unit_price      DECIMAL(12,2) NOT NULL DEFAULT 0,
      subtotal        DECIMAL(12,2) NOT NULL DEFAULT 0,
      FOREIGN KEY (sales_order_id) REFERENCES sales_orders(id) ON DELETE CASCADE
    )`,

    `CREATE TABLE IF NOT EXISTS purchase_orders (
      id                          VARCHAR(36) PRIMARY KEY,
      po_number                   VARCHAR(50) NOT NULL UNIQUE,
      vendor                      VARCHAR(255) NOT NULL,
      responsible_person          VARCHAR(255) DEFAULT '',
      total                       DECIMAL(12,2) NOT NULL DEFAULT 0,
      due_date                    DATE DEFAULT NULL,
      status                      ENUM('DRAFT','CONFIRMED','PARTIALLY_RECEIVED','RECEIVED','CANCELLED') NOT NULL DEFAULT 'DRAFT',
      auto_created_from_sales_order VARCHAR(36) DEFAULT NULL,
      created_by                  VARCHAR(36) DEFAULT NULL,
      created_at                  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at                  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,

    `CREATE TABLE IF NOT EXISTS purchase_order_items (
      id                  INT AUTO_INCREMENT PRIMARY KEY,
      purchase_order_id   VARCHAR(36) NOT NULL,
      product_id          VARCHAR(36) DEFAULT NULL,
      product_name        VARCHAR(255) DEFAULT '',
      ordered_qty         INT NOT NULL DEFAULT 0,
      received_qty        INT NOT NULL DEFAULT 0,
      cost_price          DECIMAL(12,2) NOT NULL DEFAULT 0,
      subtotal            DECIMAL(12,2) NOT NULL DEFAULT 0,
      FOREIGN KEY (purchase_order_id) REFERENCES purchase_orders(id) ON DELETE CASCADE
    )`,

    `CREATE TABLE IF NOT EXISTS manufacturing_orders (
      id                          VARCHAR(36) PRIMARY KEY,
      mo_number                   VARCHAR(50) NOT NULL UNIQUE,
      product_id                  VARCHAR(36) DEFAULT NULL,
      product_name                VARCHAR(255) DEFAULT '',
      quantity                    INT NOT NULL DEFAULT 0,
      finished_qty                INT NOT NULL DEFAULT 0,
      bom_id                      VARCHAR(36) DEFAULT NULL,
      responsible_person          VARCHAR(255) DEFAULT '',
      production_line             VARCHAR(255) DEFAULT '',
      due_date                    DATE DEFAULT NULL,
      status                      ENUM('DRAFT','CONFIRMED','IN_PROGRESS','COMPLETED','CANCELLED') NOT NULL DEFAULT 'DRAFT',
      auto_created_from_sales_order VARCHAR(36) DEFAULT NULL,
      created_by                  VARCHAR(36) DEFAULT NULL,
      created_at                  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at                  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
    )`,

    `CREATE TABLE IF NOT EXISTS manufacturing_components (
      id                      INT AUTO_INCREMENT PRIMARY KEY,
      manufacturing_order_id  VARCHAR(36) NOT NULL,
      component_product_id    VARCHAR(36) DEFAULT NULL,
      component_name          VARCHAR(255) DEFAULT '',
      required_qty            DECIMAL(10,4) NOT NULL DEFAULT 0,
      reserved_qty            DECIMAL(10,4) NOT NULL DEFAULT 0,
      consumed_qty            DECIMAL(10,4) NOT NULL DEFAULT 0,
      FOREIGN KEY (manufacturing_order_id) REFERENCES manufacturing_orders(id) ON DELETE CASCADE
    )`,

    `CREATE TABLE IF NOT EXISTS manufacturing_operations (
      id                      INT AUTO_INCREMENT PRIMARY KEY,
      manufacturing_order_id  VARCHAR(36) NOT NULL,
      operation_name          VARCHAR(255) NOT NULL,
      work_center             VARCHAR(255) DEFAULT '',
      duration                DECIMAL(10,2) DEFAULT 0,
      status                  ENUM('PENDING','IN_PROGRESS','DONE') DEFAULT 'PENDING',
      FOREIGN KEY (manufacturing_order_id) REFERENCES manufacturing_orders(id) ON DELETE CASCADE
    )`,

    `CREATE TABLE IF NOT EXISTS stock_movements (
      id              VARCHAR(36) PRIMARY KEY,
      product_id      VARCHAR(36) DEFAULT NULL,
      movement_type   ENUM('IN','OUT','RESERVED','RELEASED','CONSUMED','PRODUCED') NOT NULL,
      quantity        INT NOT NULL DEFAULT 0,
      reference_type  VARCHAR(50) DEFAULT '',
      reference_id    VARCHAR(36) DEFAULT '',
      before_qty      INT NOT NULL DEFAULT 0,
      after_qty       INT NOT NULL DEFAULT 0,
      created_by      VARCHAR(36) DEFAULT NULL,
      created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
    )`,

    `CREATE TABLE IF NOT EXISTS audit_logs (
      id           VARCHAR(36) PRIMARY KEY,
      user_id      VARCHAR(36) DEFAULT NULL,
      module_name  VARCHAR(100) NOT NULL,
      action       VARCHAR(100) NOT NULL,
      details      TEXT,
      old_value    TEXT,
      new_value    TEXT,
      reference_id VARCHAR(36) DEFAULT '',
      created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    )`,

    `CREATE TABLE IF NOT EXISTS notifications (
      id         VARCHAR(36) PRIMARY KEY,
      user_id    VARCHAR(36) DEFAULT NULL,
      title      VARCHAR(255) NOT NULL,
      message    TEXT NOT NULL,
      type       VARCHAR(50) DEFAULT 'info',
      is_read    TINYINT(1) NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    )`,
  ];

  for (const sql of tables) {
    await db.query(sql);
  }
  console.log('✅ Schema initialized');
}

module.exports = { initSchema };
