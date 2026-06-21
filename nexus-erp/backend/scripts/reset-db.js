const db = require('../config/db');
const { initSchema } = require('../config/schema');
const { seedDatabase } = require('../config/seed');

async function resetDatabase() {
  try {
    console.log('Resetting MySQL database...');
    
    // Disable foreign key checks to make dropping tables simple and safe
    await db.query('SET FOREIGN_KEY_CHECKS = 0');
    
    const tables = [
      'bom_components',
      'bom_recipes',
      'manufacturing_orders',
      'sales_orders',
      'audit_logs',
      'purchase_orders',
      'notifications',
      'products',
      'users'
    ];
    
    for (const table of tables) {
      await db.query(`DROP TABLE IF EXISTS \`${table}\``);
    }
    
    // Re-enable foreign key checks
    await db.query('SET FOREIGN_KEY_CHECKS = 1');
    
    console.log('Tables dropped. Initializing schema...');
    await initSchema();
    
    console.log('Schema initialized. Seeding database...');
    await seedDatabase();
    
    console.log('✓ Database reset and re-seeded successfully');
    process.exit(0);
  } catch (err) {
    console.error('Database reset failed:', err);
    process.exit(1);
  }
}

resetDatabase();
