import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// API Keys from environment variables
const PAGESPEED_API_KEY = process.env.PAGESPEED_API_KEY;
const CRUX_API_KEY = process.env.CRUX_API_KEY;

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Backend server is running' });
});

// PageSpeed Insights API endpoint
app.post('/api/pagespeed', async (req, res) => {
  try {
    const { url, strategy } = req.body;

    if (!url || !strategy) {
      return res.status(400).json({ error: 'Missing url or strategy parameter' });
    }

    if (!PAGESPEED_API_KEY) {
      return res.status(500).json({ error: 'API key not configured' });
    }

    const apiUrl = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(url)}&strategy=${strategy}&key=${PAGESPEED_API_KEY}`;

    const response = await fetch(apiUrl);
    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    res.json(data);
  } catch (error) {
    console.error('PageSpeed API error:', error);
    res.status(500).json({ error: error.message });
  }
});

// CrUX Report API endpoint
app.post('/api/crux', async (req, res) => {
  try {
    const { url, origin, formFactor, metrics } = req.body;

    if (!formFactor || (!url && !origin)) {
      return res.status(400).json({ error: 'Missing formFactor and (url or origin) parameters' });
    }

    if (!CRUX_API_KEY) {
      return res.status(500).json({ error: 'API key not configured' });
    }

    const requestBody = {
      formFactor,
      metrics: metrics || [
        'largest_contentful_paint',
        'cumulative_layout_shift',
        'interaction_to_next_paint'
      ]
    };

    // Add url or origin
    if (url) {
      requestBody.url = url;
    } else if (origin) {
      requestBody.origin = origin;
    }

    const response = await fetch('https://chromeuxreport.googleapis.com/v1/records:queryHistoryRecord?key=' + CRUX_API_KEY, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody)
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    res.json(data);
  } catch (error) {
    console.error('CrUX API error:', error);
    res.status(500).json({ error: error.message });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
  console.log(`PageSpeed API endpoint: POST http://localhost:${PORT}/api/pagespeed`);
  console.log(`CrUX API endpoint: POST http://localhost:${PORT}/api/crux`);
});
