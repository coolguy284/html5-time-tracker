import { LOCALSTORAGE_MAIN_STORAGE_KEY } from '../constants.mjs';
import { localStorageReport } from './localstorage_info.mjs';

export function getLocalStorageDataOld() {
  return localStorage[LOCALSTORAGE_MAIN_STORAGE_KEY];
}

export function deleteLocalStorageDataOld() {
  delete localStorage[LOCALSTORAGE_MAIN_STORAGE_KEY];
}

export function localStorageDataOldPresent() {
  return LOCALSTORAGE_MAIN_STORAGE_KEY in localStorage;
}

// TODO: fixup stuff below this:

function getDataFormatInMedium() {
  const dataString = await this.getDataAsUtf16();
  
  if (dataString == null) {
    return null;
  } else if (dataString[0] == '0' || dataString[0] == '1') {
    const firstChar = String.fromCharCode(Math.floor(dataString.charCodeAt(1) / 256));
    
    if (firstChar == '[' || firstChar == '{') {
      return 'utf-8';
    } else {
      return 'binary';
    }
  } else {
    return 'text';
  }
}
