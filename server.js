import express from 'express';
import { MongoClient } from 'mongodb';


const app = express();
const port = 3000;

const url = "mongodb://127.0.0.1:27017";
const client = new MongoClient(url);

app.use(express.json());

// Connect to MongoDB once
let db;
async function startServer() {
  try {
    await client.connect();
    console.log("Connected to MongoDB");
    db = client.db("mongoDB_Session_1");

    app.listen(port, () => {
      console.log(`Server running at http://localhost:${port}`);
    });
  } catch (err) {
    console.error("Failed to connect to MongoDB:", err);
  }
}

startServer();


app.get('/', (req, res) => {
  res.send('Hello World!');
});


app.get('/mongo-demo', async (req, res) => {
  let output = {};
  try {
    const users = db.collection("users");
    const tasks = db.collection("tasks");


    await users.deleteMany({});
    await tasks.deleteMany({});


    await users.insertMany([
      { name: "simret", email: "simret23@gmail.com" },
      { name: "mikias", email: "mikias45@gmail.com" },
    ]);
    output.usersInserted = "Users inserted";

    
    await tasks.insertMany([
      { title: "Build API", assignedTo: "simret", status: "pending", tags: ["backend", "api"] },
      { title: "Write Docs", assignedTo: "mikias", status: "done", tags: ["documentation"] },
      { title: "Fix Bugs", assignedTo: "simret", status: "pending", tags: ["bugfix", "urgent"] },
    ]);
    output.tasksInserted = "Tasks inserted";

    
    output.allUsers = await users.find().toArray();
    output.tasksForSimret = await tasks.find({ assignedTo: "simret" }).toArray();
    output.completedTasks = await tasks.find({ status: "done" }).toArray();
    output.onlyTaskTitles = await tasks.find({}, { projection: { title: 1, _id: 0 } }).toArray();

    
    await users.updateOne(
      { name: "simret" },
      { $set: { email: "simret23@gmail.com" } } // keep original email
    );
    await tasks.updateMany(
      { status: "pending" },
      { $set: { status: "in progress" } }
    );
    await tasks.updateOne(
      { title: "Build API" },
      { $push: { tags: "review" } }
    );
    output.updatesDone = "Updates done";

    
    await users.deleteOne({ name: "mikias" });
    await tasks.deleteMany({ status: "done" });
    output.deletesDone = "Deletes done";

    res.json(output);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});
