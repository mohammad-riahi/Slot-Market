import DashboardHeader from "../components/DashboardHeader";
import Sidebar from "../components/Sidebar";
import styles from "./feederdashboard.module.css";
import RecentVoyages from "../components/RecentVoyages";

function FeederDashboard() {
  return (
    <div className={styles.dashboard}>
      <Sidebar />
      <main className={styles.mainContent}>
        <DashboardHeader title={"Overview"} />
        <RecentVoyages />
      </main>
    </div>
  );
}

export default FeederDashboard;
