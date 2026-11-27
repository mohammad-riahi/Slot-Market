import styles from "./RecentVoyages.module.css";
import { useEffect, useState } from "react";
import api from "../services/api";

function RecentVoyages() {
  const [voyages, setVoyages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const getVoyages = async () => {
      try {
        const response = await api.get("/voyages");
        console.log("API Response:", response.data);
        console.log("Voyages Data:", response.data.data);
        setVoyages(response.data.data);
      } catch (error) {
        console.error("Error fetching voyages:", error);
        setError("Failed to load voyages.");
      } finally {
        setLoading(false);
      }
    };
    getVoyages();
  }, []);

  if (loading) {
    return <p>Loading voyages...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  if (!Array.isArray(voyages)) {
    return <p>Invalid voyages data</p>;
  }

  return (
    <section className={styles.container}>
      <h2>Recent Voyages</h2>

      {voyages.length === 0 ? (
        <p>No voyages found.</p>
      ) : (
        <div className={styles.tableWrapper}>
          <table>
            <thead>
              <tr>
                <th>Voyage Number</th>
                <th>Vessel</th>
                <th>Origin</th>
                <th>Destination</th>
                <th>Departure</th>
                <th>ETA</th>
              </tr>
            </thead>

            <tbody>
              {voyages.map((voyage) => (
                <tr key={voyage.id}>
                  <td>{voyage.voyageNumber}</td>
                  <td>{voyage.vessel?.name || "N/A"}</td>
                  <td>{voyage.origin}</td>
                  <td>{voyage.destination}</td>
                  <td>{new Date(voyage.departureDate).toLocaleDateString()}</td>
                  <td>
                    {new Date(
                      voyage.estimatedTimeOfArrival,
                    ).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default RecentVoyages;
