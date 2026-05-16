import { useState } from "react";
import { api } from "../api/client.js";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const token = new URLSearchParams(window.location.search).get("token");

  async function submit(event) {
    event.preventDefault();
    try {
      const data = await api("/auth/reset-password", { method: "POST", body: JSON.stringify({ token, password }) });
      setMessage(data.message);
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <form onSubmit={submit} className="form-card compact">
      <label>New password<input type="password" minLength="8" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
      <button className="primary">Update password</button>
      {message && <p className="message">{message}</p>}
    </form>
  );
}
