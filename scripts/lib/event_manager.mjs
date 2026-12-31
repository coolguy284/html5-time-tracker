import {
  dateStringToDate,
  dateToFullString,
  normalizeSlice,
} from '../common.mjs';
import {
  DATABASE_NAME,
  EVENT_NOTHING,
  STORAGE_VERSION,
} from '../constants.mjs';
import { deepClone } from './deep_obj_funcs.mjs';
import { VersionTransmuter } from './storage_lib.mjs';

export class EventManager {
  // instance fields
  
  #jsEventTarget = new EventTarget();
  /*
    4 events:
      eventsUpdate
      eventButtonsUpdate
      eventMappingsPrioritiesUpdate
      storageUpdate
  */
  
  // helper functions
  
  static async #oldLocalStorageToDB(otherData, eventsStore) {
    const {
      eventButtons,
      eventPriorities,
      eventMappings,
      events,
    } = convertToV3MemoryFormat(getLocalStorageDataOld());
    
    await EventManager.#awaitDBTransaction(
      otherData.put(
        {
          eventButtons,
          eventPriorities,
          eventMappings,
        },
        0,
      ),
    );
    
    let pastTimestamp = null;
    let index = 0;
    
    for (const event of events) {
      const [
        visible,
        manual,
        annotationExists,
        timestamp,
        timestampOffset,
        activeEvents,
        annotation,
      ] = event;
      
      if (timestamp == pastTimestamp) {
        index++;
      } else {
        index = 0;
      }
      
      pastTimestamp = timestamp;
      
      await EventManager.#awaitDBTransaction(
        eventsStore.put(
          {
            visible,
            manual,
            annotationExists,
            timestampOffset,
            activeEvents,
            ...(
              annotationExists ?
                {
                  annotation,
                } :
                {}
            ),
          },
          [timestamp, index],
        ),
      );
    }
  }
  
  static async #awaitDBTransaction(request) {
    return await new Promise((r, j) => {
      request.onerror = evt => { j(evt.target.error); };
      request.onsuccess = evt => { r(evt.target.result); };
    });
  }
  
  #jsDispatchEvent(evt) {
    return this.#jsEventTarget.dispatchEvent(evt);
  }
  
  async #getDatabase() {
    const request = indexedDB.open(DATABASE_NAME, STORAGE_VERSION);
    
    let upgradeOccurred = false;
    let localStorageTransferOccurred = false;
    
    request.onupgradeneeded = async evt => {
      const db = evt.target.result;
      
      const otherData = db.createObjectStore('otherData');
      
      const eventsStore = db.createObjectStore('events');
      
      eventsStore.createIndex('eventNames', 'activeEvents');
      
      if (localStorageDataOldPresent()) {
        await EventManager.#oldLocalStorageToDB(otherData, eventsStore);
        
        localStorageTransferOccurred = true;
      }
      
      upgradeOccurred = true;
    };
    
    const db = await EventManager.#awaitDBTransaction(request);
    
    if (upgradeOccurred) {
      this.#jsDispatchEvent(new CustomEvent('storageUpdate'));
    }
    
    if (localStorageTransferOccurred) {
      deleteLocalStorageDataOld();
    }
    
    return db;
  }
  
  // public functions
  
  async prepareDatabase() {
    await this.#getDatabase();
  }
  
  async exportAsUint8Array() {
    // TODO
  }
  
  async importFromUint8Array(fileUint8Array) {
    // TODO
    return;
    
    let textValue;
    
    if (fileUint8Array[0] == 0 && (fileUint8Array[1] == '{'.charCodeAt(0) || fileUint8Array[1] == '['.charCodeAt(0))) {
      // utf16be encoded file; mode "text"
      textValue = uint8ArrayToUtf16BE(fileUint8Array);
    } else {
      // utf8 / binary encoded file
      textValue = uint8ArrayToPackedUtf16BE(fileUint8Array);
    }
    
    await storageManager.setDataAsUtf16(textValue);
    
    this.#jsDispatchEvent(new CustomEvent('storageUpdate'));
  }
  
  // TODO: fixup stuff below this:
  
  // instance fields
  
  #storageManager;
  #eventButtons;
  #eventPriorities;
  #eventMappings;
  #events;
  #mediumMajorVer;
  #mediumMinorVer;
  #mediumFormat;
  #compressed;
  
  // constructor
  
  constructor(storageManager) {
    this.#storageManager = storageManager;
  }
  
  // fill events with default option
  #fillWithDefault() {
    const defaultContents = VersionTransmuter.getDefaultContents();
    
    this.#eventButtons = defaultContents.data.eventButtons;
    this.#eventPriorities = defaultContents.data.eventPriorities;
    this.#eventMappings = defaultContents.data.eventMappings;
    this.#events = defaultContents.data.events;
    this.#compressed = defaultContents.data.compressed;
    
    this.#jsDispatchEvent(new CustomEvent('eventMappingsPrioritiesUpdate'));
    this.#jsDispatchEvent(new CustomEvent('eventButtonsUpdate'));
    this.#jsDispatchEvent(new CustomEvent('eventsUpdate'));
  }
  
  // returns true on success, false on failure
  async #attemptLoadFromMedium() {
    if (!(await this.#storageManager.dataIsStored())) {
      return false;
    }
    
    const versionLoader = new VersionTransmuter();
    
    const mediumText = await this.#storageManager.getDataAsUtf16();
    
    const successfulRead = versionLoader.setData(mediumText);
    
    if (successfulRead) {
      const storageVersion = versionLoader.getVersion();
      
      versionLoader.transmuteVersion({
        major: 3,
        minor: 0,
        format: 'memory',
      });
      
      const data = versionLoader.getData();
      
      this.#eventButtons = data.eventButtons;
      this.#eventPriorities = data.eventPriorities;
      this.#eventMappings = data.eventMappings;
      this.#events = data.events;
      this.#compressed = data.compressed;
      
      this.#setMediumVer({
        major: storageVersion.major,
        minor: storageVersion.minor,
        format: storageVersion.format,
      });
      
      this.#jsDispatchEvent(new CustomEvent('eventMappingsPrioritiesUpdate'));
      this.#jsDispatchEvent(new CustomEvent('eventButtonsUpdate'));
      this.#jsDispatchEvent(new CustomEvent('eventsUpdate'));
      
      return true;
    } else {
      return false;
    }
  }
  
  // returns true on success, false on failure
  async #saveToMedium() {
    if (this.#mediumMajorVer == null) {
      throw new Error('medium not set');
    }
    
    const data = {
      majorVer: 3,
      minorVer: 0,
      eventButtons: this.#eventButtons,
      eventPriorities: this.#eventPriorities,
      eventMappings: this.#eventMappings,
      events: this.#events,
      compressed: this.#compressed,
    };
    
    const versionSaver = new VersionTransmuter();
    
    if (!versionSaver.setData(data)) {
      throw new Error('cannot save as persistent data invalid');
    }
    
    versionSaver.transmuteVersion({
      major: this.#mediumMajorVer,
      minor: this.#mediumMinorVer,
      format: this.#mediumFormat,
    });
    
    const localStorageString = versionSaver.getData();
    
    await this.#storageManager.setDataAsUtf16(localStorageString);
    
    this.#jsDispatchEvent(new CustomEvent('storageUpdate'));
  }
  
  async saveOrCreateNew() {
    if (this.#mediumMajorVer == null) {
      // auto set version to latest version if nothing is stored on disk yet
      this.#setStorageVersionToLatest();
    }
    
    await this.#saveToMedium();
  }
  
  async #loadIfNotAlready() {
    if (this.#events == null) {
      await this.prepareDatabase();
    }
  }
  
  // data access
  
  // deletes all data from memory and saves blank state to disk
  async resetData() {
    this.#mediumMajorVer = null;
    this.#mediumMinorVer = null;
    this.#mediumFormat = null;
    
    this.#fillWithDefault();
    
    this.#jsDispatchEvent(new CustomEvent('eventMappingsPrioritiesUpdate'));
    this.#jsDispatchEvent(new CustomEvent('eventButtonsUpdate'));
    this.#jsDispatchEvent(new CustomEvent('eventsUpdate'));
    
    await this.saveOrCreateNew();
  }
  
  async getNumEvents() {
    await this.#loadIfNotAlready();
    return this.#events.length;
  }
  
  async getEventByIndex(index) {
    await this.#loadIfNotAlready();
    return deepClone(this.#events[index]);
  }
  
  async getAllEvents() {
    await this.#loadIfNotAlready();
    return deepClone(this.#events);
  }
  
  async getEventsSlice(start, end) {
    await this.#loadIfNotAlready();
    return deepClone(this.#events.slice(start, end));
  }
  
  async appendEvent(event) {
    await this.#loadIfNotAlready();
    this.#events.push(deepClone(event));
    this.#jsDispatchEvent(new CustomEvent('eventsUpdate'));
    await this.saveOrCreateNew();
  }
  
  async setEventAtIndex(index, event) {
    await this.#loadIfNotAlready();
    this.#events[index] = deepClone(event);
    this.#jsDispatchEvent(new CustomEvent('eventsUpdate'));
    await this.saveOrCreateNew();
  }
  
  async setAllEvents(newEventArr) {
    await this.#loadIfNotAlready();
    this.#events = deepClone(newEventArr);
    this.#jsDispatchEvent(new CustomEvent('eventsUpdate'));
    await this.saveOrCreateNew();
  }
  
  async spliceEvents(index, amount) {
    await this.#loadIfNotAlready();
    this.#events.splice(index, amount);
    this.#jsDispatchEvent(new CustomEvent('eventsUpdate'));
    await this.saveOrCreateNew();
  }
  
  async spliceAndAddEvents(index, amount, newElems) {
    await this.#loadIfNotAlready();
    this.#events.splice(index, amount, ...deepClone(newElems));
    this.#jsDispatchEvent(new CustomEvent('eventsUpdate'));
    await this.saveOrCreateNew();
  }
  
  async removeEventsByIndex(indexes) {
    await this.#loadIfNotAlready();
    
    // events must be traversed in sorted reverse order to prevent splicing index issues
    // .sort() with no args will sort an array ... in alphabetical order ("2" > "12"), so a sort function MUST be given
    // i feel violated
    indexes = deepClone(indexes).sort((a, b) => b - a); // reversed order
    
    for (const index of indexes) {
      this.#events.splice(index, 1);
    }
    
    this.#jsDispatchEvent(new CustomEvent('eventsUpdate'));
    
    await this.saveOrCreateNew();
  }
  
  async getEventButtons() {
    await this.#loadIfNotAlready();
    return deepClone(this.#eventButtons);
  }
  
  async setEventButtons(newEventButtons) {
    await this.#loadIfNotAlready();
    this.#eventButtons = deepClone(newEventButtons);
    this.#jsDispatchEvent(new CustomEvent('eventButtonsUpdate'));
    await this.saveOrCreateNew();
  }
  
  async getEventPriorities() {
    await this.#loadIfNotAlready();
    return deepClone(this.#eventPriorities);
  }
  
  async setEventPriorities(newEventPriorities) {
    await this.#loadIfNotAlready();
    this.#eventPriorities = deepClone(newEventPriorities);
    this.#jsDispatchEvent(new CustomEvent('eventMappingsPrioritiesUpdate'));
    await this.saveOrCreateNew();
  }
  
  async getEventMappings() {
    await this.#loadIfNotAlready();
    return deepClone(this.#eventMappings);
  }
  
  async setEventMappings(newEventMappings) {
    await this.#loadIfNotAlready();
    this.#eventMappings = deepClone(newEventMappings);
    this.#jsDispatchEvent(new CustomEvent('eventMappingsPrioritiesUpdate'));
    await this.saveOrCreateNew();
  }
  
  // complex commands
  
  async getLatestVisibleEventIndex() {
    for (let i = (await this.getNumEvents()) - 1; i >= 0; i--) {
      if ((await this.getEventByIndex(i))[2]) return i;
    }
    
    return -1;
  }
  
  async getLatestVisibleEvent() {
    const index = await this.getLatestVisibleEventIndex();
    
    if (index >= 0) {
      return await this.getEventByIndex(index);
    }
  }
  
  // eventName is string, eventTime is date, estimate & visible are bools
  async addEvent(eventName, eventTime, estimate, visible) {
    // set default vars
    if (eventTime == null) eventTime = new Date();
    if (estimate == null) estimate = false;
    if (visible == null) visible = true;
    
    const eventTimeString = dateToFullString(eventTime);
    
    await this.appendEvent([eventTimeString, eventName, visible, estimate]);
  }
  
  async removeEventAtIndex(index) {
    await this.spliceEvents(index, 1);
  }
  
  async getAllEventNames() {
    return [
      EVENT_NOTHING,
      ...VersionTransmuter.v3_getAllEventNames(...await Promise.all([
        this.getAllEvents(),
        this.getEventButtons(),
        this.getEventPriorities(),
        this.getEventMappings(),
      ]))
    ];
  }
  
  async getRemovedEventIndices(start, end) {
    [ start, end ] = normalizeSlice(start, end, await this.getNumEvents());
    
    const events = await this.getEventsSlice(start, end);
    
    const removedEventIndices = events.map((x, i) => !x[2] ? i : null).filter(x => x != null);
    
    return removedEventIndices;
  }
  
  async getBacktemporalEventIndices(start, end) {
    [ start, end ] = normalizeSlice(start, end, await this.getNumEvents());
    
    const events = await this.getEventsSlice(start, end);
    
    let lastEventTime = null, lastRemovedEventTime = null;
    
    const backtemporalEventIndices = [];
    
    for (let i = events.length - 1; i >= 0; i--) {
      const event = events[i];
      
      const eventTime = dateStringToDate(event[0]).getTime();
      const eventVisible = event[2];
      
      if (eventVisible) {
        // normal event
        
        if (eventTime > lastEventTime && lastEventTime != null) {
          // backtemporal event
          backtemporalEventIndices.push(i);
        } else {
          // non backtemporal event
          lastEventTime = eventTime;
        }
        
        lastRemovedEventTime = null;
      } else {
        // removed event
        // dont update eventtime, only update removedeventtime
        if (eventTime > lastEventTime && lastEventTime != null || eventTime > lastRemovedEventTime && lastRemovedEventTime != null) {
          // backtemporal event
          backtemporalEventIndices.push(i);
        } else {
          // non backtemporal event
          lastRemovedEventTime = eventTime;
        }
      }
    }
    
    backtemporalEventIndices.reverse();
    
    return backtemporalEventIndices;
  }
  
  // event target methods
  
  jsAddEventListener(...args) {
    this.#jsEventTarget.addEventListener(...args);
  }
  
  jsRemoveEventListener(...args) {
    this.#jsEventTarget.removeEventListener(...args);
  }
}
