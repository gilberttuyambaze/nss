import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { viteSourceLocator } from "@metagptx/vite-plugin-source-locator";

// https://vitejs.dev/config/
export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  process.env.GROQ_API_KEY = env.GROQ_API_KEY || process.env.GROQ_API_KEY;
  process.env.GROQ_MODEL = env.GROQ_MODEL || process.env.GROQ_MODEL;
  process.env.GROQ_BASE_URL = env.GROQ_BASE_URL || process.env.GROQ_BASE_URL;
  process.env.OPENAI_API_KEY = env.OPENAI_API_KEY || process.env.OPENAI_API_KEY;
  process.env.OPENAI_MODEL = env.OPENAI_MODEL || process.env.OPENAI_MODEL;
  process.env.OPENAI_BASE_URL = env.OPENAI_BASE_URL || process.env.OPENAI_BASE_URL;
  process.env.OPENROUTER_API_KEY = env.OPENROUTER_API_KEY || process.env.OPENROUTER_API_KEY;
  process.env.OPENROUTER_BASE_URL = env.OPENROUTER_BASE_URL || process.env.OPENROUTER_BASE_URL;
  process.env.OPENROUTER_MODEL = env.OPENROUTER_MODEL || process.env.OPENROUTER_MODEL;
  process.env.BREVO_API_KEY = env.BREVO_API_KEY || process.env.BREVO_API_KEY;
  process.env.BREVO_FROM_EMAIL = env.BREVO_FROM_EMAIL || process.env.BREVO_FROM_EMAIL;
  process.env.BREVO_FROM_NAME = env.BREVO_FROM_NAME || process.env.BREVO_FROM_NAME;
  process.env.BREVO_SCHOOL_NAME = env.BREVO_SCHOOL_NAME || process.env.BREVO_SCHOOL_NAME;
  process.env.PUBLIC_BASE_URL = env.PUBLIC_BASE_URL || process.env.PUBLIC_BASE_URL;
  process.env.FIREBASE_API_KEY = env.FIREBASE_API_KEY || env.VITE_FIREBASE_API_KEY || process.env.FIREBASE_API_KEY;
  process.env.FIREBASE_PROJECT_ID = env.FIREBASE_PROJECT_ID || env.VITE_FIREBASE_PROJECT_ID || process.env.FIREBASE_PROJECT_ID;
  process.env.FIREBASE_SERVER_EMAIL = env.FIREBASE_SERVER_EMAIL || process.env.FIREBASE_SERVER_EMAIL;
  process.env.FIREBASE_SERVER_PASSWORD = env.FIREBASE_SERVER_PASSWORD || env.SUPERADMIN_PASSWORD || process.env.FIREBASE_SERVER_PASSWORD;

  const devPlugins =
    command === "serve"
      ? [
          {
            name: "local-api-routes",
            apply: "serve",
            configureServer(server) {
              server.middlewares.use("/api/ai-hub", async (req, res) => {
                const { handleAiHubRequest } = await import("./server/ai-hub.js");
                const url = new URL(req.url || "/api/ai-hub", "http://localhost");
                const request = new Request(url.toString(), {
                  method: req.method,
                  headers: req.headers as HeadersInit,
                  body:
                    req.method && req.method !== "GET" && req.method !== "HEAD"
                      ? req
                      : undefined,
                  duplex: "half",
                } as RequestInit);

                const response = await handleAiHubRequest(request);
                res.statusCode = response.status;
                response.headers.forEach((value, key) => {
                  res.setHeader(key, value);
                });
                const buffer = Buffer.from(await response.arrayBuffer());
                res.end(buffer);
              });
              server.middlewares.use("/api/analytics-geo", async (req, res) => {
                const { handleAnalyticsGeoRequest } = await import("./server/analytics-geo.js");
                const url = new URL(req.url || "/api/analytics-geo", "http://localhost");
                const request = new Request(url.toString(), {
                  method: req.method,
                  headers: req.headers as HeadersInit,
                });
                const response = await handleAnalyticsGeoRequest(request);
                res.statusCode = response.status;
                response.headers.forEach((value, key) => res.setHeader(key, value));
                res.end(Buffer.from(await response.arrayBuffer()));
              });
              server.middlewares.use("/api/public-ai", async (req, res) => {
                const { handlePublicAiRequest } = await import("./server/public-ai.js");
                const url = new URL(req.url || "/api/public-ai", "http://localhost");
                const request = new Request(url.toString(), {
                  method: req.method,
                  headers: req.headers as HeadersInit,
                  body:
                    req.method && req.method !== "GET" && req.method !== "HEAD"
                      ? req
                      : undefined,
                  duplex: "half",
                } as RequestInit);

                const response = await handlePublicAiRequest(request);
                res.statusCode = response.status;
                response.headers.forEach((value, key) => {
                  res.setHeader(key, value);
                });
                const buffer = Buffer.from(await response.arrayBuffer());
                res.end(buffer);
              });
              server.middlewares.use("/api/invite-email", async (req, res) => {
                const { handleInviteEmailRequest } = await import("./server/invite-email.js");
                const url = new URL(req.url || "/api/invite-email", "http://localhost");
                const request = new Request(url.toString(), {
                  method: req.method,
                  headers: req.headers as HeadersInit,
                  body:
                    req.method && req.method !== "GET" && req.method !== "HEAD"
                      ? req
                      : undefined,
                  duplex: "half",
                } as RequestInit);

                const response = await handleInviteEmailRequest(request);
                res.statusCode = response.status;
                response.headers.forEach((value, key) => {
                  res.setHeader(key, value);
                });
                const buffer = Buffer.from(await response.arrayBuffer());
                res.end(buffer);
              });
              server.middlewares.use("/api/donations-intent", async (req, res) => {
                const { handleDonationIntentRequest } = await import("./server/donations-intent.js")
                const url = new URL(req.url || "/api/donations-intent", "http://localhost");
                const request = new Request(url.toString(), {
                  method: req.method,
                  headers: req.headers as HeadersInit,
                  body:
                    req.method && req.method !== "GET" && req.method !== "HEAD"
                      ? req
                      : undefined,
                  duplex: "half",
                } as RequestInit);

                const response = await handleDonationIntentRequest(request);
                res.statusCode = response.status;
                response.headers.forEach((value, key) => res.setHeader(key, value));
                const buffer = Buffer.from(await response.arrayBuffer());
                res.end(buffer);
              });
              server.middlewares.use("/api/library-email", async (req, res) => {
                const { handleLibraryEmailRequest } = await import("./server/library-email.js");
                const url = new URL(req.url || "/api/library-email", "http://localhost");
                const request = new Request(url.toString(), {
                  method: req.method,
                  headers: req.headers as HeadersInit,
                  body:
                    req.method && req.method !== "GET" && req.method !== "HEAD"
                      ? req
                      : undefined,
                  duplex: "half",
                } as RequestInit);

                const response = await handleLibraryEmailRequest(request);
                res.statusCode = response.status;
                response.headers.forEach((value, key) => res.setHeader(key, value));
                const buffer = Buffer.from(await response.arrayBuffer());
                res.end(buffer);
              });
              server.middlewares.use("/api/community-email", async (req, res) => {
                const { handleCommunityEmailRequest } = await import("./server/community-email.js");
                const url = new URL(req.url || "/api/community-email", "http://localhost");
                const request = new Request(url.toString(), {
                  method: req.method,
                  headers: req.headers as HeadersInit,
                  body:
                    req.method && req.method !== "GET" && req.method !== "HEAD"
                      ? req
                      : undefined,
                  duplex: "half",
                } as RequestInit);

                const response = await handleCommunityEmailRequest(request);
                res.statusCode = response.status;
                response.headers.forEach((value, key) => res.setHeader(key, value));
                const buffer = Buffer.from(await response.arrayBuffer());
                res.end(buffer);
              });
              server.middlewares.use("/api/password-reset", async (req, res) => {
                const { handlePasswordResetRequest } = await import("./server/password-reset.js");
                const url = new URL(req.url || "/api/password-reset", "http://localhost");
                const request = new Request(url.toString(), {
                  method: req.method,
                  headers: req.headers as HeadersInit,
                  body:
                    req.method && req.method !== "GET" && req.method !== "HEAD"
                      ? req
                      : undefined,
                  duplex: "half",
                } as RequestInit);

                const response = await handlePasswordResetRequest(request);
                res.statusCode = response.status;
                response.headers.forEach((value, key) => res.setHeader(key, value));
                const buffer = Buffer.from(await response.arrayBuffer());
                res.end(buffer);
              });
              server.middlewares.use("/api/nss-document-vault", async (req, res) => {
                const { handleDocumentVaultStream } = await import("./server/document-vault.js");
                await handleDocumentVaultStream(req, res);
              });
              server.middlewares.use("/api/donations-verify", async (req, res) => {
                const { handleDonationVerifyRequest } = await import("./server/donations-verify.js");
                const url = new URL(req.url || "/api/donations-verify", "http://localhost");
                const request = new Request(url.toString(), {
                  method: req.method,
                  headers: req.headers as HeadersInit,
                  body:
                    req.method && req.method !== "GET" && req.method !== "HEAD"
                      ? req
                      : undefined,
                  duplex: "half",
                } as RequestInit);
                const response = await handleDonationVerifyRequest(request);
                res.statusCode = response.status;
                response.headers.forEach((value, key) => res.setHeader(key, value));
                res.end(Buffer.from(await response.arrayBuffer()));
              });
              server.middlewares.use("/api/donations-webhook", async (req, res) => {
                const { handleDonationWebhookRequest } = await import("./server/donations-webhook.js");
                const url = new URL(req.url || "/api/donations-webhook", "http://localhost");
                const request = new Request(url.toString(), {
                  method: req.method,
                  headers: req.headers as HeadersInit,
                  body:
                    req.method && req.method !== "GET" && req.method !== "HEAD"
                      ? req
                      : undefined,
                  duplex: "half",
                } as RequestInit);
                const response = await handleDonationWebhookRequest(request);
                res.statusCode = response.status;
                response.headers.forEach((value, key) => res.setHeader(key, value));
                res.end(Buffer.from(await response.arrayBuffer()));
              });
              server.middlewares.use("/api/pdf-stream", async (req, res) => {
                // pdf-stream is self-contained in /api — import directly
                const { default: handler } = await import("./api/pdf-stream.js");
                const url = new URL(req.url || "/api/pdf-stream", "http://localhost");
                const request = new Request(url.toString(), {
                  method: req.method,
                  headers: req.headers as HeadersInit,
                });
                const response = await handler(request);
                res.statusCode = response.status;
                response.headers.forEach((value, key) => res.setHeader(key, value));
                res.end(Buffer.from(await response.arrayBuffer()));
              });

            },
          },
        ]
      : [];

  return {
    plugins: [
      viteSourceLocator({
        prefix: "gilbert",
      }),
      react(),
      ...devPlugins,
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
