import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";

export default function OAuthCallback() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();
  const [message, setMessage] = useState("Completing Google sign-in...");

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(location.search);
    const token = params.get("token");

    if (!token) {
      setMessage("Google sign-in failed. Please try again.");
      navigate("/login", { replace: true, state: { message: "Google sign-in failed." } });
      return undefined;
    }

    (async () => {
      try {
        const response = await axios.get("/api/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!active) return;
        login({ token, user: response.data.user });
        navigate("/dashboard", { replace: true });
      } catch {
        if (!active) return;
        setMessage("Google sign-in failed. Please try again.");
        navigate("/login", { replace: true, state: { message: "Google sign-in failed." } });
      }
    })();

    return () => {
      active = false;
    };
  }, [location.search, login, navigate]);

  return <div className="mx-auto max-w-md py-16 text-center">{message}</div>;
}
