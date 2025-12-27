import {
  FTP_CONNECT_REQUEST,
  FTP_CONNECT_SUCCESS,
  FTP_CONNECT_FAILURE,
  FTP_LIST_REQUEST,
  FTP_LIST_SUCCESS,
  FTP_LIST_FAILURE,
  FTP_SELECT_VIDEO,
  FTP_NAVIGATE_TO_DIRECTORY,
  FTP_DISCONNECT,
} from "../actions/ftpActions";

const initialState = {
  isConnected: false,
  isConnecting: false,
  isLoading: false,
  connection: null,
  files: [],
  currentPath: "/",
  selectedVideo: null,
  error: null,
};

const ftpReducer = (state = initialState, action) => {
  switch (action.type) {
    case FTP_CONNECT_REQUEST:
      return {
        ...state,
        isConnecting: true,
        error: null,
      };

    case FTP_CONNECT_SUCCESS:
      return {
        ...state,
        isConnecting: false,
        isConnected: true,
        connection: action.payload,
        error: null,
      };

    case FTP_CONNECT_FAILURE:
      return {
        ...state,
        isConnecting: false,
        isConnected: false,
        error: action.payload,
      };

    case FTP_LIST_REQUEST:
      return {
        ...state,
        isLoading: true,
        error: null,
      };

    case FTP_LIST_SUCCESS:
      return {
        ...state,
        isLoading: false,
        files: action.payload.files,
        currentPath: action.payload.path,
        error: null,
      };

    case FTP_LIST_FAILURE:
      return {
        ...state,
        isLoading: false,
        error: action.payload,
      };

    case FTP_SELECT_VIDEO:
      return {
        ...state,
        selectedVideo: action.payload,
      };

    case FTP_NAVIGATE_TO_DIRECTORY:
      return {
        ...state,
        currentPath: action.payload,
        selectedVideo: null,
      };

    case FTP_DISCONNECT:
      return {
        ...initialState,
      };

    default:
      return state;
  }
};

export default ftpReducer;
