import {
  packedUtf16BEToUint8Array,
  utf16BEToUint8Array,
} from './lib/binary.mjs';
import {
  DELETE_ALL_DATA_BTN,
  EXPORT_DATA_BTN,
  IMPORT_DATA_BTN,
} from './constant_elems.mjs';
import { dispatchStorageUpdate } from './func_events.mjs';
import {
  asyncManager,
  eventManager,
  storageManager,
} from './globals.mjs';
import {
  utf8BytesToJsString,
  uint8ArrayToPackedUtf16BE,
  uint8ArrayToUtf16BE,
} from './lib/binary.mjs';
import {
  exportDataToFile,
  importDataFromFile,
} from './lib/file_import_export.mjs';

export const settingsExportData = asyncManager.wrapAsyncFunctionWithButton(
  'settingsExportData',
  [EXPORT_DATA_BTN],
  async () => {
    const textValue = await storageManager.getDataAsUtf16();
    
    if (textValue != null) {
      let resultUint8Array;
      
      if (textValue[0] == '0' || textValue[0] == '1') {
        resultUint8Array = packedUtf16BEToUint8Array(textValue);
      } else {
        resultUint8Array = utf16BEToUint8Array(textValue);
      }
      
      exportDataToFile(resultUint8Array, 'archive.txt');
    }
  }
);

export const settingsImportData = asyncManager.wrapAsyncFunctionWithButton(
  'settingsImportData',
  [IMPORT_DATA_BTN],
  async () => {
    const fileArr = await importDataFromFile();
    
    if (fileArr == null) return;
    
    let textValue;
    
    if (fileArr[0] == 0 && (fileArr[1] == '{'.charCodeAt(0) || fileArr[1] == '['.charCodeAt(0))) {
      // utf16be encoded file; mode "text"
      textValue = uint8ArrayToUtf16BE(fileArr);
    } else {
      // utf8 / binary encoded file
      textValue = uint8ArrayToPackedUtf16BE(fileArr);
    }
    
    await storageManager.setDataAsUtf16(textValue);
    dispatchStorageUpdate();
  }
);

export const settingsDeleteAllData = asyncManager.wrapAsyncFunctionWithButton(
  'settingsDeleteAllData',
  DELETE_ALL_DATA_BTN,
  async () => {
    if (!confirm('Are you sure?')) return;
    
    await eventManager.resetData();
  }
);
