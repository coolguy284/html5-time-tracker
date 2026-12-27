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
    const resultUint8Array = await eventManager.exportAsUint8Array();
    
    exportDataToFile(resultUint8Array, 'archive.txt');
  }
);

export const settingsImportData = asyncManager.wrapAsyncFunctionWithButton(
  'settingsImportData',
  [IMPORT_DATA_BTN],
  async () => {
    const fileUint8Array = await importDataFromFile();
    
    if (fileUint8Array == null) return;
    
    await eventManager.importFromUint8Array(fileUint8Array);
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
