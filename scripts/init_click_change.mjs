import {
  ALL_STORAGE_RECALCULATE_MAX_BTN,
  ALL_STORAGE_REFRESH_VIEW_BTN,
  BOTH_PURGES_BTN,
  BUTTON_DEVELOPER_MODE,
  CHARTS_DIV_BTN,
  DATA_DIV_BTN,
  DATA_EVENTS_SHOWN,
  DATA_EVENTS_SHOWN_CUSTOM,
  DATA_SECTION_SHOW_BACKTEMPORAL,
  DATA_SECTION_SHOW_DUPLICATES,
  DATA_SECTION_SHOW_REMOVED,
  DELETE_ALL_DATA_BTN,
  DUPLICATE_EVT_BACKWARDS_BTN,
  EDIT_DIV_BTN,
  EDIT_SCROLL_TO_BOTTOM_BTN,
  EDIT_SCROLL_TO_TOP_BTN,
  EDIT_SHOW_EVENTS,
  EDIT_SHOW_OTHER_DATA,
  EVENT_MAPPINGS_SELECT,
  EVENTS_DIV_BTN,
  EVENTS_SHOWN,
  EVENTS_SHOWN_CUSTOM,
  EXPORT_DATA_BTN,
  EXPORT_DATA_ENC_CHANGE_BTN,
  EXTRAS_DIV_BTN,
  EXTRAS_PAGE_DEVELOPER_BTN,
  EXTRAS_PAGE_DEVELOPER_RETURN_BTN,
  EXTRAS_PAGE_RAW_DATA_BTN,
  EXTRAS_PAGE_RAW_DATA_RETURN_BTN,
  EXTRAS_PAGE_SETTINGS_BTN,
  EXTRAS_PAGE_SETTINGS_RETURN_BTN,
  EXTRAS_PAGE_STORAGE_BTN,
  EXTRAS_PAGE_STORAGE_RETURN_BTN,
  IMPORT_DATA_BTN,
  IMPORT_DATA_ENC_CHANGE_BTN,
  PURGE_BACKTEMPORAL_ENTRIES_BTN,
  PURGE_REMOVED_ENTRIES_BTN,
  RAW_DATA_CONDENSIFY_BTN,
  RAW_DATA_CREATE_BTN,
  RAW_DATA_DELETE_BTN,
  RAW_DATA_EXPORT_TO_FILE_BTN,
  RAW_DATA_EXPORT_TO_FILE_ENC_CHANGE_BTN,
  RAW_DATA_HIDE_DATA,
  RAW_DATA_IMPORT_FROM_FILE_BTN,
  RAW_DATA_IMPORT_FROM_FILE_ENC_CHANGE_BTN,
  RAW_DATA_LOAD_BTN,
  RAW_DATA_LOAD_IN_MEM_DATA_BTN,
  RAW_DATA_PRETTIFY_BTN,
  RAW_DATA_SAVE_BTN,
  RAW_DATA_SAVE_IN_MEM_DATA_BTN,
  RAW_DATA_SCROLL_TO_TOP_BTN,
  RAW_DATA_SCROLL_TO_BOTTOM_BTN,
  RAW_DATA_VALIDATE_BTN,
  REFRESH_CHARTS_BTN,
  RELOAD_PSEUDO_RAW_DATA_BTN,
  REMOVE_LAST_EVT_BTN,
  RENDER_MODE,
  REQUEST_PERSISTENCE_BTN,
  SCROLL_TO_BOTTOM_BTN,
  SCROLL_TO_TOP_BTN,
  SET_LAST_EVT_ANNOTATION_BTN,
  SET_PSEUDO_RAW_DATA_BTN,
  STATS_COLLAPSE_GROUP,
  STATS_COLLAPSE_MAIN_EVENT,
  STATS_COLLAPSE_NONE,
  STORAGE_RECALCULATE_MAX_BTN,
  STORAGE_REFRESH_VIEW_BTN,
  STORAGE_VERSION_SELECT,
  TABLE_COLLAPSE_IDENTICAL_COLORS,
  TABLE_COLLAPSE_MAIN_EVENT,
  TABLE_COLLAPSE_NONE,
  WEEK_DECREASE_BTN,
  WEEK_INCREASE_BTN,
  WEEK_PICKER_DIV_SELECT,
  UN_REMOVE_LAST_EVT_BTN,
} from './constant_elems.mjs';
import {
  decreaseWeek,
  increaseWeek,
} from './func_charts.mjs';
import {
  editPageScrollToBottom,
  editPageScrollToTop,
  reloadPseudoRawData,
  setPseudoRawData,
} from './func_edit.mjs';
import {
  bothPurgeEntries,
  duplicateEventBackwards,
  purgeBacktemporalEntries,
  purgeRemovedEntries,
  removeLastEvent,
  requestPersistence,
  setLastEventAnnotation,
  unRemoveLastEvent,
  updateStorageVersion,
} from './func_events.mjs';
import {
  rawDataCondensify,
  rawDataCreate,
  rawDataDelete,
  rawDataExportToFile,
  rawDataExportToFileUTF16BEToUTF8,
  rawDataImportFromFile,
  rawDataImportFromFileUTF8ToUTF16BE,
  rawDataLoad,
  rawDataLoadInMemoryData,
  rawDataPrettify,
  rawDataSave,
  rawDataSaveInMemoryData,
  rawDataScrollToBottom,
  rawDataScrollToTop,
  rawDataTextValue,
  rawDataValidate,
} from './func_raw_data.mjs';
import {
  settingsDeleteAllData,
  settingsExportData,
  settingsExportDataUTF16BEToUTF8,
  settingsImportData,
  settingsImportDataUTF8ToUTF16BE,
} from './func_settings.mjs';
import {
  performScrollToBottom,
  performScrollToTop,
  refreshAllStorageCapacityView,
  refreshStorageCapacityView,
  resetAndRefreshAllStorageCapacityView,
  resetAndRefreshStorageCapacityView,
  switchExtrasPage,
  switchPage,
  updateChartsSection,
  updateChartsSectionRenderingOnly,
  updateDataSectionDisplay,
  updateDisplayedButtons,
  updateTableAndWeekStatsDisplay,
} from './func_ui_updates.mjs';

function listen(elemOrElems, event, func) {
  if (Array.isArray(elemOrElems)) {
    elemOrElems.forEach(elem => {
      listen(elem, event, func);
    });
  } else {
    elemOrElems.addEventListener(event, () => {
      func();
    });
  }
}

function listenIncludeThis(elems, event, func) {
  elems.forEach(elem => {
    elem.addEventListener(event, () => {
      func(elem);
    });
  });
}

export function initClickChange() {
  /* main scroll buttons */
  listen(SCROLL_TO_TOP_BTN, 'click', performScrollToTop);
  listen(SCROLL_TO_BOTTOM_BTN, 'click', performScrollToBottom);
  
  /* main > charts section */
  listen(WEEK_DECREASE_BTN, 'click', decreaseWeek);
  listen(WEEK_INCREASE_BTN, 'click', increaseWeek);
  listen(WEEK_PICKER_DIV_SELECT, 'change', updateTableAndWeekStatsDisplay);
  listen(
    [
      EVENT_MAPPINGS_SELECT,
      STATS_COLLAPSE_NONE,
      STATS_COLLAPSE_MAIN_EVENT,
      STATS_COLLAPSE_GROUP,
      TABLE_COLLAPSE_NONE,
      TABLE_COLLAPSE_IDENTICAL_COLORS,
      TABLE_COLLAPSE_MAIN_EVENT,
    ],
    'change',
    updateChartsSectionRenderingOnly,
  );
  listen(REFRESH_CHARTS_BTN, 'click', updateChartsSection);
  
  /* main > data section */
  listen(UN_REMOVE_LAST_EVT_BTN, 'click', unRemoveLastEvent);
  listen(REMOVE_LAST_EVT_BTN, 'click', removeLastEvent);
  listen(PURGE_REMOVED_ENTRIES_BTN, 'click', purgeRemovedEntries);
  listen(PURGE_BACKTEMPORAL_ENTRIES_BTN, 'click', purgeBacktemporalEntries);
  listen(BOTH_PURGES_BTN, 'click', bothPurgeEntries);
  listen(SET_LAST_EVT_ANNOTATION_BTN, 'click', setLastEventAnnotation);
  listen(DUPLICATE_EVT_BACKWARDS_BTN, 'click', duplicateEventBackwards);
  listen(
    [
      DATA_SECTION_SHOW_REMOVED,
      DATA_SECTION_SHOW_BACKTEMPORAL,
      DATA_SECTION_SHOW_DUPLICATES,
      DATA_EVENTS_SHOWN,
      DATA_EVENTS_SHOWN_CUSTOM,
    ],
    'change',
    updateDataSectionDisplay,
  );
  
  /* main > edit section */
  listen(
    [
      EVENTS_SHOWN,
      EVENTS_SHOWN_CUSTOM,
      RENDER_MODE,
      EDIT_SHOW_EVENTS,
      EDIT_SHOW_OTHER_DATA,
    ],
    'change',
    reloadPseudoRawData,
  );
  listen(EDIT_SCROLL_TO_TOP_BTN, 'click', editPageScrollToTop);
  listen(EDIT_SCROLL_TO_BOTTOM_BTN, 'click', editPageScrollToBottom);
  listen(RELOAD_PSEUDO_RAW_DATA_BTN, 'click', reloadPseudoRawData);
  listen(SET_PSEUDO_RAW_DATA_BTN, 'click', setPseudoRawData);
  
  /* main > extras > main page section */
  listen(STORAGE_REFRESH_VIEW_BTN, 'click', refreshStorageCapacityView);
  listen(STORAGE_RECALCULATE_MAX_BTN, 'click', resetAndRefreshStorageCapacityView);
  
  /* main > extras > storage section */
  listen(ALL_STORAGE_REFRESH_VIEW_BTN, 'click', refreshAllStorageCapacityView);
  listen(ALL_STORAGE_RECALCULATE_MAX_BTN, 'click', resetAndRefreshAllStorageCapacityView);
  
  /* main > extras > raw data section */
  listen(RAW_DATA_SAVE_BTN, 'click', rawDataSave);
  listen(RAW_DATA_LOAD_BTN, 'click', rawDataLoad);
  listen(RAW_DATA_CREATE_BTN, 'click', rawDataCreate);
  listen(RAW_DATA_DELETE_BTN, 'click', rawDataDelete);
  listen(RAW_DATA_HIDE_DATA, 'change', () => { rawDataTextValue.updateHidden(); });
  listen(RAW_DATA_PRETTIFY_BTN, 'click', rawDataPrettify);
  listen(RAW_DATA_CONDENSIFY_BTN, 'click', rawDataCondensify);
  listen(RAW_DATA_VALIDATE_BTN, 'click', rawDataValidate);
  listen(RAW_DATA_EXPORT_TO_FILE_BTN, 'click', rawDataExportToFile);
  listen(RAW_DATA_EXPORT_TO_FILE_ENC_CHANGE_BTN, 'click', rawDataExportToFileUTF16BEToUTF8);
  listen(RAW_DATA_IMPORT_FROM_FILE_BTN, 'click', rawDataImportFromFile);
  listen(RAW_DATA_IMPORT_FROM_FILE_ENC_CHANGE_BTN, 'click', rawDataImportFromFileUTF8ToUTF16BE);
  listen(RAW_DATA_SCROLL_TO_TOP_BTN, 'click', rawDataScrollToTop);
  listen(RAW_DATA_SCROLL_TO_BOTTOM_BTN, 'click', rawDataScrollToBottom);
  listen(RAW_DATA_SAVE_IN_MEM_DATA_BTN, 'click', rawDataSaveInMemoryData);
  listen(RAW_DATA_LOAD_IN_MEM_DATA_BTN, 'click', rawDataLoadInMemoryData);
  
  /* main > extras > settings section */
  listen(STORAGE_VERSION_SELECT, 'change', updateStorageVersion);
  listen(EXPORT_DATA_BTN, 'click', settingsExportData);
  listen(EXPORT_DATA_ENC_CHANGE_BTN, 'click', settingsExportDataUTF16BEToUTF8);
  listen(IMPORT_DATA_BTN, 'click', settingsImportData);
  listen(IMPORT_DATA_ENC_CHANGE_BTN, 'click', settingsImportDataUTF8ToUTF16BE);
  listen(DELETE_ALL_DATA_BTN, 'click', settingsDeleteAllData);
  listen(REQUEST_PERSISTENCE_BTN, 'click', requestPersistence);
  
  /* main > extras > developer section */
  listen(BUTTON_DEVELOPER_MODE, 'change', updateDisplayedButtons);
  
  /* main > extras page navigation buttons */
  listenIncludeThis(
    [
      EXTRAS_PAGE_STORAGE_BTN,
      EXTRAS_PAGE_RAW_DATA_BTN,
      EXTRAS_PAGE_SETTINGS_BTN,
      EXTRAS_PAGE_DEVELOPER_BTN,
      EXTRAS_PAGE_STORAGE_RETURN_BTN,
      EXTRAS_PAGE_RAW_DATA_RETURN_BTN,
      EXTRAS_PAGE_SETTINGS_RETURN_BTN,
      EXTRAS_PAGE_DEVELOPER_RETURN_BTN,
    ],
    'click',
    switchExtrasPage,
  );
  
  /* main page navigation buttons */
  listenIncludeThis(
    [
      EVENTS_DIV_BTN,
      CHARTS_DIV_BTN,
      DATA_DIV_BTN,
      EDIT_DIV_BTN,
      EXTRAS_DIV_BTN,
    ],
    'click',
    switchPage,
  );
}
