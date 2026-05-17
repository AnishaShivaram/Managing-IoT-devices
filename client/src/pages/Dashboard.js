import { useEffect, useState } from "react";
import QRScanner from "../components/QRScanner";
import "./Dashboard.css";

function Dashboard() {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  //new state->add device
  const [name, setName] = useState("");
  const [deviceId, setDeviceId] = useState("");
  //add scanlock
  const [scanned, setScanned] = useState(false);

  // 🔐 CHECK LOGIN FIRST
  const checkLogin = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/auth/profile", {
        credentials: "include",
      });

      if (!res.ok) {
        window.location.href = "/";
        return;
      }

      return true;
    } catch (err) {
      window.location.href = "/";
    }
  };

  // 📟 FETCH DEVICES
  const fetchDevices = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/device", {
        credentials: "include",
      });

      if (!res.ok) {
        window.location.href = "/";
        return;
      }

      const data = await res.json();
      setDevices(data);
    } catch (err) {
      alert("Error fetching devices");
    }
  };

  // 🔘 TOGGLE DEVICE
  const toggleDevice = async (deviceId) => {
    try {
      await fetch("http://localhost:5000/api/device/toggle", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ deviceId }),
        credentials: "include",
      });

      fetchDevices();
    } catch (err) {
      alert("Error toggling device");
    }
  };

  //Delete Device
  const deleteDevice = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/device/delete/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      fetchDevices(); // refresh list
    } catch (err) {
      alert("Error deleting device");
    }
  };

  //Device
  const addDevice = async () => {
    if (!name || !deviceId) return alert("Fill all fields");

    try {
      const res = await fetch("http://localhost:5000/api/device/add", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, deviceId }),
        credentials: "include",
      });

      const data = await res.json();
      alert(data.message || "Device added");

      setName("");
      setDeviceId("");
      fetchDevices();
    } catch (err) {
      alert("Error adding device");
    }
  };

  //Handlescan
  const handleScan = async (data) => {
    if (scanned) return; // prevent multiple scans

    setScanned(true);

    try {
      const parsed = JSON.parse(data);

      setName(parsed.name);
      setDeviceId(parsed.deviceId);

      await fetch("http://localhost:5000/api/device/add", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(parsed),
        credentials: "include",
      });

      alert("Device added via QR ✅");
      fetchDevices();
    } catch (err) {
      alert("Invalid QR format");
    }
    setTimeout(() => setScanned(false), 3000);
  };

  // 🚀 ON LOAD
  useEffect(() => {
    const init = async () => {
      const ok = await checkLogin();
      if (ok) {
        await fetchDevices();
        setLoading(false);
      }
    };

    init();
  }, []);

  if (loading) {
    return <h3>Loading dashboard...</h3>;
  }

  return (
    <div className="container">
      {/*Logout button*/}
      <button
        style={{ float: "right" }}
        onClick={async () => {
          await fetch("http://localhost:5000/api/auth/logout", {
            method: "POST",
            credentials: "include",
          });
          window.location.href = "/";
        }}
      >
        Logout
      </button>
      <h2 className="title">IoT Dashboard 🔌</h2>

      {/* QR Scanner */}
      <div className="section">
        <h3>Scan Device QR</h3>
        {!scanned && <QRScanner onScan={handleScan} />}
      </div>

      {/* Add Device */}
      <div className="section">
        <h3>Add Device</h3>

        <input
          placeholder="Device Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          placeholder="Device ID"
          value={deviceId}
          onChange={(e) => setDeviceId(e.target.value)}
        />

        <button className="add-btn" onClick={addDevice}>
          Add Device
        </button>
      </div>

      {/* Device List */}
      <div className="section">
        <h3>Your Devices</h3>

        {devices.length === 0 ? (
          <p style={{ textAlign: "center", color: "#777" }}>
            No devices added yet 📭
          </p>
        ) : (
          devices.map((device) => (
            <div className="device-card" key={device._id}>
              <span className="device-name">{device.name}</span>

              <button
                className={device.status ? "toggle-on" : "toggle-off"}
                onClick={() => toggleDevice(device.deviceId)}
              >
                {device.status ? "ON 🟢" : "OFF 🔴"}
              </button>
              <button
                className="delete-btn"
                onClick={() => deleteDevice(device._id)}
              >
                ❌
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Dashboard;
