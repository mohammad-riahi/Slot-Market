import styles from "./Sidebar.module.css";
import { useAuth } from "../context/AuthContext";
import { useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";

function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const userRoles = user?.roles || [];

  const isFeederPage = location.pathname.startsWith("/feeder");
  const basePath = isFeederPage ? "/feeder" : "/agent";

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

          {userRoles.includes("FEEDER") && (
            <li
              className={`${styles.menuItem} ${
                location.pathname === "/feeder/voyages" ? styles.active : ""
              }`}
              onClick={() => {
                navigate("/feeder/voyages");
                setIsMenuOpen(false);
              }}
            >
              Voyages
            </li>
          )}

          {userRoles.includes("FEEDER") && (
            <li
              className={`${styles.menuItem} ${
                location.pathname === "/feeder/offers" ? styles.active : ""
              }`}
              onClick={() => {
                navigate("/feeder/offers");
                setIsMenuOpen(false);
              }}
            >
              Slot offer
            </li>
          )}

          {userRoles.includes("LINE_AGENT") && (
            <li
              className={`${styles.menuItem} ${
                location.pathname === "/agent/offers" ? styles.active : ""
              }`}
              onClick={() => {
                navigate("/agent/offers");
                setIsMenuOpen(false);
              }}
            >
              Slot offer
            </li>
          )}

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
          {user?.isCompanyAdmin && (
            <li
              className={`${styles.menuItem} ${
                location.pathname === "/company/users" ? styles.active : ""
              }`}
              onClick={() => {
                navigate("/company/users");
                setIsMenuOpen(false);
              }}
            >
              Manage Users
            </li>
          )}
        </ul>
      </nav>

      <div className={styles.usersection}>
        <div className={styles.userinfo}></div>

        <div className={styles.username}>
          <p>{user?.name}</p>
          <span>{userRoles.join(" / ")}</span>
        </div>

        <div className={styles.logout}>
          <button onClick={logouthandler}>LogOut</button>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
