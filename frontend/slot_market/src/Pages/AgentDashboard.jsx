import Sidebar from "../components/Sidebar";
import DashboardHeader from "../components/DashboardHeader";
import styles from "./agentDashboard.module.css";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function AgentDashboard() {
  const { user } = useAuth();

  const [offers, setOffers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [offersResponse, bookingsResponse] = await Promise.all([
          api.get("/offers"),
          api.get("/bookings"),
        ]);

        setOffers(offersResponse.data.data);

        const myBookings = bookingsResponse.data.data.filter(
          (booking) => booking.userId === user.id,
        );

        setBookings(myBookings);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);

        setError(
          error.response?.data?.message || "Could not fetch dashboard data",
        );
      } finally {
        setLoading(false);
      }
    };

    if (user?.id) {
      fetchDashboardData();
    }
  }, [user]);

  const totalOffers = offers.length;

  const availableOffers = offers.filter(
    (offer) => offer.availableSlots > 0,
  ).length;

  const recentBookings = [...bookings].sort((a, b) => b.id - a.id).slice(0, 5);

  return (
    <div className={styles.dashboard}>
      <Sidebar />

      <main className={styles.mainContent}>
        <DashboardHeader title="Overview" />

        {loading ? (
          <p>Loading dashboard...</p>
        ) : error ? (
          <p>{error}</p>
        ) : (
          <>
            <div className={styles.statsContainer}>
              <div className={styles.statCard}>
                <h3>Total Offers</h3>
                <p>{totalOffers}</p>
              </div>

              <div className={styles.statCard}>
                <h3>Available Offers</h3>
                <p>{availableOffers}</p>
              </div>

              <div className={styles.statCard}>
                <h3>My Bookings</h3>
                <p>{bookings.length}</p>
              </div>
            </div>

            <section className={styles.container}>
              <div className={styles.tableHeader}>
                <h2>Recent Bookings</h2>
              </div>

              {recentBookings.length === 0 ? (
                <p>No booking requests found.</p>
              ) : (
                <div className={styles.tableWrapper}>
                  <table>
                    <thead>
                      <tr>
                        <th>Voyage Number</th>
                        <th>Vessel</th>
                        <th>Route</th>
                        <th>Quantity</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {recentBookings.map((booking) => (
                        <tr key={booking.id}>
                          <td>
                            {booking.offer?.voyage?.voyageNumber || "N/A"}
                          </td>

                          <td>
                            {booking.offer?.voyage?.vessel?.name || "N/A"}
                          </td>

                          <td>
                            {booking.offer?.voyage?.origin || "N/A"} -{" "}
                            {booking.offer?.voyage?.destination || "N/A"}
                          </td>

                          <td>{booking.quantity}</td>

                          <td>
                            <span
                              className={`${styles.status} ${
                                styles[booking.status.toLowerCase()]
                              }`}
                            >
                              {booking.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default AgentDashboard;
