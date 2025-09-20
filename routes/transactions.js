const express = require("express")
const router = express.Router()
const { PlaidApi } = require("plaid") // Correct import for Plaid client
require("dotenv").config()

const client = new PlaidApi({
  // Correct instantiation
  environment: process.env.PLAID_ENV,
  client_id: process.env.PLAID_CLIENT_ID,
  secret: process.env.PLAID_SECRET,
})

// Route to get transactions for a user
router.post("/getTransactions", async (req, res) => {
  try {
    const { accessToken } = req.body // Assuming accessToken is stored and retrieved from DB

    // Define date range for transactions (e.g., last month)
    const endDate = new Date()
    const startDate = new Date(endDate)
    startDate.setMonth(endDate.getMonth() - 1)

    // Format dates to YYYY-MM-DD
    const formattedStartDate = startDate.toISOString().split("T")[0]
    const formattedEndDate = endDate.toISOString().split("T")[0]

    // Fetch transactions using transactionsSync. For incremental updates, consider using cursors.
    const response = await client.transactionsSync({
      access_token: accessToken,
      start_date: formattedStartDate,
      end_date: formattedEndDate,
    })

    res.json({ transactions: response.data.transactions })
  } catch (error) {
    console.error("Error fetching transactions:", error)
    res.status(500).json({ error: "Failed to fetch transactions" })
  }
})

module.exports = router
