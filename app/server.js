"use strict";

const http = require("node:http");

function createServer() {
  return http.createServer((request, response) => {
    const pathname = new URL(request.url, "http://localhost").pathname;

    if (request.method === "GET" && pathname === "/healthz") {
      response.writeHead(200, { "content-type": "application/json; charset=utf-8" });
      response.end(JSON.stringify({ status: "ok" }));
      return;
    }

    if (request.method === "GET" && pathname === "/db-health") {
      if (!process.env.MONGO_URL) {
        response.writeHead(503, { "content-type": "application/json" });
        response.end(JSON.stringify({ status: "unconfigured" }));
        return;
      }
      const { MongoClient } = require("mongodb");
      const client = new MongoClient(process.env.MONGO_URL, { serverSelectionTimeoutMS: 3000 });
      client.connect()
        .then(() => client.db("catsdogs").command({ ping: 1 }))
        .then(() => {
          response.writeHead(200, { "content-type": "application/json" });
          response.end(JSON.stringify({ status: "ok", database: "mongodb" }));
        })
        .catch(() => {
          response.writeHead(503, { "content-type": "application/json" });
          response.end(JSON.stringify({ status: "error" }));
        })
        .finally(() => client.close());
      return;
    }
    if (request.method === "GET" && pathname === "/") {
      response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      response.end(
        "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\">" +
          "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">" +
          "<title>Cats vs Dogs</title></head><body><main><h1>Cats vs Dogs</h1>" +
          "<p>Version 1.0.1: the Cats vs Dogs service is running.</p></main></body></html>"
      );
      return;
    }

    response.writeHead(404, { "content-type": "application/json; charset=utf-8" });
    response.end(JSON.stringify({ error: "Not found" }));
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  createServer().listen(port, "0.0.0.0", () => {
    console.log(`Cats vs Dogs listening on port ${port}`);
  });
}

module.exports = createServer;

