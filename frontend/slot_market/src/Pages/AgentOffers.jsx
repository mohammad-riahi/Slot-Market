import Sidebar from "../components/Sidebar";
import DashboardHeader from "../components/DashboardHeader";
import styles from "./agentOffers.module.css";
import { useEffect, useState } from "react";
import api from "../services/api";

function AgentOffers() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [quantity, setQuantity] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchOffers = async (searchValue = "") => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/offers", {
          params: {
            search: searchValue,
          },
        });

        setOffers(response.data.data);
      } catch (error) {
        setError(error.response?.data?.message || "Could not fetch offers.");
      } finally {
        setLoading(false);
      }
    };

    fetchOffers();
  }, []);

  const handleBookingSubmit = async (e) => {
    e.preventDefault();

    const requestedQuantity = Number(quantity);

    if (
      !Number.isInteger(requestedQuantity) ||
      requestedQuantity <= 0 ||
      requestedQuantity > selectedOffer.availableSlots
    ) {
      alert("Please enter a valid quantity.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await api.post("/bookings", {
        offerId: selectedOffer.id,
        quantity: requestedQuantity,
      });

      setSelectedOffer(null);
      setQuantity("");

      alert("Booking request submitted successfully!");
    } catch (error) {
      console.error("Error creating booking:", error);

      alert(
        error.response?.data?.message || "Could not submit booking request.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.offers}>
      <Sidebar />

      <main className={styles.mainContent}>
        <DashboardHeader title="Slot Offers" />

        <section>
          <div className={styles.container}>
            <div className={styles.tableHeader}>Available Slot Offers</div>
            <div className={styles.searchBox}>
              <input
                type="text"
                placeholder="Search by voyage, vessel, origin or destination..."
                value={search}
                onChange={(e) => {
                  const value = e.target.value;
                  setSearch(value);
                  fetchOffers(value);
                }}
              />
            </div>

            <div className={styles.tableWrapper}>
              <table>
                <thead>
                  <tr>
                    <th>Voyage Number</th>
                    <th>Vessel</th>
                    <th>Route</th>
                    <th>Vessel ETA</th>
                    <th>Total Slots</th>
                    <th>Available Slots</th>
                    <th>Price Per Slot</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="8">Loading offers...</td>
                    </tr>
                  ) : error ? (
                    <tr>
                      <td colSpan="8">{error}</td>
                    </tr>
                  ) : offers.length === 0 ? (
                    <tr>
                      <td colSpan="8">No offers found.</td>
                    </tr>
                  ) : (
                    offers.map((offer) => (
                      <tr key={offer.id}>
                        <td>{offer.voyage?.voyageNumber || "N/A"}</td>

                        <td>{offer.voyage?.vessel?.name || "N/A"}</td>

                        <td>
                          {offer.voyage?.origin || "N/A"} -{" "}
                          {offer.voyage?.destination || "N/A"}
                        </td>

                        <td>
                          {offer.voyage?.estimatedTimeOfArrival
                            ? new Date(
                                offer.voyage.estimatedTimeOfArrival,
                              ).toLocaleDateString()
                            : "N/A"}
                        </td>

                        <td>{offer.totalSlots}</td>

                        <td>{offer.availableSlots}</td>

                        <td>{offer.pricePerSlot}</td>

                        <td>
                          <button
                            className={styles.reqButton}
                            disabled={offer.availableSlots <= 0}
                            onClick={() => setSelectedOffer(offer)}
                          >
                            Request Slots
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {selectedOffer && (
              <form
                className={styles.bookingForm}
                onSubmit={handleBookingSubmit}
              >
                <h3>Request Slots</h3>

                <p>Voyage Number: {selectedOffer.voyage?.voyageNumber}</p>

                <p>Available Slots: {selectedOffer.availableSlots}</p>

                <label>Quantity</label>

                <input
                  type="number"
                  min="1"
                  max={selectedOffer.availableSlots}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  required
                />

                <button
                  className={styles.submitButton}
                  type="submit"
                  disabled={submitting}
                >
                  {submitting ? "Submitting..." : "Submit Request"}
                </button>

                <button
                  className={styles.cancelButton}
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    setSelectedOffer(null);
                    setQuantity("");
                  }}
                >
                  Cancel
                </button>
              </form>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default AgentOffers;
