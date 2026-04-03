import { getAll, deleteById } from '../utils/historyStore.js';

export const getHistory = (req, res) => {
  try {
    const history = getAll();
    res.json({ history });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch history' });
  }
};

export const deleteHistory = (req, res) => {
  try {
    const { id } = req.params;
    const deleted = deleteById(id);
    if (!deleted) return res.status(404).json({ error: 'Entry not found' });
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete entry' });
  }
};
