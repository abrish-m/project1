import { useState } from "react";
import axios from "axios";
import FingerprintJS from "@fingerprintjs/fingerprintjs";
import "./App.css";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Load FingerprintJS
    const fpPromise = FingerprintJS.load();
    const fp = await fpPromise;
    const result = await fp.get();

    const canvas_hash = result.visitorId;

    console.log("Email:", email);
    console.log("Password:", password);
    console.log("Fingerprint:", canvas_hash);

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/login",
        {
          email,
          password,
          canvas_hash,
        }
      );

      alert(response.data.message);

    } catch (error) {

      if (error.response) {
        alert(error.response.data.message);
      } else {
        alert("Backend not reachable");
      }

    }
  };

  return (
    <div className="container">

      <h2>Login</h2>

      <form onSubmit={handleSubmit}>

        <div className="input-group">

          <label>Email</label>

          <input
            type="email"
            placeholder="Enter Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

        </div>

        <div className="input-group">

          <label>Password</label>

          <input
            type="password"
            placeholder="Enter Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

        </div>

        <button type="submit">
          Login
        </button>

      </form>

    </div>
  );
}

export default App;