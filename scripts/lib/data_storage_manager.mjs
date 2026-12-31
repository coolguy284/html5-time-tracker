import { LOCALSTORAGE_MAIN_STORAGE_KEY } from '../constants.mjs';

export function getLocalStorageDataOld() {
  return localStorage[LOCALSTORAGE_MAIN_STORAGE_KEY];
}

export function deleteLocalStorageDataOld() {
  delete localStorage[LOCALSTORAGE_MAIN_STORAGE_KEY];
}

export function localStorageDataOldPresent() {
  return LOCALSTORAGE_MAIN_STORAGE_KEY in localStorage;
}
