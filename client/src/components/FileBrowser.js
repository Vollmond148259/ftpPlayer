import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  listDirectory,
  selectVideo,
  navigateToDirectory,
  disconnectFTP,
} from "../store/actions/ftpActions";
import "./FileBrowser.css";

const FileBrowser = () => {
  const dispatch = useDispatch();
  const { files, currentPath, isLoading, connection } = useSelector(
    (state) => state.ftp
  );

  useEffect(() => {
    if (connection) {
      dispatch(listDirectory(currentPath));
    }
  }, [dispatch, currentPath, connection]);

  const handleFileClick = (file) => {
    if (file.type === "directory") {
      dispatch(navigateToDirectory(file.path));
    } else {
      // Check if it's a video file
      const videoExtensions = [
        ".mp4",
        ".avi",
        ".mov",
        ".mkv",
        ".webm",
        ".flv",
        ".wmv",
        ".m4v",
      ];
      const isVideo = videoExtensions.some((ext) =>
        file.name.toLowerCase().endsWith(ext)
      );

      if (isVideo) {
        dispatch(
          selectVideo({
            ...file,
            fullPath: file.path,
          })
        );
      }
    }
  };

  const handleBack = () => {
    if (currentPath !== "/") {
      const parentPath = currentPath.split("/").slice(0, -1).join("/") || "/";
      dispatch(navigateToDirectory(parentPath));
    }
  };

  const handleDisconnect = () => {
    dispatch(disconnectFTP());
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return "-";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + " KB";
    if (bytes < 1024 * 1024 * 1024)
      return (bytes / (1024 * 1024)).toFixed(2) + " MB";
    return (bytes / (1024 * 1024 * 1024)).toFixed(2) + " GB";
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("ru-RU", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateString;
    }
  };

  return (
    <div className="file-browser">
      <div className="file-browser-header">
        <div className="path-info">
          <button
            className="back-button"
            onClick={handleBack}
            disabled={currentPath === "/" || isLoading}>
            ← Назад
          </button>
          <span className="current-path">{currentPath}</span>
        </div>
        <button className="disconnect-button" onClick={handleDisconnect}>
          Отключиться
        </button>
      </div>

      <div className="file-list">
        {isLoading ? (
          <div className="loading">Загрузка...</div>
        ) : files.length === 0 ? (
          <div className="empty">Папка пуста</div>
        ) : (
          files.map((file, index) => (
            <div
              key={index}
              className={`file-item ${file.type}`}
              onClick={() => handleFileClick(file)}>
              <div className="file-icon">
                {file.type === "directory" ? "📁" : "📄"}
              </div>
              <div className="file-info">
                <div className="file-name">{file.name}</div>
                <div className="file-meta">
                  {file.type === "file" && (
                    <span className="file-size">
                      {formatFileSize(file.size)}
                    </span>
                  )}
                  <span className="file-date">{formatDate(file.date)}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default FileBrowser;
