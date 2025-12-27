import { call, put, takeEvery, select } from "redux-saga/effects";
import axios from "axios";
import {
  FTP_CONNECT_REQUEST,
  FTP_LIST_REQUEST,
  connectFTPSuccess,
  connectFTPFailure,
  listDirectorySuccess,
  listDirectoryFailure,
} from "../actions/ftpActions";

const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5001/api";

// Helper function to get connection credentials from state
function* getConnectionCredentials() {
  const state = yield select();
  return state.ftp.connection;
}

// Connect to FTP server
function* connectToFTP(action) {
  try {
    const credentials = action.payload;
    const response = yield call(
      axios.post,
      `${API_BASE_URL}/ftp/connect`,
      credentials
    );

    yield put(
      connectFTPSuccess({
        ...credentials,
        ...response.data,
      })
    );

    // Automatically list root directory after connection
    yield put({ type: FTP_LIST_REQUEST, payload: "/" });
  } catch (error) {
    yield put(
      connectFTPFailure(
        error.response?.data?.error ||
          error.message ||
          "Failed to connect to FTP server"
      )
    );
  }
}

// List directory contents
function* listDirectory(action) {
  try {
    const credentials = yield getConnectionCredentials();
    const path = action.payload || "/";

    const response = yield call(axios.post, `${API_BASE_URL}/ftp/list`, {
      ...credentials,
      path,
    });

    yield put(listDirectorySuccess(response.data.files, response.data.path));
  } catch (error) {
    yield put(
      listDirectoryFailure(
        error.response?.data?.error ||
          error.message ||
          "Failed to list directory"
      )
    );
  }
}

// Root saga
export default function* ftpSaga() {
  yield takeEvery(FTP_CONNECT_REQUEST, connectToFTP);
  yield takeEvery(FTP_LIST_REQUEST, listDirectory);
}
