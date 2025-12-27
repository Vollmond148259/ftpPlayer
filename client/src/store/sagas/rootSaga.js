import { all } from "redux-saga/effects";
import ftpSaga from "./ftpSaga";

export default function* rootSaga() {
  yield all([ftpSaga()]);
}
