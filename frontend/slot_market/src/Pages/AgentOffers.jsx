import Sidebar from "../components/Sidebar";
import DashboardHeader from "../components/DashboardHeader";
import styles from "./agentOffers.module.css";
import { useEffect, useState } from "react";
import api from "../services/api";

function AgentOffers() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [quantity, setQuantity] = useState("");

  useEffect(() => {
    const fetchOffers = async () => {
      try {
        const response = await api.get("/offers");
        setOffers(response.data.data);
        console.log("offers : ", response.data.data);
      } catch (error) {
        console.log("can not fetch error due to below error :", error);
      } finally {
        setLoading(false);
      }
    };
    fetchOffers();
  }, []);

  const handleBookingSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await api.post("/bookings", {
        offerId: selectedOffer.id,
        quantity: Number(quantity),
      });

      console.log("Booking created:", response.data);

      setSelectedOffer(null);
      setQuantity("");

      alert("Booking request submitted successfully!");
    } catch (error) {
      console.error("Error creating booking:", error);
      alert(
        error.response?.data?.message || "Could not submit booking request",
      );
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
                          {new Date(
                            offer.voyage.estimatedTimeOfArrival,
                          ).toLocaleDateString()}
                        </td>

                        <td>{offer.totalSlots}</td>

                        <td>{offer.availableSlots}</td>

                        <td>{offer.pricePerSlot}</td>
                        <td>
                          <button
                            className={styles.reqButton}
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

                <button className={styles.submitButton} type="submit">
                  Submit Request
                </button>

                <button
                  className={styles.cancelButton}
                  type="button"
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
