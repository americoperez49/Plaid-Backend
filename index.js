const express = require("express")
const app = express()
const port = process.env.PORT || 3000
const db = require("./models") // Import Sequelize models

// Middleware
app.use(express.json())
// Enable CORS for requests from http://localhost:4200
app.use(
  require("cors")({
    origin: "http://localhost:4200",
  })
)
app.use("/api/plaid", require("./routes/plaid")) // Mount Plaid routes
app.use("/api/transactions", require("./routes/transactions")) // Mount transactions routes

// Basic route
app.get("/", (req, res) => {
  res.send({ test: "Hello World!" })
})

// Example route to test database connection and user creation
app.post("/users", async (req, res) => {
  try {
    const { firstName, lastName, email } = req.body
    const newUser = await db.User.create({ firstName, lastName, email })
    console.log("New user created:", newUser)
    res.status(201).json(newUser)
  } catch (error) {
    console.error("Error creating user:", error)
    res.status(500).json({ error: "Failed to create user" })
  }
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).send("Something broke!")
})

// Start the server
db.sequelize.sync().then(() => {
  // Sync models before starting the server
  app.listen(port, () => {
    console.log(`Server running on port ${port}`)
  })
})
