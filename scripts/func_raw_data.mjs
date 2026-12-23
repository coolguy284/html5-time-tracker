import {
  RAW_DATA_CREATE_BTN,
  RAW_DATA_HIDE_DATA,
  RAW_DATA_IMPORT_FROM_FILE_BTN,
  RAW_DATA_IMPORT_FROM_FILE_ENC_CHANGE_BTN,
  RAW_DATA_LOAD_BTN,
  RAW_DATA_LOAD_IN_MEM_DATA_BTN,
  RAW_DATA_SAVE_BTN,
  RAW_DATA_SAVE_IN_MEM_DATA_BTN,
  RAW_DATA_TEXT,
} from './constant_elems.mjs';
import {
  RAW_DATA_HIDDEN_TEXT,
  RAW_DATA_PRETTIFY_LINE_LIMIT,
} from './constants.mjs';
import {
  codePointArrayToUtf16BEString,
  codePointArrayToUtf8Bytes,
  packedUtf16BEToUint8Array,
  uint8ArrayToPackedUtf16BE,
  uint8ArrayToUtf16BE,
  utf16BEStringToCodePointArray,
  utf16BEToUint8Array,
  utf8BytesToCodePointArray,
  utf8BytesToJsString,
} from './lib/binary.mjs';
import { dispatchStorageUpdate } from './func_events.mjs';
import {
  exportDataToFile,
  importDataFromFile,
} from './lib/file_import_export.mjs';
import {
  asyncManager,
  eventManager,
  storageManager,
} from './globals.mjs';
import {
  scrollToBottom,
  scrollToTop,
} from './lib/ui/funcs.mjs';

class RawDataTextHiderAccessor {
  #internalValue = null;
  
  constructor() {
    this.updateHidden();
  }
  
  get() {
    if (RAW_DATA_HIDE_DATA.checked) {
      return this.#internalValue;
    } else {
      return RAW_DATA_TEXT.value;
    }
  }
  
  set(value) {
    if (RAW_DATA_HIDE_DATA.checked) {
      this.#internalValue = value;
    } else {
      RAW_DATA_TEXT.value = value;
    }
  }
  
  updateHidden() {
    if (RAW_DATA_HIDE_DATA.checked) {
      if (this.#internalValue == null) {
        this.#internalValue = RAW_DATA_TEXT.value;
        RAW_DATA_TEXT.value = RAW_DATA_HIDDEN_TEXT;
      }
    } else {
      if (this.#internalValue != null) {
        RAW_DATA_TEXT.value = this.#internalValue;
        this.#internalValue = null;
      }
    }
  }
}

export const rawDataTextValue = new RawDataTextHiderAccessor();

function getRawDataTextValue() {
  if (RAW_DATA_TEXT.style.display == 'none') {
    return null;
  } else {
    const value = rawDataTextValue.get();
    
    if (value.startsWith('binary:\n')) {
      const hexString = value.slice(8);
      
      const bytes = [];
      
      for (let i = 0; i < hexString.length; i += 2) {
        bytes.push(parseInt(hexString.slice(i, i + 2), 16));
      }
      
      return uint8ArrayToPackedUtf16BE(bytes);
    } else if (value.startsWith('utf-8:\n')) {
      const utf8String = value.slice(7);
      
      return uint8ArrayToPackedUtf16BE(codePointArrayToUtf8Bytes(utf16BEStringToCodePointArray(utf8String)));
    } else {
      return value;
    }
  }
}

function getRawDataTextStatus() {
  if (RAW_DATA_TEXT.style.display == 'none') {
    return null;
  } else {
    const value = rawDataTextValue.get();
    
    if (value.startsWith('binary:\n')) {
      return 'binary';
    } else if (value.startsWith('utf-8:\n')) {
      return 'utf-8';
    } else {
      return 'text';
    }
  }
}

function getRawDataTextValueAsUTF8Only() {
  if (RAW_DATA_TEXT.style.display == 'none') {
    throw new Error('rawdata not utf-8');
  } else {
    const value = rawDataTextValue.get();
    
    if (value.startsWith('binary:\n')) {
      throw new Error('rawdata not utf-8');
    } else if (value.startsWith('utf-8:\n')) {
      const utf8String = value.slice(7);
      
      return utf8String;
    } else {
      throw new Error('rawdata not utf-8');
    }
  }
}

function setRawDataTextValue(value) {
  if (value == null) {
    RAW_DATA_TEXT.style.display = 'none';
    
    rawDataTextValue.set('');
  } else {
    if (value[0] == '0' || value[0] == '1') {
      const firstChar = String.fromCharCode(Math.floor(value.charCodeAt(1) / 256));
      
      if (firstChar == '{' || firstChar == '[') {
        rawDataTextValue.set('utf-8:\n' + codePointArrayToUtf16BEString(utf8BytesToCodePointArray(packedUtf16BEToUint8Array(value))));
      } else {
        const bytes = packedUtf16BEToUint8Array(value);
        
        rawDataTextValue.set('binary:\n' + Array.from(bytes).map(x => x.toString(16).padStart(2, '0')).join(''));
      }
    } else {
      rawDataTextValue.set(value);
    }
    
    RAW_DATA_TEXT.style.display = '';
  }
}

function setRawDataTextValueAsUTF8Only(value) {
  if (value == null) {
    throw new Error('value not text');
  } else {
    rawDataTextValue.set('utf-8:\n' + value);
  }
}

export const rawDataSave = asyncManager.wrapAsyncFunctionWithButton(
  'rawDataSave',
  RAW_DATA_SAVE_BTN,
  async () => {
    const textValue = getRawDataTextValue();
    
    if (textValue != null) {
      await storageManager.setDataAsUtf16(textValue);
      dispatchStorageUpdate();
    }
  }
);

export const rawDataLoad = asyncManager.wrapAsyncFunctionWithButton(
  'rawDataLoad',
  RAW_DATA_LOAD_BTN,
  async () => {
    if (!(await storageManager.dataIsStored())) {
      setRawDataTextValue(null);
    } else {
      setRawDataTextValue(await storageManager.getDataAsUtf16());
    }
  }
);

export const rawDataCreate = asyncManager.wrapAsyncFunctionWithButton(
  'rawDataCreate',
  RAW_DATA_CREATE_BTN,
  async () => {
    if (!(await storageManager.dataIsStored())) {
      await storageManager.setDataAsUtf16('');
      rawDataLoad();
      dispatchStorageUpdate();
    }
  }
);

export function rawDataDelete() {
  if (!confirm('Are you sure?')) return;
  
  storageManager.deleteData();
  rawDataLoad();
  dispatchStorageUpdate();
}

export function rawDataExportToFile() {
  const textValue = getRawDataTextValue();
  
  if (textValue != null) {
    let resultUint8Array;
    
    switch (getRawDataTextStatus()) {
      case 'text':
        resultUint8Array = utf16BEToUint8Array(textValue);
        break;
      
      case 'utf-8':
      case 'binary':
        resultUint8Array = packedUtf16BEToUint8Array(textValue);
        break;
    }
    
    exportDataToFile(resultUint8Array, 'archive.txt');
  }
}

export function rawDataExportToFileUTF16BEToUTF8() {
  const textValue = getRawDataTextValue();
  
  if (textValue != null) {
    switch (getRawDataTextStatus()) {
      case 'text':
        exportDataToFile(textValue, 'archive.txt');
        break;
      
      case 'utf-8':
      case 'binary':
        alert('Error: data must be of type text (utf-16 BE)');
        break;
    }
  }
}

export const rawDataImportFromFile = asyncManager.wrapAsyncFunctionWithButton(
  'rawDataImportFromFile',
  [RAW_DATA_IMPORT_FROM_FILE_BTN, RAW_DATA_IMPORT_FROM_FILE_ENC_CHANGE_BTN],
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
    
    setRawDataTextValue(textValue);
  }
);

export const rawDataImportFromFileUTF8ToUTF16BE = asyncManager.wrapAsyncFunctionWithButton(
  'rawDataImportFromFileUTF8ToUTF16BE',
  [RAW_DATA_IMPORT_FROM_FILE_BTN, RAW_DATA_IMPORT_FROM_FILE_ENC_CHANGE_BTN],
  async () => {
    const fileArr = await importDataFromFile();
    
    if (fileArr == null) return;
    
    if (fileArr[0] == '{'.charCodeAt(0) || fileArr[0] == '['.charCodeAt(0)) {
      // utf8 encoded file
      const textValue = utf8BytesToJsString(fileArr);
      setRawDataTextValue(textValue);
    } else {
      alert('Error: input file must be utf-8');
    }
  }
);

export function prettifyJson(jsonValue, depth) {
  if (depth == null) depth = 0;
  
  let json;
  
  if (typeof jsonValue == 'string') {
    if (jsonValue.startsWith('+')) {
      json = jsonValue.slice(1);
    } else {
      try {
        json = JSON.parse(jsonValue);
      } catch {
        alert('Error: raw data not json');
        throw new Error('raw data not json');
      }
    }
  } else {
    json = jsonValue;
  }
  
  const newJsonString = JSON.stringify(json);
  
  if (newJsonString.length > RAW_DATA_PRETTIFY_LINE_LIMIT) {
    if (Array.isArray(json)) {
      return '[\n' +
        json.map(x => '  '.repeat(depth + 1) + prettifyJson(typeof x == 'string' ? '+' + x : x, depth + 1)).join(',\n') +
        '\n' + '  '.repeat(depth) + ']';
    } else if (typeof json == 'object') {
      return '{\n' +
        Object.entries(json).map(([k, v]) => '  '.repeat(depth + 1) + `${JSON.stringify(k)}: ${prettifyJson(typeof v == 'string' ? '+' + v : v, depth + 1)}`).join(',\n') +
        '\n' + '  '.repeat(depth) + '}';
    } else {
      return newJsonString;
    }
  } else {
    return newJsonString;
  }
}

export function rawDataPrettify() {
  try {
    switch (getRawDataTextStatus()) {
      case null:
        alert('Error: raw data nonexistent');
        break;
      
      case 'text': {
        let json;
        
        try {
          json = JSON.parse(getRawDataTextValue());
        } catch {
          alert('Error: raw data not json');
          return;
        }
        
        setRawDataTextValue(prettifyJson(json));
        break;
      }
      
      case 'utf-8': {
        let json;
        
        try {
          json = JSON.parse(getRawDataTextValueAsUTF8Only());
        } catch {
          alert('Error: raw data not json');
          return;
        }
        
        setRawDataTextValueAsUTF8Only(prettifyJson(json));
        break;
      }
      
      case 'binary':
        alert('Error: raw data is binary');
        break;
    }
  } catch (e) {
    alert(e.toString());
  }
}

export function rawDataCondensify() {
  try {
    switch (getRawDataTextStatus()) {
      case null:
        alert('Error: raw data nonexistent');
        break;
      
      case 'text': {
        let json;
        
        try {
          json = JSON.parse(getRawDataTextValue());
        } catch {
          alert('Error: raw data not json');
          return;
        }
        
        setRawDataTextValue(JSON.stringify(json));
        break;
      }
      
      case 'utf-8': {
        let json;
        
        try {
          json = JSON.parse(getRawDataTextValueAsUTF8Only());
        } catch {
          alert('Error: raw data not json');
          return;
        }
        
        setRawDataTextValueAsUTF8Only(JSON.stringify(json));
        break;
      }
      
      case 'binary':
        alert('Error: raw data is binary');
        break;
    }
  } catch (e) {
    alert(e.toString());
  }
}

export function rawDataValidate() {
  try {
    switch (getRawDataTextStatus()) {
      case null:
        alert('Error: raw data nonexistent');
        break;
      
      case 'text':
        try {
          JSON.parse(getRawDataTextValue());
          alert('Raw data json validation passed');
        } catch {
          alert('Error: raw data not json');
        }
        break;
      
      case 'utf-8':
        try {
          JSON.parse(getRawDataTextValueAsUTF8Only());
          alert('Raw data json validation passed');
        } catch {
          alert('Error: raw data not json (utf-8)');
        }
        break;
      
      case 'binary':
        alert('Error: raw data is binary');
        break;
    }
  } catch (e) {
    alert(e.toString());
  }
}

export function rawDataScrollToTop() {
  scrollToTop(RAW_DATA_TEXT);
}

export function rawDataScrollToBottom() {
  scrollToBottom(RAW_DATA_TEXT);
}

export const rawDataSaveInMemoryData = asyncManager.wrapAsyncFunctionWithButton(
  'rawDataSaveInMemoryData',
  RAW_DATA_SAVE_IN_MEM_DATA_BTN,
  async () => {
    await eventManager.saveOrCreateNew();
  }
);

export const rawDataLoadInMemoryData = asyncManager.wrapAsyncFunctionWithButton(
  'rawDataLoadInMemoryData',
  RAW_DATA_LOAD_IN_MEM_DATA_BTN,
  async () => {
    await eventManager.loadFromMediumOrFillWithDefault();
  }
);
