import React from "react";
import "./App.css";
import FTPConnection from "./components/FTPConnection";
import FileBrowser from "./components/FileBrowser";
import VideoPlayer from "./components/VideoPlayer";
import { useSelector } from "react-redux";

function App() {
  const isConnected = useSelector((state) => state.ftp.isConnected);
  const selectedVideo = useSelector((state) => state.ftp.selectedVideo);

  return (
    <div className="App">
      <header className="App-header">
        <h1>FTP Video Player</h1>
      </header>
      <main className="App-main">
        {!isConnected ? (
          <FTPConnection />
        ) : (
          <div className="App-content">
            <div className="App-sidebar">
              <FileBrowser />
            </div>
            <div className="App-player">
              {selectedVideo ? (
                <VideoPlayer />
              ) : (
                <div className="no-video">
                  <p>Выберите видео файл для воспроизведения</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
