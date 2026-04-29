import express from 'express'
import cors from 'cors'
import Stripe from 'stripe'
import dotenv from 'dotenv'

dotenv.config() // ← loads your .env file

const app = express()

app.use(cors())
app.use(express.json())

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

// ✅ PRODUCTS ROUTE
app.get('/products', (req, res) => {
  res.json([
    { id: 1, title: 'iPhone 14', price: 999, category: 'phones' },
    { id: 2, title: 'Samsung S23', price: 850, category: 'phones' },
    { id: 3, title: 'MacBook Pro', price: 1500, category: 'laptops' },
    { id: 4, title: 'AirPods', price: 199, category: 'accessories' }
  ])
})

// ✅ STRIPE
app.post('/create-checkout-session', async (req, res) => {
  try {
    const { items } = req.body

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],

      line_items: items.map(item => ({
        price_data: {
          currency: 'usd',
          product_data: { name: item.title },
          unit_amount: Math.round(item.price * 100)
        },
        quantity: item.qty
      })),
success_url: 'http://localhost:5173/order-success',
      cancel_url: 'http://localhost:5173/cart'
    })

    res.json({ url: session.url })

  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000')
})



