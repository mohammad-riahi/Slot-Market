import Sidebar from "../components/Sidebar";
import DashboardHeader from "../components/DashboardHeader";
import styles from "./voyages.module.css";
import { useEffect, useState } from "react";
import api from "../services/api";

function Voyages() {
  const [voyages, setVoyages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [vessels, setVessels] = useState([]);

  const [showForm, setShowForm] = useState(false);

  // Create voyage form states
  const [voyageNumber, setVoyageNumber] = useState("");
  const [vesselId, setVesselId] = useState("");
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [eta, setEta] = useState("");

  // Filter states
  const [filterOrigin, setFilterOrigin] = useState("");
  const [filterDestination, setFilterDestination] = useState("");

  const fetchVoyages = async (filters = {}) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/voyages", {
        params: filters,
      });

      setVoyages(response.data.data);
    } catch (error) {
      console.error("Error fetching voyages:", error);
      setError("Failed to load voyages.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [voyagesResponse, vesselsResponse] = await Promise.all([
          api.get("/voyages"),
          api.get("/vessels"),
        ]);

        setVoyages(voyagesResponse.data.data);
        setVessels(vesselsResponse.data.data);
      } catch (error) {
        console.error(error);
        setError("Failed to load data.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleFilter = (event) => {
    event.preventDefault();

    fetchVoyages({
      ...(filterOrigin && { origin: filterOrigin.trim() }),
      ...(filterDestination && {
        destination: filterDestination.trim(),
      }),
    });
  };

  const handleClearFilters = () => {
    setFilterOrigin("");
    setFilterDestination("");
    fetchVoyages();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      const response = await api.post("/voyages", {
        voyageNumber,
        vesselId: Number(vesselId),
        origin,
        destination,
        departureDate,
        estimatedTimeOfArrival: eta,
      });

      setVoyages((prevVoyages) => [...prevVoyages, response.data.data]);

      setVoyageNumber("");
      setVesselId("");
      setOrigin("");
      setDestination("");
      setDepartureDate("");
      setEta("");

      setShowForm(false);

      alert("Voyage created successfully!");
    } catch (error) {
      console.error("Error creating voyage:", error);

      alert(error.response?.data?.message || "Failed to create voyage.");
    }
  };

  return (
    <div className={styles.voyages}>
      <Sidebar />

      <main className={styles.mainContent}>
        <DashboardHeader title={"Voyages"} />

        <section className={styles.container}>
          <div className={styles.tableHeader}>
            <h2>All Voyages</h2>

            <button onClick={() => setShowForm(!showForm)}>
              Create Voyage
            </button>
          </div>

          {/* Create Voyage Form */}

          {showForm && (
            <div className={styles.formContainer}>
              <form onSubmit={handleSubmit}>
                <div className={styles.formGroup}>
                  <label>Voyage Number</label>
                  <input
                    type="text"
                    value={voyageNumber}
                    onChange={(e) => setVoyageNumber(e.target.value)}
                    placeholder="Enter voyage number"
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Vessel</label>
                  <select
                    value={vesselId}
                    onChange={(e) => setVesselId(e.target.value)}
                    required
                  >
                    <option value="">Select a vessel</option>

                    {vessels.map((vessel) => (
                      <option key={vessel.id} value={vessel.id}>
                        {vessel.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label>Origin</label>
                  <input
                    type="text"
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    placeholder="Enter origin"
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Destination</label>
                  <input
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="Enter destination"
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Departure Date</label>
                  <input
                    type="datetime-local"
                    value={departureDate}
                    onChange={(e) => setDepartureDate(e.target.value)}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Estimated Time of Arrival (ETA)</label>
                  <input
                    type="datetime-local"
                    value={eta}
                    onChange={(e) => setEta(e.target.value)}
                    required
                  />
                </div>

                <div className={styles.formActions}>
                  <button type="submit">Save Voyage</button>

                  <button type="button" onClick={() => setShowForm(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Voyage Filters */}

          <form className={styles.filterContainer} onSubmit={handleFilter}>
            <div className={styles.formGroup}>
              <label>Origin</label>
              <input
                type="text"
                value={filterOrigin}
                onChange={(e) => setFilterOrigin(e.target.value)}
                placeholder="Filter by origin"
              />
            </div>

            <div className={styles.formGroup}>
              <label>Destination</label>
              <input
                type="text"
                value={filterDestination}
                onChange={(e) => setFilterDestination(e.target.value)}
                placeholder="Filter by destination"
              />
            </div>

            <div className={styles.filterActions}>
              <button type="submit">Filter</button>

              <button type="button" onClick={handleClearFilters}>
                Clear
              </button>
            </div>
          </form>

          <div className={styles.tableWrapper}>
            <table>
              <thead>
                <tr>
                  <th>Voyage Number</th>
                  <th>Vessel</th>
                  <th>Origin</th>
                  <th>Destination</th>
                  <th>Departure Date</th>
                  <th>ETA</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6">Loading voyages...</td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan="6">{error}</td>
                  </tr>
                ) : !Array.isArray(voyages) ? (
                  <tr>
                    <td colSpan="6">Invalid voyages data</td>
                  </tr>
                ) : voyages.length === 0 ? (
                  <tr>
                    <td colSpan="6">No voyages found.</td>
                  </tr>
                ) : (
                  voyages.map((voyage) => (
                    <tr key={voyage.id}>
                      <td>{voyage.voyageNumber}</td>
                      <td>{voyage.vessel?.name || "N/A"}</td>
                      <td>{voyage.origin}</td>
                      <td>{voyage.destination}</td>
                      <td>
                        {new Date(voyage.departureDate).toLocaleDateString()}
                      </td>
                      <td>
                        {new Date(
                          voyage.estimatedTimeOfArrival,
                        ).toLocaleDateString()}
                      </td>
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

export default Voyages;
