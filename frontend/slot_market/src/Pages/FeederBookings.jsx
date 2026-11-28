import Sidebar from "../components/Sidebar";
import DashboardHeader from "../components/DashboardHeader";
import styles from "./FeederBookings.module.css";
import { useEffect, useState } from "react";
import api from "../services/api";

function FeederBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const response = await api.get("/bookings");
        setBookings(response.data.data);
      } catch (error) {
        console.error("Error fetching bookings:", error);
        setError(error.response?.data?.message || "Could not fetch bookings");
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);
  console.log(bookings);

  const approveHandler = async (bookingId) => {
    try {
      const response = await api.patch(`/bookings/${bookingId}/approve`);
      setBookings((prevBookings) =>
        prevBookings.map((booking) =>
          booking.id === bookingId
            ? { ...booking, status: "APPROVED" }
            : booking,
        ),
      );
    } catch (error) {
      console.error("Error approving booking:", error);
      setActionError(
        error.response?.data?.message || "Could not approve booking",
      );
    }
  };

  const rejectHandler = async (bookingId) => {
    try {
      setActionError("");

      await api.patch(`/bookings/${bookingId}/reject`);

      setBookings((prevBookings) =>
        prevBookings.map((booking) =>
          booking.id === bookingId
            ? { ...booking, status: "REJECTED" }
            : booking,
        ),
      );
    } catch (error) {
      console.error("Error rejecting booking:", error);
      setActionError(
        error.response?.data?.message || "Could not reject booking",
      );
    }
  };

  return (
    <div className={styles.bookings}>
      <Sidebar />

      <main className={styles.mainContent}>
        <DashboardHeader title="Bookings" />

        <section className={styles.container}>
          <div className={styles.tableHeader}>
            <h2>Booking Requests</h2>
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
                    <th>Agent</th>
                    <th>Email</th>
                    <th>Voyage</th>
                    <th>Vessel</th>
                    <th>Route</th>
                    <th>Quantity</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {bookings.map((booking) => (
                    <tr key={booking.id}>
                      <td>{booking.user.name}</td>
                      <td>{booking.user.email}</td>
                      <td>{booking.offer.voyage.voyageNumber}</td>
                      <td>{booking.offer.voyage.vessel.name}</td>
                      <td>
                        {`${booking.offer.voyage.origin} -
                            ${booking.offer.voyage.destination}`}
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
                      <td>
                        {booking.status === "PENDING" && (
                          <div className={styles.actions}>
                            <button
                              className={styles.approveButton}
                              onClick={() => approveHandler(booking.id)}
                            >
                              Approve
                            </button>
                            <button
                              className={styles.rejectButton}
                              onClick={() => rejectHandler(booking.id)}
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default FeederBookings;
