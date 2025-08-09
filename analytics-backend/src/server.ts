import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { PrismaClient } from "./generated/prisma";

dotenv.config();

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

// ✅ Test route to fetch all users
app.get("/", async (req, res) => {
  try {
    const users = await prisma.user.findMany(); // Fetch all users from DB
    res.json({
      message: "✅ Analytics Backend Running!",
      users,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

// ✅ Test route to create a new user
app.post("/users", async (req, res) => {
  const { email, name } = req.body;

  const newUser = await prisma.user.create({
    data: { email, name },
  });

  res.json(newUser);
});

// ✅ Fetch all users (needed by frontend)
app.get("/users", async (req, res) => {
  try {
    const users = await prisma.user.findMany(); // Fetch all users
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

// ✅ Create a new project for a user
app.post("/projects", async (req, res) => {
  const { userId, name } = req.body;

  try {
    const newProject = await prisma.project.create({
      data: {
        name,
        userId,
      },
    });

    res.json(newProject);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create project" });
  }
});

// ✅ Get all projects for a specific user
app.get("/projects/:userId", async (req, res) => {
  const { userId } = req.params;

  try {
    const projects = await prisma.project.findMany({
      where: { userId: Number(userId) },
      include: {
        events: true, // include events for each project
      },
    });

    res.json(projects);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch projects" });
  }
});

// ✅ Track a new event (page view, click, etc.)
app.post("/events", async (req, res) => {
  const { projectId, type, pageUrl } = req.body;

  try {
    const newEvent = await prisma.event.create({
      data: {
        projectId,
        type,
        pageUrl,
      },
    });

    res.json(newEvent);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to track event" });
  }
});

// ✅ Fetch all events for a project
app.get("/analytics/:projectId", async (req, res) => {
  const { projectId } = req.params;

  try {
    const events = await prisma.event.findMany({
      where: { projectId: Number(projectId) },
      orderBy: { timestamp: "desc" },
    });

    res.json(events);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch analytics" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
