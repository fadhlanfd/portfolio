// GET /api/openapi — OpenAPI 3.1 description of this site's API.
export function GET() {
  const spec = {
    openapi: "3.1.0",
    info: { title: "Fadhlan Fadhlillah portfolio API", version: "1.0.0", description: "Endpoints behind the call demo and dashboard." },
    servers: [{ url: "/" }],
    paths: {
      "/api/health": { get: { summary: "Liveness and database round-trip", responses: { "200": { description: "Healthy" }, "503": { description: "Database unreachable" } } } },
      "/api/stats": { get: { summary: "Anonymous call statistics for the dashboard", responses: { "200": { description: "Aggregates" } } } },
      "/api/calls": {
        post: {
          summary: "Store a call detail record (CDR)",
          parameters: [{ name: "dryRun", in: "query", schema: { type: "string", enum: ["1"] }, description: "Validate without saving" }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["durationMs", "path", "disposition"],
                  properties: {
                    durationMs: { type: "integer", minimum: 0, maximum: 3600000 },
                    path: { type: "array", items: { enum: ["main", "backend", "fullstack", "voicemail"] } },
                    disposition: { enum: ["completed", "voicemail", "abandoned"] },
                    voicemail: {
                      type: "object",
                      description: "Required when disposition is voicemail",
                      properties: { name: { type: "string" }, email: { type: "string", format: "email" }, message: { type: "string", minLength: 5 } },
                    },
                  },
                },
              },
            },
          },
          responses: { "201": { description: "Saved" }, "200": { description: "Dry run result" }, "400": { description: "Validation error" }, "429": { description: "Rate limited" } },
        },
      },
      "/api/github": { get: { summary: "Recent repositories and commits from GitHub (cached 30 min)", responses: { "200": { description: "Activity" }, "502": { description: "GitHub unavailable" } } } },
      "/api/admin/voicemails": { get: { summary: "Private voicemail inbox", security: [{ bearer: [] }], responses: { "200": { description: "Messages" }, "401": { description: "Wrong password" } } } },
    },
    components: { securitySchemes: { bearer: { type: "http", scheme: "bearer" } } },
  };
  return Response.json(spec);
}
