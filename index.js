const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('./middleware/auth');

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("SecureBank Backend Running 🚀");
});


// Signup Route
app.post('/api/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword
      }
    });

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        balance: user.balance
      }
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Login Route
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        balance: user.balance
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get Balance Route (Protected)
app.get('/api/balance', authMiddleware, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { id: true, name: true, email: true, balance: true }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Balance error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Transfer Route (Protected)
app.post('/api/transfer', authMiddleware, async (req, res) => {
  try {
    const { receiverEmail, amount } = req.body;

    if (!receiverEmail || !amount || amount <= 0) {
      return res.status(400).json({ error: 'Valid receiver email and amount are required' });
    }

    const transferAmount = parseFloat(amount);

    if (receiverEmail === req.userEmail) {
      return res.status(400).json({ error: 'Cannot transfer to yourself' });
    }

    const result = await prisma.$transaction(async (tx) => {
      const sender = await tx.user.findUnique({
        where: { id: req.userId }
      });

      if (!sender) {
        throw new Error('Sender not found');
      }

      if (sender.balance < transferAmount) {
        throw new Error('Insufficient balance');
      }

      const receiver = await tx.user.findUnique({
        where: { email: receiverEmail }
      });

      if (!receiver) {
        throw new Error('Receiver not found');
      }

      await tx.user.update({
        where: { id: sender.id },
        data: { balance: { decrement: transferAmount } }
      });

      await tx.user.update({
        where: { id: receiver.id },
        data: { balance: { increment: transferAmount } }
      });

      const updatedSender = await tx.user.findUnique({
        where: { id: sender.id },
        select: { id: true, name: true, email: true, balance: true }
      });

      return updatedSender;
    });

    res.json({
      message: 'Transfer successful',
      user: result
    });
  } catch (error) {
    console.error('Transfer error:', error);
    if (error.message === 'Insufficient balance') {
      return res.status(400).json({ error: 'Insufficient balance' });
    }
    if (error.message === 'Receiver not found') {
      return res.status(404).json({ error: 'Receiver not found' });
    }
    if (error.message === 'Sender not found') {
      return res.status(404).json({ error: 'Sender not found' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
