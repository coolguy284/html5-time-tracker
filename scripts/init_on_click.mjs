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

export function initOnClick() {
  /* main scroll buttons */
  SCROLL_TO_TOP_BTN.addEventListener('click', () => { performScrollToTop(); });
  SCROLL_TO_BOTTOM_BTN.addEventListener('click', () => { performScrollToBottom(); });
  
  /* main > charts section */
  WEEK_DECREASE_BTN.addEventListener('click', () => { decreaseWeek(); });
  WEEK_INCREASE_BTN.addEventListener('click', () => { increaseWeek(); });
  WEEK_PICKER_DIV_SELECT.addEventListener('change', () => { updateTableAndWeekStatsDisplay(); });
  [
    EVENT_MAPPINGS_SELECT,
    STATS_COLLAPSE_NONE,
    STATS_COLLAPSE_MAIN_EVENT,
    STATS_COLLAPSE_GROUP,
    TABLE_COLLAPSE_NONE,
    TABLE_COLLAPSE_IDENTICAL_COLORS,
    TABLE_COLLAPSE_MAIN_EVENT,
  ].forEach(elem => elem.addEventListener('change', () => { updateChartsSectionRenderingOnly(); }));
  REFRESH_CHARTS_BTN.addEventListener('click', () => { updateChartsSection(); });
  
  /* main > data section */
  UN_REMOVE_LAST_EVT_BTN.addEventListener('click', () => { unRemoveLastEvent(); });
  REMOVE_LAST_EVT_BTN.addEventListener('click', () => { removeLastEvent(); });
  PURGE_REMOVED_ENTRIES_BTN.addEventListener('click', () => { purgeRemovedEntries(); });
  PURGE_BACKTEMPORAL_ENTRIES_BTN.addEventListener('click', () => { purgeBacktemporalEntries(); });
  BOTH_PURGES_BTN.addEventListener('click', () => { bothPurgeEntries(); });
  SET_LAST_EVT_ANNOTATION_BTN.addEventListener('click', () => { setLastEventAnnotation(); });
  DUPLICATE_EVT_BACKWARDS_BTN.addEventListener('click', () => { duplicateEventBackwards(); });
  [
    DATA_SECTION_SHOW_REMOVED,
    DATA_SECTION_SHOW_BACKTEMPORAL,
    DATA_SECTION_SHOW_DUPLICATES,
    DATA_EVENTS_SHOWN,
    DATA_EVENTS_SHOWN_CUSTOM,
  ].forEach(elem => elem.addEventListener('change', () => { updateDataSectionDisplay(); }));
  
  /* main > edit section */
  [
    EVENTS_SHOWN,
    EVENTS_SHOWN_CUSTOM,
    RENDER_MODE,
    EDIT_SHOW_EVENTS,
    EDIT_SHOW_OTHER_DATA,
  ].forEach(elem => elem.addEventListener('change', () => { reloadPseudoRawData(); }));
  EDIT_SCROLL_TO_TOP_BTN.addEventListener('click', () => { editPageScrollToTop(); });
  EDIT_SCROLL_TO_BOTTOM_BTN.addEventListener('click', () => { editPageScrollToBottom(); });
  RELOAD_PSEUDO_RAW_DATA_BTN.addEventListener('click', () => { reloadPseudoRawData(); });
  SET_PSEUDO_RAW_DATA_BTN.addEventListener('click', () => { setPseudoRawData(); });
  
  /* main > extras > main page section */
  STORAGE_REFRESH_VIEW_BTN.addEventListener('click', () => { refreshStorageCapacityView(); });
  STORAGE_RECALCULATE_MAX_BTN.addEventListener('click', () => { resetAndRefreshStorageCapacityView(); });
  
  /* main > extras > storage section */
  ALL_STORAGE_REFRESH_VIEW_BTN.addEventListener('click', () => { refreshAllStorageCapacityView(); });
  ALL_STORAGE_RECALCULATE_MAX_BTN.addEventListener('click', () => { resetAndRefreshAllStorageCapacityView(); });
  
  /* main > extras > raw data section */
  RAW_DATA_SAVE_BTN.addEventListener('click', () => { rawDataSave(); });
  RAW_DATA_LOAD_BTN.addEventListener('click', () => { rawDataLoad(); });
  RAW_DATA_CREATE_BTN.addEventListener('click', () => { rawDataCreate(); });
  RAW_DATA_DELETE_BTN.addEventListener('click', () => { rawDataDelete(); });
  RAW_DATA_HIDE_DATA.addEventListener('change', () => { rawDataTextValue.updateHidden() });
  RAW_DATA_PRETTIFY_BTN.addEventListener('click', () => { rawDataPrettify(); });
  RAW_DATA_CONDENSIFY_BTN.addEventListener('click', () => { rawDataCondensify(); });
  RAW_DATA_VALIDATE_BTN.addEventListener('click', () => { rawDataValidate(); });
  RAW_DATA_EXPORT_TO_FILE_BTN.addEventListener('click', () => { rawDataExportToFile(); });
  RAW_DATA_EXPORT_TO_FILE_ENC_CHANGE_BTN.addEventListener('click', () => { rawDataExportToFileUTF16BEToUTF8(); });
  RAW_DATA_IMPORT_FROM_FILE_BTN.addEventListener('click', () => { rawDataImportFromFile(); });
  RAW_DATA_IMPORT_FROM_FILE_ENC_CHANGE_BTN.addEventListener('click', () => { rawDataImportFromFileUTF8ToUTF16BE(); });
  RAW_DATA_SCROLL_TO_TOP_BTN.addEventListener('click', () => { rawDataScrollToTop(); });
  RAW_DATA_SCROLL_TO_BOTTOM_BTN.addEventListener('click', () => { rawDataScrollToBottom(); });
  RAW_DATA_SAVE_IN_MEM_DATA_BTN.addEventListener('click', () => { rawDataSaveInMemoryData(); });
  RAW_DATA_LOAD_IN_MEM_DATA_BTN.addEventListener('click', () => { rawDataLoadInMemoryData(); });
  
  /* main > extras > settings section */
  STORAGE_VERSION_SELECT.addEventListener('change', () => { updateStorageVersion(); });
  EXPORT_DATA_BTN.addEventListener('click', () => { settingsExportData(); });
  EXPORT_DATA_ENC_CHANGE_BTN.addEventListener('click', () => { settingsExportDataUTF16BEToUTF8(); });
  IMPORT_DATA_BTN.addEventListener('click', () => { settingsImportData(); });
  IMPORT_DATA_ENC_CHANGE_BTN.addEventListener('click', () => { settingsImportDataUTF8ToUTF16BE(); });
  DELETE_ALL_DATA_BTN.addEventListener('click', () => { settingsDeleteAllData(); });
  REQUEST_PERSISTENCE_BTN.addEventListener('click', () => { requestPersistence(); });
  
  /* main > extras > developer section */
  BUTTON_DEVELOPER_MODE.addEventListener('change', () => { updateDisplayedButtons(); });
  
  /* main > extras page navigation buttons */
  [
    EXTRAS_PAGE_STORAGE_BTN,
    EXTRAS_PAGE_RAW_DATA_BTN,
    EXTRAS_PAGE_SETTINGS_BTN,
    EXTRAS_PAGE_DEVELOPER_BTN,
    EXTRAS_PAGE_STORAGE_RETURN_BTN,
    EXTRAS_PAGE_RAW_DATA_RETURN_BTN,
    EXTRAS_PAGE_SETTINGS_RETURN_BTN,
    EXTRAS_PAGE_DEVELOPER_RETURN_BTN,
  ].forEach(elem => elem.addEventListener('click', () => { switchExtrasPage(elem); }));
  
  /* main page navigation buttons */
  [
    EVENTS_DIV_BTN,
    CHARTS_DIV_BTN,
    DATA_DIV_BTN,
    EDIT_DIV_BTN,
    EXTRAS_DIV_BTN,
  ].forEach(elem => elem.addEventListener('click', () => { switchPage(elem); }));
}
