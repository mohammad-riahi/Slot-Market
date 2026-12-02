const express = require("express");
const cors = require("cors");
const app = express();

const authRoutes = require("./routes/auth.routes");
const vesselRoutes = require("./routes/vessel.routes");
const voyageRoutes = require("./routes/voyage.routes");
const offerRoutes = require("./routes/offer.routes");
const bookingRoutes = require("./routes/booking.routes");

const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");

const globalErrorHandler = require("./middlewares/error.middleware");

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost",
      "https://slot-market-1.onrender.com",
      "https://slot-market.vercel.app",
      "https://slot-market-g1nizgfwl-mohammad-riahi.vercel.app",
    ],
  }),
);

app.use(express.json());

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use("/api/voyages", voyageRoutes);
app.use("/api/offers", offerRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/vessels", vesselRoutes);

// Global Error Handler - must be last
app.use(globalErrorHandler);

module.exports = app;
