import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Mock database for applications
  let applications = [
    {
      id: "APP-001",
      businessName: "Kape at Pandesal Cafe",
      type: "Sole Proprietorship",
      status: "In Progress",
      steps: {
        dti: "Completed",
        barangay: "Completed",
        mayors: "Pending",
        bir: "Not Started"
      },
      createdAt: new Date().toISOString()
    }
  ];

  // API Routes
  app.get("/api/applications", (req, res) => {
    res.json(applications);
  });

  app.post("/api/applications", (req, res) => {
    const newApp = {
      id: `APP-00${applications.length + 1}`,
      ...req.body,
      status: "In Progress",
      steps: {
        dti: "Pending",
        barangay: "Not Started",
        mayors: "Not Started",
        bir: "Not Started"
      },
      createdAt: new Date().toISOString()
    };
    applications.push(newApp);
    res.status(201).json(newApp);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
