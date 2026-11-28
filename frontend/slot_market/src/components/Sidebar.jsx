import styles from "./Sidebar.module.css";
import { useAuth } from "../context/AuthContext";
import { useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";

function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const basePath = user?.role === "FEEDER" ? "/feeder" : "/agent";

  const logouthandler = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <aside className={`${styles.sidebar} ${isMenuOpen ? styles.open : ""}`}>
      <div className={styles.logo}>SlotMarket</div>
      <button
        className={styles.menuToggle}
        onClick={() => setIsMenuOpen(!isMenuOpen)}
      >
        ☰
      </button>
      <nav className={styles.navmenu}>
        <ul>
          <li
            className={`${styles.menuItem} ${
              location.pathname === basePath ? styles.active : ""
            }`}
            onClick={() => {
              navigate(basePath);
              setIsMenuOpen(false);
            }}
          >
            Overview
          </li>
          {user?.role === "FEEDER" && (
            <li
              className={`${styles.menuItem} ${
                location.pathname === "/feeder/voyages" ? styles.active : ""
              }`}
              onClick={() => {
                (navigate("/feeder/voyages"), setIsMenuOpen(false));
              }}
            >
              Voyages
            </li>
          )}
          <li
            className={`${styles.menuItem} ${
              location.pathname === `${basePath}/offers` ? styles.active : ""
            }`}
            onClick={() => {
              navigate(`${basePath}/offers`);
              setIsMenuOpen(false);
            }}
          >
            Slot offer
          </li>
          <li
            className={`${styles.menuItem} ${
              location.pathname === `${basePath}/bookings` ? styles.active : ""
            }`}
            onClick={() => {
              navigate(`${basePath}/bookings`);
              setIsMenuOpen(false);
            }}
          >
            Bookings
          </li>
        </ul>
      </nav>

      <div className={styles.usersection}>
        <div className={styles.userinfo}></div>
        <div className={styles.username}>
          <p>{user?.name}</p>
          <span>{user?.role}</span>
        </div>
        <div className={styles.logout}>
          <button onClick={logouthandler}>LogOut</button>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
