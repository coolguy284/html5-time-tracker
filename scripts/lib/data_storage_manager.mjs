import { LOCALSTORAGE_MAIN_STORAGE_KEY } from '../constants.mjs';
import { localStorageReport } from './localstorage_info.mjs';

export class DataStorageManager {
  static getDefaultMediumFormat() {
    return 'LocalStorage';
  }
  
  async getMediumFormat() {
    if (LOCALSTORAGE_MAIN_STORAGE_KEY in localStorage) {
      return 'LocalStorage';
    // } else if (false/* await navigator.storage.getDirectory(OPFS_MAIN_FOLDER) */) { // TODO
    //   return 'OPFS';
    } else {
      return DataStorageManager.getDefaultMediumFormat();
    }
  }
  
  async getDataFormatInMedium() {
    switch (await this.getMediumFormat()) {
      case 'LocalStorage': {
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
    }
  }
  
  async dataIsStored() {
    switch (await this.getMediumFormat()) {
      case 'LocalStorage':
        return LOCALSTORAGE_MAIN_STORAGE_KEY in localStorage;
    }
  }
  
  async getDataAsUtf16() {
    switch (await this.getMediumFormat()) {
      case 'LocalStorage':
        return localStorage[LOCALSTORAGE_MAIN_STORAGE_KEY];
    }
  }
  
  async setDataAsUtf16(text) {
    switch (await this.getMediumFormat()) {
      case 'LocalStorage':
        localStorage[LOCALSTORAGE_MAIN_STORAGE_KEY] = text;
    }
  }
  
  async deleteData() {
    switch (await this.getMediumFormat()) {
      case 'LocalStorage':
        delete localStorage[LOCALSTORAGE_MAIN_STORAGE_KEY];
    }
  }
  
  async getUsedSizeInChars() {
    const textValue = await this.getDataAsUtf16();
    
    switch (await this.getDataFormatInMedium()) {
      case 'text':
        return textValue.length;
      
      case 'utf-8':
        return textValue.length * 2;
      
      case 'binary':
        return null;
      
      case null:
        return null;
    }
  }
  
  async getUsedSizeInBytes() {
    const textValue = await this.getDataAsUtf16();
    
    switch (await this.getDataFormatInMedium()) {
      case 'text':
        return textValue.length * 2;
      
      case 'utf-8':
        return textValue.length * 2;
      
      case 'binary':
        return textValue.length * 2;
      
      case null:
        return null;
    }
  }
  
  async mediumSpaceReport(progressFunc) {
    switch (await this.getMediumFormat()) {
      case 'LocalStorage':
        return await localStorageReport(progressFunc);
      
      case 'OPFS': {
        const storageUsed = await navigator.storage.estimate();
        
        return {
          usedChars: null,
          freeChars: null,
          totalChars: null,
          usedBytes: storageUsed.usage,
          freeBytes: storageUsed.quota - storageUsed.usage,
          totalBytes: storageUsed.quota,
        };
      }
    }
  }
}
