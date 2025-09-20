const express = require("express")
const router = express.Router()
const {
  Configuration,
  PlaidEnvironments,
  PlaidApi,
  Products,
} = require("plaid")
require("dotenv").config()
const db = require("../models") // Import Sequelize models

const plaidConfig = new Configuration({
  basePath: PlaidEnvironments[process.env.PLAID_ENV],
  baseOptions: {
    headers: {
      "PLAID-CLIENT-ID": process.env.PLAID_CLIENT_ID,
      "PLAID-SECRET": process.env.PLAID_SECRET,
      "Plaid-Version": "2020-09-14",
    },
  },
})

const client = new PlaidApi(plaidConfig)

// Route to create a link token
router.post("/createLinkToken", async (req, res) => {
  try {
    const { userId } = req.body // Assuming userId is sent from the client

    const response = await client.linkTokenCreate({
      user: { client_user_id: userId },
      client_name: "Plaid Backend App",
      products: [Products.Auth, Products.Transactions], // Specify products needed
      country_codes: ["US"],
      language: "en",
    })

    res.json(response.data)
  } catch (error) {
    console.error("Error creating link token:", error)
    res.status(500).json({ error: "Failed to create link token" })
  }
})

// Route to exchange public token for access token and associate with user
router.post("/exchangePublicToken", async (req, res) => {
  try {
    const { publicToken, userId } = req.body

    const response = await client.itemPublicTokenExchange({
      public_token: publicToken,
    })

    const { access_token, item_id } = response.data

    // Find the user and associate the Plaid tokens
    const user = await db.User.findByPk(userId)
    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    user.plaidAccessToken = access_token
    user.plaidItemId = item_id
    await user.save()

    res.json({ message: "Plaid tokens associated with user successfully" })
  } catch (error) {
    console.error("Error exchanging public token:", error)
    res.status(500).json({ error: "Failed to exchange public token" })
  }
})

module.exports = router
