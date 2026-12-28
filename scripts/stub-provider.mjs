import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import path from "node:path";

export async function startStubProvider({ host = "127.0.0.1", port = 0 } = {}) {
  const server = createServer((request, response) => {
    if (request.method !== "POST" || request.url?.split("?", 1)[0] !== "/chat/completions") {
      response.writeHead(404, { "content-type": "application/json" });
      response.end(JSON.stringify({ error: "not found" }));
      return;
    }
    if (request.headers.authorization !== "Bearer stub") {
      response.writeHead(401, { "content-type": "application/json" });
      response.end(JSON.stringify({ error: "unauthorized" }));
      return;
    }

    let size = 0;
    request.on("data", (chunk) => {
      size += chunk.length;
      if (size > 1024 * 1024) request.destroy();
    });
    request.on("end", () => {
      response.writeHead(200, { "content-type": "application/json" });
      response.end(
        JSON.stringify({
          id: "chatcmpl-godrick-stub",
          object: "chat.completion",
          created: 0,
          model: "godrick-stub",
          choices: [
            {
              index: 0,
              message: { role: "assistant", content: "stub round-trip ok" },
              finish_reason: "stop",
            },
          ],
        }),
      );
    });
  });

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, host, resolve);
  });
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Stub provider did not bind TCP port");
  return { server, baseUrl: `http://${host}:${address.port}` };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.STUB_PROVIDER_PORT ?? 0);
  const { baseUrl } = await startStubProvider({ port });
  console.log(`stub provider listening at ${baseUrl}`);
}
