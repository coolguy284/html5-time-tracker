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
}
