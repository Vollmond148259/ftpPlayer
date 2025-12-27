// Connection actions
export const FTP_CONNECT_REQUEST = "FTP_CONNECT_REQUEST";
export const FTP_CONNECT_SUCCESS = "FTP_CONNECT_SUCCESS";
export const FTP_CONNECT_FAILURE = "FTP_CONNECT_FAILURE";

// List directory actions
export const FTP_LIST_REQUEST = "FTP_LIST_REQUEST";
export const FTP_LIST_SUCCESS = "FTP_LIST_SUCCESS";
export const FTP_LIST_FAILURE = "FTP_LIST_FAILURE";

// Video selection
export const FTP_SELECT_VIDEO = "FTP_SELECT_VIDEO";

// Navigation
export const FTP_NAVIGATE_TO_DIRECTORY = "FTP_NAVIGATE_TO_DIRECTORY";

// Disconnect
export const FTP_DISCONNECT = "FTP_DISCONNECT";

// Action creators
export const connectFTP = (credentials) => ({
  type: FTP_CONNECT_REQUEST,
  payload: credentials,
});

export const connectFTPSuccess = (connection) => ({
  type: FTP_CONNECT_SUCCESS,
  payload: connection,
});

export const connectFTPFailure = (error) => ({
  type: FTP_CONNECT_FAILURE,
  payload: error,
});

export const listDirectory = (path) => ({
  type: FTP_LIST_REQUEST,
  payload: path,
});

export const listDirectorySuccess = (files, path) => ({
  type: FTP_LIST_SUCCESS,
  payload: { files, path },
});

export const listDirectoryFailure = (error) => ({
  type: FTP_LIST_FAILURE,
  payload: error,
});

export const selectVideo = (video) => ({
  type: FTP_SELECT_VIDEO,
  payload: video,
});

export const navigateToDirectory = (path) => ({
  type: FTP_NAVIGATE_TO_DIRECTORY,
  payload: path,
});

export const disconnectFTP = () => ({
  type: FTP_DISCONNECT,
});
