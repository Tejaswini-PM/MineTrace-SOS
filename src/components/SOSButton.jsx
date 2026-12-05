import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle,
  Loader2
} from "lucide-react";

const API_URL = (
  import.meta.env.VITE_MINETRACE_API || "http://localhost:8000"
).replace(/\/$/, "");

export default function SOSButton() {
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  async function sendSOS() {
    if (status === "sending") return;

    setStatus("sending");
    setMessage("Sending emergency alert...");

    try {
      const response = await fetch(`${API_URL}/api/sos/send`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          worker_id: "WRK-001",
          tunnel_id: "TUN-018",
          message: "Worker has triggered an SOS emergency alert",
          source: "SOS Worker App"
        })
      });

      const responseText = await response.text();
      let data = null;

      try {
        data = responseText ? JSON.parse(responseText) : null;
      } catch {
        throw new Error("Invalid response received from MineTrace.");
      }

      if (!response.ok) {
        throw new Error(data?.detail || "Failed to send SOS alert.");
      }

      if (!data?.success) {
        throw new Error(data?.message || "SOS alert was not confirmed.");
      }

      setStatus("success");
      setMessage("SOS ALERT SENT! MineTrace has received your alert.");

    } catch (error) {
      setStatus("error");
      setMessage(error.message || "Unable to contact MineTrace.");
    }
  }

  return (
    <main className="sos-page">
      <header className="sos-header">
        <div className="header-icon">
          <AlertTriangle size={34} color="#ffb52e" />
        </div>

        <h1>MineTrace SOS</h1>
        <p>Underground Worker Emergency System</p>
      </header>

      <section className="sos-card">
        <h3>IN CASE OF EMERGENCY</h3>

        <button
          className="sos-button"
          onClick={sendSOS}
          disabled={status === "sending"}
        >
          {status === "sending" ? (
            <Loader2 className="spin" size={55} />
          ) : (
            <>
              <span>SOS</span>
              <small>TAP TO ALERT</small>
            </>
          )}
        </button>

        <p className="instruction">
          Press once to notify the MineTrace control room.
        </p>

        {status !== "idle" && (
          <div className={`status ${status}`}>
            {status === "success"
              ? <CheckCircle size={20} />
              : <AlertTriangle size={20} />}
            <span>{message}</span>
          </div>
        )}
      </section>
    </main>
  );
}
