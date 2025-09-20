require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");
const shorturlsRouter = require("./routes/shorturls");
const logger = require("./middleware/logging"); // replace with your pre-test logging middleware

const app = express();

app.use(cors());
app.use(bodyParser.json());

// Use Logging Middleware (custom)
app.use(logger);

// Routes
app.use("/shorturls", shorturlsRouter);

// Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error(err));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
