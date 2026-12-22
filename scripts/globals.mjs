import {
  DATA_EVENTS_SHOWN,
  DATA_EVENTS_SHOWN_CUSTOM,
  EVENTS_SHOWN,
  EVENTS_SHOWN_CUSTOM,
  LOCALSTORAGE_FREE_TEXT,
  LOCALSTORAGE_SIZE_CALC_PROGRESS_DIV,
  LOCALSTORAGE_SIZE_CALC_PROGRESS_TEXT,
  LOCALSTORAGE_TOTAL_TEXT,
  LOCALSTORAGE_USED_METER_DIV,
  LOCALSTORAGE_USED_TEXT,
  SCHEDULE_TABLE_MAIN_SECTION,
  STORAGE_FREE_TEXT,
  STORAGE_SIZE_CALC_PROGRESS_DIV,
  STORAGE_SIZE_CALC_PROGRESS_TEXT,
  STORAGE_TOTAL_TEXT,
  STORAGE_USED_METER_DIV,
  STORAGE_USED_TEXT,
  TOTAL_STORAGE_FREE_TEXT,
  TOTAL_STORAGE_TOTAL_TEXT,
  TOTAL_STORAGE_USED_METER_DIV,
  TOTAL_STORAGE_USED_TEXT,
} from './constant_elems.mjs';
import { STORAGE_METER_STEPS } from './constants.mjs';
import { AsyncManager } from './lib/async_manager.mjs';
import { CriticalCodeManager } from './lib/critical_code.mjs';
import { EventManager } from './lib/event_manager.mjs';
import { DataStorageManager } from './lib/data_storage_manager.mjs';
import { PageManager } from './lib/ui/page_manager.mjs';
import { IntegerSelectWithCustom } from './lib/ui/select_w_custom.mjs';
import { StorageMeterManager } from './lib/ui/storage_meter_manager.mjs';

/*
  {
    day_events: Map {
      entry {
        key = <date: string "YYYY-MM-DD">,
        value = [
          [
            <event name: string>,
            <event start time: float (seconds since start of day)>,
            <event duration: float (seconds' duration of event)>,
          ],
          ...
        ],
      }
    },
    weekly_stats: [
      week:
      [
        <start date: string "YYYY-MM-DD">,
        stats:
        [
          [
            <event name: string>,
            <event weekly duration: float>,
            <event weekly percentage: float>,
          ],
          ...
        ],
      ],
      ...
    ],
    monthly_stats: [
      month:
      [
        <start date: string "YYYY-MM-DD">,
        stats:
        [
          [
            <event name: string>,
            <event monthly duration: float>,
            <event monthly percentage: float>,
          ],
          ...
        ],
      ],
      ...
    ],
    yearly_stats: [
      year:
      [
        <start date: string "YYYY-MM-DD">,
        stats:
        [
          [
            <event name: string>,
            <event yearly duration: float>,
            <event yearly percentage: float>,
          ],
          ...
        ],
      ],
      ...
    ],
    era_stats: [
      era:
      [
        <start date: string "YYYY-MM-DD">,
        stats:
        [
          [
            <event name: string>,
            <event era duration: float>,
            <event era percentage: float>,
          ],
          ...
        ],
      ],
      ...
    ],
    all_time_stats: [
      [
        <event name: string>,
        <event total duration: float>,
        <event total percentage: float>,
      ],
      ...
    ],
  }
*/
export const parsedEvents = {
  day_events: new Map(),
  weekly_stats: [],
  monthly_stats: [],
  yearly_stats: [],
  era_stats: [],
  all_time_stats: [],
};


export const tableTds = Array.from(SCHEDULE_TABLE_MAIN_SECTION.children).slice(1);
export const toggleInputs = [];
export let toggleInputsObject = {};
export let toggleEventsSet = new Set();
export let eventButtons = {};
export let eventPriorities = {};
export let eventMappings = {};
export let currentHighlightedEvent = null;

export function recalculateToggleInputsVars() {
  toggleInputsObject = Object.fromEntries(toggleInputs);
  toggleEventsSet = new Set(toggleInputs.map(x => x[0]));
}

export function resetEventInfo() {
  toggleInputs.length = 0;
  eventButtons = {};
  currentHighlightedEvent = null;
}

export function setCurrentHighlightedEvent(newCurrentHighlightedEvent) {
  currentHighlightedEvent = newCurrentHighlightedEvent;
}

export async function updateEventVars() {
  eventMappings = await eventManager.getEventMappings();
  const eventPrioritiesWorking = await eventManager.getEventPriorities();
  eventPriorities = Object.fromEntries(Object.entries(eventPrioritiesWorking).map(x => [x[1], eventPrioritiesWorking.length - x[0]]));
}


export let storageErrorPrinted = false;
export let allStorageErrorPrinted = false;

export function setStorageErrorPrinted(newStorageErrorPrinted) {
  storageErrorPrinted = newStorageErrorPrinted;
}

export function setAllStorageErrorPrinted(newAllStorageErrorPrinted) {
  allStorageErrorPrinted = newAllStorageErrorPrinted;
}


export const storageManager = new DataStorageManager();
export const eventManager = new EventManager(storageManager);
export const criticalCodeManager = new CriticalCodeManager();
export const asyncManager = new AsyncManager();
export const storageUsedMeter = new StorageMeterManager(
  {
    meterDiv: STORAGE_USED_METER_DIV,
    meterSteps: STORAGE_METER_STEPS,
    totalText: STORAGE_TOTAL_TEXT,
    usedText: STORAGE_USED_TEXT,
    freeText: STORAGE_FREE_TEXT,
    percentPrecision: 1,
    calcProgressDiv: STORAGE_SIZE_CALC_PROGRESS_DIV,
    calcProgressText: STORAGE_SIZE_CALC_PROGRESS_TEXT,
  }
);
export const localStorageUsedMeter = new StorageMeterManager(
  {
    meterDiv: LOCALSTORAGE_USED_METER_DIV,
    meterSteps: STORAGE_METER_STEPS,
    totalText: LOCALSTORAGE_TOTAL_TEXT,
    usedText: LOCALSTORAGE_USED_TEXT,
    freeText: LOCALSTORAGE_FREE_TEXT,
    percentPrecision: 5,
    calcProgressDiv: LOCALSTORAGE_SIZE_CALC_PROGRESS_DIV,
    calcProgressText: LOCALSTORAGE_SIZE_CALC_PROGRESS_TEXT,
  }
);
export const totalStorageUsedMeter = new StorageMeterManager(
  {
    meterDiv: TOTAL_STORAGE_USED_METER_DIV,
    meterSteps: STORAGE_METER_STEPS,
    totalText: TOTAL_STORAGE_TOTAL_TEXT,
    usedText: TOTAL_STORAGE_USED_TEXT,
    freeText: TOTAL_STORAGE_FREE_TEXT,
    percentPrecision: 5,
    calcProgressDiv: null,
    calcProgressText: null,
  }
);
export const editPageEventsShown = new IntegerSelectWithCustom(
  EVENTS_SHOWN,
  EVENTS_SHOWN_CUSTOM,
  'Custom',
  {
    'All': Infinity,
  }
);
export const dataPageEventsShown = new IntegerSelectWithCustom(
  DATA_EVENTS_SHOWN,
  DATA_EVENTS_SHOWN_CUSTOM,
  'Custom',
  {
    'All': Infinity,
  }
);

export const mainPageManager = new PageManager();
export const extrasPageManager = new PageManager();

export const globalEventTarget = new EventTarget();
