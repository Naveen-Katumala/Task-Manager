import mongoose from "mongoose";
import fs from "fs";
import path from "path";

// Initialize data paths for JSON DB fallback
const DATA_DIR = path.resolve("./data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const TASKS_FILE = path.join(DATA_DIR, "tasks.json");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(USERS_FILE)) {
  fs.writeFileSync(USERS_FILE, JSON.stringify([]));
}
if (!fs.existsSync(TASKS_FILE)) {
  fs.writeFileSync(TASKS_FILE, JSON.stringify([]));
}

// Memory database helpers
const readJSON = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const writeJSON = (file, data) => fs.writeFileSync(file, JSON.stringify(data, null, 2));

// MongoDB Schemas (only used if MongoDB connects)
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
}, { timestamps: true });

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: "" },
  status: { type: String, enum: ["pending", "completed"], default: "pending" },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });

const MongoUser = mongoose.model("User", userSchema);
const MongoTask = mongoose.model("Task", taskSchema);

let isMongoConnected = false;

export const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/task-manager";
    console.log("Attempting to connect to MongoDB at:", mongoUri);
    // Connect with a 3 second timeout so it fails quickly and cleanly if MongoDB is not running locally
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 3000,
    });
    isMongoConnected = true;
    console.log("MongoDB connected successfully! Using MongoDB.");
  } catch (error) {
    console.warn("MongoDB connection failed or timed out. Falling back to local JSON database.");
    isMongoConnected = false;
  }
};

// Unified DB Adapter Interface
export const User = {
  findOne: async ({ email }) => {
    if (isMongoConnected) {
      return await MongoUser.findOne({ email });
    }
    const users = readJSON(USERS_FILE);
    return users.find((u) => u.email === email) || null;
  },

  findById: async (id) => {
    if (isMongoConnected) {
      return await MongoUser.findById(id);
    }
    const users = readJSON(USERS_FILE);
    return users.find((u) => u._id === id) || null;
  },

  create: async (userData) => {
    if (isMongoConnected) {
      return await MongoUser.create(userData);
    }
    const users = readJSON(USERS_FILE);
    if (users.some((u) => u.email === userData.email)) {
      throw new Error("User already exists");
    }
    const newUser = {
      _id: "u_" + Math.random().toString(36).substr(2, 9),
      ...userData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    users.push(newUser);
    writeJSON(USERS_FILE, users);
    return newUser;
  }
};

export const Task = {
  find: async (query) => {
    if (isMongoConnected) {
      return await MongoTask.find(query);
    }
    const tasks = readJSON(TASKS_FILE);
    const userId = query.user;
    return tasks.filter((t) => t.user === userId);
  },

  create: async (taskData) => {
    if (isMongoConnected) {
      return await MongoTask.create(taskData);
    }
    const tasks = readJSON(TASKS_FILE);
    const newTask = {
      _id: "t_" + Math.random().toString(36).substr(2, 9),
      ...taskData,
      status: taskData.status || "pending",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    tasks.push(newTask);
    writeJSON(TASKS_FILE, tasks);
    return newTask;
  },

  findByIdAndUpdate: async (id, updateData, options) => {
    if (isMongoConnected) {
      return await MongoTask.findByIdAndUpdate(id, updateData, options);
    }
    const tasks = readJSON(TASKS_FILE);
    const index = tasks.findIndex((t) => t._id === id);
    if (index === -1) return null;

    tasks[index] = {
      ...tasks[index],
      ...updateData,
      updatedAt: new Date().toISOString(),
    };
    writeJSON(TASKS_FILE, tasks);
    return tasks[index];
  },

  findByIdAndDelete: async (id) => {
    if (isMongoConnected) {
      return await MongoTask.findByIdAndDelete(id);
    }
    const tasks = readJSON(TASKS_FILE);
    const index = tasks.findIndex((t) => t._id === id);
    if (index === -1) return null;

    const [deletedTask] = tasks.splice(index, 1);
    writeJSON(TASKS_FILE, tasks);
    return deletedTask;
  }
};
