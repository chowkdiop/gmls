const http = require("http");
const fs = require("fs");
const path = require("path");
const { execFile } = require("child_process");

const PORT = 3000;
const ROOT_DIR = __dirname;
const FRONTEND_DIR = path.join(ROOT_DIR, "frontend");
const DATA_PATH = path.join(ROOT_DIR, "data.json");
const RESULT_PATH = path.join(ROOT_DIR, "result.json");
const BACKEND_DIR = path.join(ROOT_DIR, "backend");

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

function sendFile(res, filePath, contentType) {
  fs.readFile(filePath, (err, fileData) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("File not found");
      return;
    }
    res.writeHead(200, { "Content-Type": contentType });
    res.end(fileData);
  });
}

function parseBody(req, callback) {
  let body = "";
  req.on("data", (chunk) => {
    body += chunk;
  });
  req.on("end", () => {
    try {
      const parsed = JSON.parse(body || "{}");
      callback(null, parsed);
    } catch (error) {
      callback(error);
    }
  });
}

function readJson(filePath, callback) {
  fs.readFile(filePath, "utf-8", (err, content) => {
    if (err) {
      callback(err);
      return;
    }
    try {
      callback(null, JSON.parse(content));
    } catch (parseErr) {
      callback(parseErr);
    }
  });
}

function writeJson(filePath, data, callback) {
  fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8", callback);
}

function runBackend(startId, endId, callback) {
  const navAppExe = path.join(BACKEND_DIR, "nav_app.exe");
  const navApp = path.join(BACKEND_DIR, "nav_app");
  const binaryPath = fs.existsSync(navAppExe) ? navAppExe : navApp;

  execFile(binaryPath, [String(startId), String(endId)], { cwd: ROOT_DIR }, (error, stdout, stderr) => {
    if (error) {
      callback(new Error(stderr || error.message));
      return;
    }

    readJson(RESULT_PATH, (readErr, resultData) => {
      if (readErr) {
        callback(readErr);
        return;
      }
      callback(null, { stdout, result: resultData });
    });
  });
}

const server = http.createServer((req, res) => {
  const url = req.url || "/";

  if (req.method === "GET" && (url === "/" || url === "/index.html")) {
    sendFile(res, path.join(FRONTEND_DIR, "index.html"), "text/html");
    return;
  }

  if (req.method === "GET" && url === "/style.css") {
    sendFile(res, path.join(FRONTEND_DIR, "style.css"), "text/css");
    return;
  }

  if (req.method === "GET" && url === "/script.js") {
    sendFile(res, path.join(FRONTEND_DIR, "script.js"), "application/javascript");
    return;
  }

  if (req.method === "GET" && url === "/api/data") {
    readJson(DATA_PATH, (err, data) => {
      if (err) {
        sendJson(res, 500, { error: "Failed to read data.json" });
        return;
      }
      sendJson(res, 200, data);
    });
    return;
  }

  if (req.method === "POST" && url === "/api/update-roads") {
    parseBody(req, (parseErr, body) => {
      if (parseErr || !body || !Array.isArray(body.roads)) {
        sendJson(res, 400, { error: "Invalid JSON body" });
        return;
      }

      readJson(DATA_PATH, (readErr, currentData) => {
        if (readErr) {
          sendJson(res, 500, { error: "Failed to read current data.json" });
          return;
        }

        currentData.roads = body.roads;
        writeJson(DATA_PATH, currentData, (writeErr) => {
          if (writeErr) {
            sendJson(res, 500, { error: "Failed to write data.json" });
            return;
          }
          sendJson(res, 200, { message: "Road weights updated successfully" });
        });
      });
    });
    return;
  }

  if (req.method === "POST" && url === "/api/find-route") {
    parseBody(req, (parseErr, body) => {
      if (parseErr || typeof body.start !== "number" || typeof body.end !== "number") {
        sendJson(res, 400, { error: "start and end must be numbers" });
        return;
      }

      runBackend(body.start, body.end, (runErr, output) => {
        if (runErr) {
          sendJson(res, 500, { error: "Backend execution failed", details: runErr.message });
          return;
        }
        sendJson(res, 200, output.result);
      });
    });
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("Not Found");
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
