import Sidebar from "../components/Sidebar";
import DashboardHeader from "../components/DashboardHeader";
import styles from "./agentBookings.module.css";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function AgentBookings() {
  const { user } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const response = await api.get("/bookings");

        const myBookings = response.data.data.filter(
          (booking) => booking.companyId === user.companyId,
        );

        setBookings(myBookings);
      } catch (error) {
        console.error("Error fetching bookings:", error);

        setError(error.response?.data?.message || "Could not fetch bookings");
      } finally {
        setLoading(false);
      }
    };

    if (user?.id) {
      fetchBookings();
    }
  }, [user]);

  return (
    <div className={styles.bookings}>
      <Sidebar />

      <main className={styles.mainContent}>
        <DashboardHeader title="Bookings" />

        <section>
          <div className={styles.container}>
            <div className={styles.tableHeader}>
              <h2>My Booking Requests</h2>
            </div>

            {loading ? (
              <p>Loading bookings...</p>
            ) : error ? (
              <p>{error}</p>
            ) : bookings.length === 0 ? (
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
                    {bookings.map((booking) => (
                      <tr key={booking.id}>
                        <td>{booking.offer?.voyage?.voyageNumber || "N/A"}</td>

                        <td>{booking.offer?.voyage?.vessel?.name || "N/A"}</td>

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
          </div>
        </section>
      </main>
    </div>
  );
}

export default AgentBookings;
