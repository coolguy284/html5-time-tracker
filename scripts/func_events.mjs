import {
  dateStringToDate,
  dateToFullString,
} from './common.mjs';
import {
  BOTH_PURGES_BTN,
  DUPLICATE_EVT_BACKWARDS_BTN,
  PURGE_BACKTEMPORAL_ENTRIES_BTN,
  PURGE_REMOVED_ENTRIES_BTN,
  REMOVE_LAST_EVT_BTN,
  SET_LAST_EVT_ANNOTATION_BTN,
  // STORAGE_MEDIUM_SELECT,
  STORAGE_VERSION_SELECT,
  UN_REMOVE_LAST_EVT_BTN,
} from './constant_elems.mjs';
import {
  EVENT_NOTHING,
  EVENT_UNLOGGED,
  MULTI_EVENT_SPLIT,
  // SESSIONSTORAGE_STORAGE_UPDATE_KEY,
} from './constants.mjs';
import { addEventButtonIfNotAlready } from './func_ui_updates.mjs';
import {
  asyncManager,
  eventManager,
  globalEventTarget,
  // storageManager,
  toggleInputs,
  toggleInputsObject,
} from './globals.mjs';

export async function addEvent(elem) {
  // get data
  
  const eventTime = new Date();
  
  let eventNamesArr = toggleInputs.map(x => x[1].checked ? x[0] : null).filter(x => x);
  
  if (elem.tagName == 'BUTTON') {
    let eventName;
    
    switch (elem.dataset.type) {
      case 'normal':
        eventName = elem.dataset.event;
        break;
      
      case 'one time custom':
        eventName = prompt('Event name?');
        
        if (eventName == null) return;
        break;
      
      case 'custom': {
        eventName = prompt('Event name?');
        
        if (eventName == null) return;
        
        try {
          const categoryPath = 'categoryPath' in elem.dataset ? JSON.parse(elem.dataset.categoryPath) : [];
          
          await addEventButtonIfNotAlready(eventName, categoryPath);
        } catch {
          return;
        }
        break;
      }
    }
    
    if (eventName == EVENT_UNLOGGED) {
      eventNamesArr = [EVENT_UNLOGGED];
    } else if (eventName != EVENT_NOTHING) {
      eventNamesArr.push(eventName);
    }
  } else {
    const latestEventIndex = await eventManager.getLatestVisibleEventIndex();
    if (latestEventIndex > -1) {
      const latestEventNameArr = (await eventManager.getEventByIndex(latestEventIndex))[1].split(MULTI_EVENT_SPLIT).filter(x => !(x in toggleInputsObject));
      if (latestEventNameArr.length > 1) {
        eventNamesArr.push(...latestEventNameArr);
      } else if (latestEventNameArr.length == 1) {
        if (latestEventNameArr[0] == EVENT_UNLOGGED) {
          eventNamesArr = [EVENT_UNLOGGED];
        } else if (latestEventNameArr[0] != EVENT_NOTHING) {
          eventNamesArr.push(...latestEventNameArr);
        }
      }
    }
  }
  
  const eventName = eventNamesArr.length ? eventNamesArr.join(MULTI_EVENT_SPLIT) : EVENT_NOTHING;
  
  // add to internal events array
  await eventManager.addEvent(eventName, eventTime);
}

export const removeLastEvent = asyncManager.wrapAsyncFunctionWithButton(
  'removeLastEvent',
  REMOVE_LAST_EVT_BTN,
  async () => {
    const latestVisibleEventIndex = await eventManager.getLatestVisibleEventIndex();
    
    if (latestVisibleEventIndex >= 0) {
      const eventEntry = await eventManager.getEventByIndex(latestVisibleEventIndex);
      eventEntry[2] = false;
      await eventManager.setEventAtIndex(latestVisibleEventIndex, eventEntry);
    }
  }
);

export const unRemoveLastEvent = asyncManager.wrapAsyncFunctionWithButton(
  'unRemoveLastEvent',
  UN_REMOVE_LAST_EVT_BTN,
  async () => {
    const latestVisibleEventIndex = await eventManager.getLatestVisibleEventIndex();
    const numEvents = await eventManager.getNumEvents();
    
    if (numEvents > 0 && latestVisibleEventIndex < numEvents - 1) {
      const eventEntry = await eventManager.getEventByIndex(latestVisibleEventIndex + 1);
      eventEntry[2] = true;
      await eventManager.setEventAtIndex(latestVisibleEventIndex + 1, eventEntry);
    }
  }
);

// removes events that are invisible
export const purgeRemovedEntries = asyncManager.wrapAsyncFunctionWithButton(
  'purgeRemovedEntries',
  PURGE_REMOVED_ENTRIES_BTN,
  async suppressUIUpdate => {
    if (!suppressUIUpdate && !confirm('Are you sure?')) return;
    
    await eventManager.removeEventsByIndex(await eventManager.getRemovedEventIndices());
  }
);

// removes events where a future event has a smaller date/time than a past one
export const purgeBacktemporalEntries = asyncManager.wrapAsyncFunctionWithButton(
  'purgeBacktemporalEntries',
  PURGE_BACKTEMPORAL_ENTRIES_BTN,
  async suppressUIUpdate => {
    if (!suppressUIUpdate && !confirm('Are you sure?')) return;
    
    await eventManager.removeEventsByIndex(await eventManager.getBacktemporalEventIndices());
  }
);

export const bothPurgeEntries = asyncManager.wrapAsyncFunctionWithButton(
  'bothPurgeEntries',
  BOTH_PURGES_BTN,
  async () => {
    if (!confirm('Are you sure?')) return;
    
    await purgeRemovedEntries(true);
    await purgeBacktemporalEntries(true);
  }
);

export const duplicateEventBackwards = asyncManager.wrapAsyncFunctionWithButton(
  'duplicateEventBackwards',
  DUPLICATE_EVT_BACKWARDS_BTN,
  async () => {
    const minutesBack = Number(prompt('Minutes back?'));
    
    if (!Number.isFinite(minutesBack) || minutesBack == 0) return;
    
    const latestVisibleEventIndex = await eventManager.getLatestVisibleEventIndex();
    
    if (latestVisibleEventIndex <= 0) return;
    
    const lastEvent = await eventManager.getEventByIndex(latestVisibleEventIndex);
    
    await eventManager.spliceAndAddEvents(
      latestVisibleEventIndex,
      0,
      [
        [dateToFullString(new Date(Math.floor(dateStringToDate(lastEvent[0]).getTime() - minutesBack * 60_000))), lastEvent[1], lastEvent[2], true, ...lastEvent.slice(4)],
      ]
    );
  }
);

export const setLastEventAnnotation = asyncManager.wrapAsyncFunctionWithButton(
  'setLastEventAnnotation',
  SET_LAST_EVT_ANNOTATION_BTN,
  async () => {
    const annotation = prompt('Annotation?');
    
    if (annotation == null) return;
    
    const latestVisibleEventIndex = await eventManager.getLatestVisibleEventIndex();
    
    if (latestVisibleEventIndex <= 0) return;
    
    const lastEvent = await eventManager.getEventByIndex(latestVisibleEventIndex);
    
    if (annotation.length > 0) {
      lastEvent[4] = annotation;
    } else {
      lastEvent.length = 4;
    }
    
    await eventManager.setEventAtIndex(latestVisibleEventIndex, lastEvent);
  }
);

// function updateStorageMedium() {
//   switch (STORAGE_MEDIUM_SELECT.value) {
//     case 'LocalStorage':
//       storageManager.setMediumFormat('LocalStorage');
//       break;
    
//     case 'Origin Private File System':
//       storageManager.setMediumFormat('OPFS');
//       break;
//   }
// }

export const updateStorageVersion = asyncManager.wrapAsyncFunctionWithButton(
  'updateStorageVersion',
  STORAGE_VERSION_SELECT,
  async () => {
    switch (STORAGE_VERSION_SELECT.value) {
      case 'V1':
        await eventManager.setMediumVer({
          major: 1,
          minor: 0,
          format: 'json',
        });
        break;
      
      case 'V1 UTF-8':
        await eventManager.setMediumVer({
          major: 1,
          minor: 0,
          format: 'json utf-8',
        });
        break;
      
      case 'V2':
        await eventManager.setMediumVer({
          major: 2,
          minor: 0,
          format: 'json',
        });
        break;
      
      case 'V2 UTF-8':
        await eventManager.setMediumVer({
          major: 2,
          minor: 0,
          format: 'json utf-8',
        });
        break;
      
      case 'V3':
        await eventManager.setMediumVer({
          major: 3,
          minor: 0,
          format: 'json',
        });
        break;
      
      case 'V3 UTF-8':
        await eventManager.setMediumVer({
          major: 3,
          minor: 0,
          format: 'json utf-8',
        });
        break;
      
      case 'V3 Binary':
        await eventManager.setMediumVer({
          major: 3,
          minor: 0,
          format: 'binary',
        });
        break;
    }
  }
);

export const requestPersistence = asyncManager.wrapAsyncFunction({
  taskName: 'requestPersistence',
  groupNames: ['persistence'],
  critical: true,
  alreadyRunningBehavior: 'wait',
  exclusive: 'group',
}, async () => {
  let currentPersist;
  
  try {
    currentPersist = (await navigator.storage.persisted()) ? 'yes' : 'no';
  } catch {
    currentPersist = 'error';
  }
  
  let newPersist;
  
  try {
    newPersist = (await navigator.storage.persist()) ? 'yes' : 'no';
  } catch {
    newPersist = 'error';
  }
  
  if (newPersist != currentPersist) {
    globalEventTarget.dispatchEvent(new CustomEvent('persistUpdate'));
  }
});

export function dispatchStorageUpdate() {
  globalEventTarget.dispatchEvent(new CustomEvent('storageUpdate'));
}

// function signalStorageUpdate() {
//   sessionStorage[SESSIONSTORAGE_STORAGE_UPDATE_KEY] = '';
//   delete sessionStorage[SESSIONSTORAGE_STORAGE_UPDATE_KEY];
// }
