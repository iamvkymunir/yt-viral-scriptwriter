// server.js - Simple backend server for YouTube Script Writer
const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static('.'));

// Proxy endpoint for OpenRouter API
app.post('/api/openrouter', async (req, res) => {
    try {
        const { apiKey, model, prompt, maxTokens } = req.body;
        
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${apiKey}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: model || "openai/gpt-4o-mini:free",
                messages: [{ role: "user", content: prompt }],
                max_tokens: maxTokens || 6000,
                temperature: 0.7
            })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            return res.status(response.status).json({ 
                error: data.error?.message || data.message || 'OpenRouter API error' 
            });
        }
        
        res.json(data);
    } catch (error) {
        console.error('OpenRouter proxy error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Proxy endpoint for other APIs if needed
app.post('/api/proxy', async (req, res) => {
    try {
        const { url, headers, body } = req.body;
        
        const response = await fetch(url, {
            method: "POST",
            headers: headers,
            body: JSON.stringify(body)
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            return res.status(response.status).json(data);
        }
        
        res.json(data);
    } catch (error) {
        console.error('Proxy error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Serve the HTML file
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`
    ✅ Server is running!
    
    📌 Open your browser and go to:
    👉 http://localhost:${PORT}
    
    Press Ctrl+C to stop the server
    `);
});