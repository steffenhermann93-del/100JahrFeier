const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const port = Number.parseInt(process.env.PORT || "8080", 10);
const distDirCandidates = [
  path.join(__dirname, "dist"),
  path.join(__dirname, "app", "dist"),
];
const distDir = distDirCandidates.find((candidate) => fs.existsSync(candidate));

if (!distDir) {
  throw new Error("No built frontend found. Expected dist/ or app/dist/.");
}

const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
};

function sendFile(response, filePath, statusCode) {
  const extension = path.extname(filePath).toLowerCase();
  const cacheControl =
    extension === ".html"
      ? "no-cache"
      : "public, max-age=31536000, immutable";

  response.writeHead(statusCode, {
    "Cache-Control": cacheControl,
    "Content-Type": mimeTypes[extension] || "application/octet-stream",
  });

  fs.createReadStream(filePath).pipe(response);
}

const server = http.createServer((request, response) => {
  const requestUrl = new URL(request.url || "/", "http://localhost");

  if (requestUrl.pathname === "/health") {
    response.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    response.end(JSON.stringify({ status: "ok" }));
    return;
  }

  const relativePath =
    requestUrl.pathname === "/"
      ? "index.html"
      : requestUrl.pathname.replace(/^\/+/, "");

  const requestedFilePath = path.resolve(distDir, relativePath);
  const isWithinDist = requestedFilePath.startsWith(distDir + path.sep) || requestedFilePath === distDir;

  if (isWithinDist && fs.existsSync(requestedFilePath) && fs.statSync(requestedFilePath).isFile()) {
    sendFile(response, requestedFilePath, 200);
    return;
  }

  sendFile(response, path.join(distDir, "index.html"), 200);
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Static server listening on port ${port}`);
});
