import styles from "./slotOffers.module.css";
import Sidebar from "../components/Sidebar";
import DashboardHeader from "../components/DashboardHeader";
import { useState, useEffect } from "react";
import api from "../services/api";

function SlotOffers() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [voyages, setVoyages] = useState([]);
  const [voyageId, setVoyageId] = useState("");
  const [totalSlots, setTotalSlots] = useState("");
  const [pricePerSlot, setPricePerSlot] = useState("");

  useEffect(() => {
    const fetchOffers = async () => {
      try {
        const [offersResponse, voyagesResponse] = await Promise.all([
          api.get("/offers"),
          api.get("/voyages"),
        ]);
        setOffers(offersResponse.data.data);
        setVoyages(voyagesResponse.data.data);
        console.log("Offers:", offersResponse.data.data);
        console.log("Voyages:", voyagesResponse.data.data);
      } catch (error) {
        console.error("Error fetching offers:", error);
        setError("Failed to load offers.");
      } finally {
        setLoading(false);
      }
    };

    fetchOffers();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      const response = await api.post("/offers", {
        voyageId: Number(voyageId),
        totalSlots: Number(totalSlots),
        pricePerSlot: Number(pricePerSlot),
      });

      setOffers((prevOffers) => [...prevOffers, response.data.data]);

      setVoyageId("");
      setTotalSlots("");
      setPricePerSlot("");
      setShowForm(false);

      alert("Offer created successfully!");
    } catch (error) {
      console.error("Error creating offer:", error);
      alert(error.response?.data?.message || "Failed to create offer.");
    }
  };

  return (
    <div className={styles.offers}>
      <Sidebar />
      <main className={styles.mainContent}>
        <DashboardHeader title={"Slot Offers"} />
        <section className={styles.container}>
          <div className={styles.tableHeader}>
            <h2>All Slot Offers</h2>
            <button onClick={() => setShowForm(!showForm)}>Create Offer</button>
          </div>
          {showForm && (
            <div className={styles.formContainer}>
              <form onSubmit={handleSubmit}>
                <div className={styles.formGroup}>
                  <label>Voyage</label>

                  <select
                    value={voyageId}
                    onChange={(event) => setVoyageId(event.target.value)}
                    required
                  >
                    <option value="">Select a voyage</option>

                    {voyages.map((voyage) => (
                      <option key={voyage.id} value={voyage.id}>
                        {voyage.voyageNumber} - {voyage.origin} to{" "}
                        {voyage.destination}
                      </option>
                    ))}
                  </select>
                  <div className={styles.formGroup}>
                    <label>Total Slots</label>
                    <input
                      type="number"
                      min="1"
                      value={totalSlots}
                      onChange={(event) => setTotalSlots(event.target.value)}
                      placeholder="Enter total slots"
                      required
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Price Per Slot</label>
                    <input
                      type="number"
                      min="1"
                      value={pricePerSlot}
                      onChange={(event) => setPricePerSlot(event.target.value)}
                      placeholder="Enter price per slot"
                      required
                    />
                  </div>
                  <div className={styles.formActions}>
                    <button type="submit">Save Offer</button>

                    <button type="button" onClick={() => setShowForm(false)}>
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}

          <div className={styles.tableWrapper}>
            <table>
              <thead>
                <tr>
                  <th>Voyage Number</th>
                  <th>Vessel</th>
                  <th>Route</th>
                  <th>Total Slots</th>
                  <th>Available Slots</th>
                  <th>Vessel ETA</th>
                  <th>Price Per Slot</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7">Loading offers...</td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan="7">{error}</td>
                  </tr>
                ) : !Array.isArray(offers) ? (
                  <tr>
                    <td colSpan="7">Invalid offers data</td>
                  </tr>
                ) : offers.length === 0 ? (
                  <tr>
                    <td colSpan="7">No slot offers found.</td>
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
                      <td>{offer.totalSlots}</td>
                      <td>{offer.availableSlots}</td>
                      <td>
                        {new Date(
                          offer.voyage.estimatedTimeOfArrival,
                        ).toLocaleDateString()}
                      </td>
                      <td>{offer.pricePerSlot}$</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

export default SlotOffers;
