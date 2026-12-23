// event constants
export const EVENT_NOTHING = 'Nothing';
export const EVENT_UNLOGGED = 'Unlogged';
export const EVENT_MAPPINGS_DEFAULT_EVENT_GROUP = 'Default';
export const EVENT_MAPPINGS_DEFAULT_EVENT_GROUP_COLOR = 'black';
export const MULTI_EVENT_SPLIT = ' | ';
export const EVENT_INITIAL_TIMESTAMP = new Date('2023-08-23').getTime();

// storage constants
export const LOCALSTORAGE_MAIN_STORAGE_KEY = 'html5_time_planner_events_arr';
export const SESSIONSTORAGE_STORAGE_UPDATE_KEY = 'html5_time_planner_storage_update';
// const OPFS_MAIN_FOLDER = 'html5_time_planner';
// const  OPFS_MAIN_STORAGE_FILE = 'events_arr';
export const PERSISTENT_STORAGE_COMPRESS_BY_DEFAULT = true;

// render constants
export const PAGE_MANAGER_HIDE_PAGE_ON_NULL = false;

// page constants
export const AUTO_GO_TO_BUTTON_DEVELOPER_PAGE = false;

// page constants > scroll buttons
export const SCROLL_ASSIST_BUTTONS_MIN_SCROLL_HEIGHT = 2000;

// page constants > charts page
export const TABLE_DATA_FULL_HEIGHT = 30; // in units of rem
export const TABLE_STRIPE_WIDTH = 0.3; // in units of rem
export const STATS_ENTRY_COLOR_BLOCK_WIDTH = 1.5; // in units of rem
export const STATS_ENTRY_GAP_WIDTH = 0.3; // in units of rem

// page constants > data page
export const DATA_VIEW_ADDL_INFO_BIG_INDENT = false;

// page constants > edit page
export const EDIT_PAGE_TEXT_MODE_MAX_EVTS_PER_DAY = 15;

// page constants > extras > main & storage pages
export const STORAGE_METER_STEPS = [
  { max: 0.5, color: 'var(--meter-low)' },
  { max: 0.8, color: 'var(--meter-half)' },
  { max: 1.0, color: 'var(--meter-full)' },
];

// page constants > extras > raw data page
export const RAW_DATA_PRETTIFY_LINE_LIMIT = 140;
export const RAW_DATA_HIDDEN_TEXT = '<hidden (click checkbox to unhide)>';
