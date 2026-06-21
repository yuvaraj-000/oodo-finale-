const { getFullData, saveFullData } = require('../db');

const getSync = async (req, res) => {
  try {
    res.json(await getFullData());
  } catch (err) {
    console.error('getSync error:', err);
    res.status(500).json({ message: 'Failed to sync data' });
  }
};

const postSync = async (req, res) => {
  try {
    const data = await saveFullData(req.body);
    res.json(data);
  } catch (err) {
    console.error('postSync error:', err);
    res.status(500).json({ message: 'Failed to save sync data' });
  }
};

module.exports = { getSync, postSync };
