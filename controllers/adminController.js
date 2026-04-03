import { getAll } from '../utils/historyStore.js';

export const getStats = (req, res) => {
  try {
    const history = getAll();
    const total = history.length;
    const today = new Date().toDateString();
    const todayCount = history.filter(
      (h) => new Date(h.timestamp).toDateString() === today
    ).length;

    const bodyShapes = {};
    history.forEach((h) => {
      const shape = h.result?.bodyShape;
      if (shape) bodyShapes[shape] = (bodyShapes[shape] || 0) + 1;
    });

    res.json({
      totalAnalyses: total,
      todayAnalyses: todayCount,
      bodyShapeDistribution: bodyShapes,
      recentActivity: history.slice(0, 5),
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
};
