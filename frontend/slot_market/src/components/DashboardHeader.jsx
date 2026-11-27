import styles from "./DashboardHeader.module.css";
import { useAuth } from "../context/AuthContext";

function DashboardHeader({ title }) {
  const { user } = useAuth();

  return (
    <header className={styles.header}>
      <div>
        <h1>{title}</h1>
      </div>

      <div className={styles.userInfo}>
        <span>{user?.name}</span>
        <small>{user?.role}</small>
      </div>
    </header>
  );
}

export default DashboardHeader;
