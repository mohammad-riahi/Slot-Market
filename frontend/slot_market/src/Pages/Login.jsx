import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import styles from "./Login.module.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const { login } = useAuth();

  const submitHandler = async (event) => {
    event.preventDefault();
    setError("");

    try {
      const response = await api.post("/auth/login", {
        email,
        password,
      });

      const { user, token } = response.data.data;

      login(user, token);

      if (user.roles.includes("FEEDER")) {
        navigate("/feeder", { replace: true });
      } else if (user.roles.includes("LINE_AGENT")) {
        navigate("/agent", { replace: true });
      }
    } catch (error) {
      setError(
        error.response?.data?.message || "Login failed. Please try again.",
      );
    }
  };

  return (
    <div className={styles.container}>
      <form className={styles.form} onSubmit={submitHandler}>
        {error && <p className={styles.errorMessage}>{error}</p>}

        <input
          className={styles.emailInput}
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />

        <input
          className={styles.passwordInput}
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />

        <button className={styles.loginButton} type="submit">
          Login
        </button>
      </form>
    </div>
  );
}

export default Login;
