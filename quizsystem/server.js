const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

let leaderboard = [];

app.post("/submit", (req, res) => {
    const { name, score } = req.body;
    leaderboard.push({ name, score });
    leaderboard.sort((a, b) => b.score - a.score);
    res.json({ leaderboard: leaderboard.slice(0, 3) });
});

app.get("/leaderboard", (req, res) => {
    res.json({ leaderboard });
});

app.listen(3000, "0.0.0.0", () => console.log("HTTP Server running on port 3000"));


const WebSocket = require('ws');
const { SerialPort } = require('serialport');

const COM_PORT = 'COM5';  
const BAUD_RATE = 9600;   


const wss = new WebSocket.Server({ port: 8080 }, () => {
    console.log('WebSocket server running on ws://localhost:8080');
});


const port = new SerialPort({
    path: COM_PORT,
    baudRate: BAUD_RATE
});

port.on('open', () => {
    console.log(`Serial Port ${COM_PORT} opened at ${BAUD_RATE} baud`);
});

port.on('data', (data) => {
    const message = data.toString().trim();
    console.log('Received from Arduino:', message);

   
    wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(message);
        }
    });
});

port.on('error', (err) => {
    console.error('Serial Port Error:', err.message);
});
