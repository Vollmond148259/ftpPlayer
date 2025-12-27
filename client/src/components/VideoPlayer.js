import React from "react";
import { useSelector } from "react-redux";
import "./VideoPlayer.css";

const VideoPlayer = () => {
  const { selectedVideo, connection } = useSelector((state) => state.ftp);

  if (!selectedVideo || !connection) {
    return null;
  }

  // Create video URL with query parameters for streaming
  const getVideoUrl = () => {
    const baseUrl =
      process.env.REACT_APP_API_URL || "http://localhost:5001/api";
    const params = new URLSearchParams({
      host: connection.host,
      port: connection.port || "21",
      user: connection.user,
      password: connection.password,
      secure: connection.secure ? "true" : "false",
      path: selectedVideo.fullPath || selectedVideo.path,
    });

    return `${baseUrl}/video/stream?${params.toString()}`;
  };

  const videoUrl = getVideoUrl();

  // Determine MIME type based on file extension
  const getVideoType = (filename) => {
    const ext = filename.toLowerCase().split(".").pop();
    const types = {
      mp4: "video/mp4",
      m4v: "video/mp4",
      avi: "video/x-msvideo",
      mov: "video/quicktime",
      mkv: "video/x-matroska",
      webm: "video/webm",
      flv: "video/x-flv",
      wmv: "video/x-ms-wmv",
    };
    return types[ext] || "video/mp4";
  };

  const videoType = getVideoType(selectedVideo.name);

  return (
    <div className="video-player">
      <div className="video-player-header">
        <h3>{selectedVideo.name}</h3>
        {selectedVideo.size && (
          <span className="video-size">
            {(selectedVideo.size / (1024 * 1024)).toFixed(2)} MB
          </span>
        )}
      </div>
      <div className="video-container">
        <video
          key={videoUrl}
          controls
          autoPlay
          className="video-element"
          preload="metadata">
          <source src={videoUrl} type={videoType} />
          Ваш браузер не поддерживает воспроизведение видео.
        </video>
      </div>
    </div>
  );
};

export default VideoPlayer;
