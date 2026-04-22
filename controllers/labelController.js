const Label = require('../models/Label');

module.exports = {
  // GET /labels (API)
  index: async (req, res) => {
    try {
      const labels = await Label.findAllByUser(req.session.userId);
      res.json({ success: true, labels });
    } catch (err) {
      console.error('Labels error:', err);
      res.status(500).json({ success: false });
    }
  },

  // POST /labels
  create: async (req, res) => {
    try {
      const { name } = req.body;
      if (!name || !name.trim()) {
        return res.status(400).json({ success: false, error: 'Label name is required' });
      }

      const label = await Label.create(req.session.userId, name);
      if (!label) {
        return res.status(400).json({ success: false, error: 'Label already exists' });
      }

      res.json({ success: true, label });
    } catch (err) {
      console.error('Create label error:', err);
      res.status(500).json({ success: false });
    }
  },

  // PUT /labels/:id
  update: async (req, res) => {
    try {
      const { name } = req.body;
      if (!name || !name.trim()) {
        return res.status(400).json({ success: false, error: 'Label name is required' });
      }

      const success = await Label.update(req.params.id, req.session.userId, name);
      if (!success) {
        return res.status(400).json({ success: false, error: 'Label name already exists or label not found' });
      }

      res.json({ success: true });
    } catch (err) {
      console.error('Update label error:', err);
      res.status(500).json({ success: false });
    }
  },

  // DELETE /labels/:id
  delete: async (req, res) => {
    try {
      const success = await Label.delete(req.params.id, req.session.userId);
      res.json({ success });
    } catch (err) {
      console.error('Delete label error:', err);
      res.status(500).json({ success: false });
    }
  }
};
