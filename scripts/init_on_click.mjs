import { SCROLL_TO_TOP_BUTTON } from './constant_elems.mjs';
import { performScrollToTop } from './func_ui_updates.mjs';

export function initOnClick() {
  SCROLL_TO_TOP_BUTTON.addEventListener('click', () => { performScrollToTop(); });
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
  ].map(elem => elem.addEventListener('change', () => { updateChartsSectionRenderingOnly(); }));
  REFRESH_CHARTS_BUTTON.addEventListener('click', () => { updateChartsSection(); });
  UNREMOVE_LAST_EVT_BTN.addEventListener('click', () => { unRemoveLastEvent(); });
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
  ].addEventListener('change', () => { updateDataSectionDisplay(); });
  [
    EVENTS_SHOWN,
    EVENTS_SHOWN_CUSTOM,
    RENDER_MODE,
    EDIT_SHOW_EVENTS,
    EDIT_SHOW_OTHER_DATA,
  ].addEventListener('change', () => { reloadPseudoRawData(); });
  EDIT_SCROLL_TO_TOP_BTN.addEventListener('click', () => { editPageScrollToTop(); });
  EDIT_SCROLL_TO_BOTTOM_BTN.addEventListener('click', () => { editPageScrollToBottom(); });
  RELOAD_PSEUDO_RAW_DATA_BTN.addEventListener('click', () => { reloadPseudoRawData(); });
  SET_PSEUDO_RAW_DATA_BTN.addEventListener('click', () => { setPseudoRawData(); });
  STORAGE_REFRESH_VIEW_BTN.addEventListener('click', () => { refreshStorageCapacityView(); });
  STORAGE_RECALCULATE_MAX_BTN.addEventListener('click', () => { resetAndRefreshStorageCapacityView(); });
  [
    EXTRAS_PAGE_STORAGE_BTN,
    EXTRAS_PAGE_RAW_DATA_BTN,
    EXTRAS_PAGE_SETTINGS_BTN,
    EXTRAS_PAGE_DEVELOPER_BTN,
    EXTRAS_PAGE_STORAGE_RETURN_BTN,
  ].map(elem => elem.addEventListener('click', () => { switchExtrasPage(elem); }));
}
