require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const { initSchema } = require('./config/schema');
const { seedDatabase } = require('./config/seed');
const { errorHandler, notFound } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const salesRoutes = require('./routes/salesRoutes');
const purchaseRoutes = require('./routes/purchaseRoutes');
const manufacturingRoutes = require('./routes/manufacturingRoutes');
const bomRoutes = require('./routes/bomRoutes');
const auditRoutes = require('./routes/auditRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const syncRoutes = require('./routes/syncRoutes');

const app = express();
const PORT = process.env.PORT || 5001;

app.use(helmet());
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/sales', salesRoutes);
app.use('/api/purchase', purchaseRoutes);
app.use('/api/manufacturing', manufacturingRoutes);
app.use('/api/boms', bomRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/sync', syncRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Nexus ERP API running with MySQL' });
});

app.get('/', (req, res) => {
  res.json({
    name: 'Nexus ERP API',
    status: 'ok',
    frontend: 'http://localhost:5173',
    health: '/api/health',
  });
});

app.use(notFound);
app.use(errorHandler);

const startServer = async () => {
  try {
    await initSchema();
    await seedDatabase();

    console.log('✅ MySQL database initialized and seeded');

    app.listen(PORT, () => {
      console.log(`🚀 Nexus ERP API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Database initialization failed:', err);
    process.exit(1);
  }
};

startServer();