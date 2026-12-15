import { Router } from "express";
import { openApiSpec } from "../docs/openapi.js";

const router = Router();

const SWAGGER_HTML = `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>La Vitrola — Swagger API Docs</title>
    <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
    <script>
      window.onload = function () {
        window.ui = SwaggerUIBundle({
          url: "/api/docs.json",
          dom_id: "#swagger-ui",
          deepLinking: true
        });
      };
    </script>
  </body>
</html>`;

router.get("/docs.json", (_req, res) => {
  res.json(openApiSpec);
});

router.get("/docs", (_req, res) => {
  res.type("html").send(SWAGGER_HTML);
});

export default router;
