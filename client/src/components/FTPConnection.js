import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { connectFTP, disconnectFTP } from "../store/actions/ftpActions";
import "./FTPConnection.css";

const FTPConnection = () => {
  const dispatch = useDispatch();
  const { isConnecting, error } = useSelector((state) => state.ftp);

  const [formData, setFormData] = useState({
    host: "",
    port: "21",
    user: "",
    password: "",
    secure: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(connectFTP(formData));
  };

  return (
    <div className="ftp-connection">
      <div className="connection-form-container">
        <h2>Подключение к FTP серверу</h2>
        <form onSubmit={handleSubmit} className="connection-form">
          <div className="form-group">
            <label htmlFor="host">Host (адрес сервера):</label>
            <input
              type="text"
              id="host"
              name="host"
              value={formData.host}
              onChange={handleChange}
              required
              placeholder="ftp.example.com"
            />
          </div>

          <div className="form-group">
            <label htmlFor="port">Port:</label>
            <input
              type="number"
              id="port"
              name="port"
              value={formData.port}
              onChange={handleChange}
              required
              placeholder="21"
            />
          </div>

          <div className="form-group">
            <label htmlFor="user">Username:</label>
            <input
              type="text"
              id="user"
              name="user"
              value={formData.user}
              onChange={handleChange}
              required
              placeholder="username"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password:</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="password"
            />
          </div>

          <div className="form-group checkbox-group">
            <label htmlFor="secure">
              <input
                type="checkbox"
                id="secure"
                name="secure"
                checked={formData.secure}
                onChange={handleChange}
              />
              Использовать FTPS (безопасное соединение)
            </label>
          </div>

          {error && <div className="error-message">{error}</div>}

          <button
            type="submit"
            className="connect-button"
            disabled={isConnecting}>
            {isConnecting ? "Подключение..." : "Подключиться"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default FTPConnection;
