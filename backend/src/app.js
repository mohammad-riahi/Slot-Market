const express = require("express");

const cors = require("cors");
const app = express();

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

// connecting voage routs to app file
const voyageRoutes = require("./routes/voyage.routes");
// connecting offer routs to app file
const offerRoutes = require("./routes/offer.routes");
//connecting booking routs to app file
const bookingRoutes = require("./routes/booking.routes");
const authRoutes = require("./routes/auth.routes");
const vesselRoutes = require("./routes/vessel.routes");

app.use(express.json());
app.use("/api/voyages", voyageRoutes);
app.use("/api/offers", offerRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/vessels", vesselRoutes);

module.exports = app;
