// Copies only the web game files into www/ (the folder Capacitor packages). No build step needed.
const fs = require("fs"), path = require("path");
const items = ["index.html", "privacy.html", "sw.js", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png", "css", "js"];
fs.rmSync("www", { recursive: true, force: true }); fs.mkdirSync("www");
for (const i of items) fs.cpSync(i, path.join("www", i), { recursive: true });
console.log("copied to www/");
