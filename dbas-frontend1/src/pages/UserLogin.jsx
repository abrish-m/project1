import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function UserLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [canvasHash, setCanvasHash] = useState("");
  const [deviceId, setDeviceId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [deviceLoading, setDeviceLoading] = useState(true);

  const navigate = useNavigate();

  /*
   * Listen for the device ID returned by the
   * Chrome extension.
   */
  useEffect(() => {
    const handleDeviceResponse = (event) => {
      const data = event.detail;

      console.log(
        "React received device response:",
        data
      );

      if (
        data &&
        data.success &&
        data.mac_address
      ) {
        setDeviceId(data.mac_address);
        setDeviceLoading(false);

        console.log(
          "DBAS device ID:",
          data.mac_address
        );
      } else {
        setDeviceLoading(false);

        setError(
          data?.error ||
            "Unable to obtain device identity."
        );
      }
    };

    window.addEventListener(
      "DBAS_DEVICE_ID_RESPONSE",
      handleDeviceResponse
    );

    /*
     * Ask the extension for the device ID.
     */
    window.dispatchEvent(
      new Event("DBAS_GET_DEVICE_ID")
    );

    return () => {
      window.removeEventListener(
        "DBAS_DEVICE_ID_RESPONSE",
        handleDeviceResponse
      );
    };
  }, []);

  async function handleLogin(e) {
    e.preventDefault();

    setMessage("");
    setError("");

    /*
     * Do not allow login until the extension
     * has provided the device identity.
     */
    if (!deviceId) {
      setError(
        "Device identity could not be detected. Please make sure the DBAS extension is enabled."
      );

      return;
    }

    /*
     * Temporary canvas fingerprint.
     *
     * We will replace this with the real
     * canvas fingerprint later.
     */
    const currentCanvasHash =
      canvasHash || "test-canvas-hash";

    try {
      const response = await fetch(
        "http://192.168.29.247:8000/login",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            email: email,
            password: password,
            canvas_hash: currentCanvasHash,
            device_id: deviceId,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
            data.message ||
            "Login failed"
        );
      }

      setMessage(data.message);

      /*
       * Redirect only after successful login.
       */
      if (
        data.message &&
        data.message
          .toLowerCase()
          .includes("successful")
      ) {
        setTimeout(() => {
          navigate("/dashboard");
        }, 1000);
      }
    } catch (error) {
      console.error("Login error:", error);
      setError(error.message);
    }
  }

  return (
    <div>
      <h1>DBAS User Login</h1>

      <p>
        Device status:{" "}
        {deviceLoading
          ? "Detecting device..."
          : deviceId
          ? "Device detected"
          : "Device not detected"}
      </p>

      <form onSubmit={handleLogin}>
        <div>
          <label>Email</label>
          <br />

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            required
          />
        </div>

        <br />

        <div>
          <label>Password</label>
          <br />

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            required
          />
        </div>

        <br />

        <button
          type="submit"
          disabled={
            deviceLoading || !deviceId
          }
        >
          {deviceLoading
            ? "Detecting Device..."
            : "Login"}
        </button>
      </form>

      {message && (
        <p style={{ color: "green" }}>
          {message}
        </p>
      )}

      {error && (
        <p style={{ color: "red" }}>
          {error}
        </p>
      )}
    </div>
  );
}

export default UserLogin;