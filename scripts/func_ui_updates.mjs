import {
  commaifyDecimal,
  dateStringToDate,
  dateToDateString,
  eventArrOnlyToggles,
  eventArrToEventString,
  getEventColor,
  getEventColors,
  getEventGroupColor,
  getEventGroupSingle,
  getEventSingle,
  getEventUniqueColors,
} from './common.mjs';
import {
  getRadioButtonValue,
  removeAllChildren,
  removeAllChildrenButOne,
} from './common_ui.mjs';
import {
  EVENT_NOTHING,
  MULTI_EVENT_SPLIT,
  SCROLL_ASSIST_BUTTONS_MIN_SCROLL_HEIGHT,
} from './constants.mjs';
import {
  ALL_STORAGE_RECALCULATE_MAX_BTN,
  ALL_STORAGE_REFRESH_VIEW_BTN,
  ALL_TIME_STATS_DIV,
  ALL_TIME_TOTAL_TIME_P,
  BUTTON_DEVELOPER_MODE,
  CURRENT_EVENT_TEXT,
  DATA_DIV,
  DATA_SECTION_DIV,
  DATA_SECTION_SHOW_BACKTEMPORAL,
  DATA_SECTION_SHOW_DUPLICATES,
  DATA_SECTION_SHOW_REMOVED,
  EVENT_MAPPINGS_SELECT,
  EVENTS_SECTION_DIV,
  PERSISTENCE_STATUS,
  REFRESH_CHARTS_BTN,
  SCROLL_TO_BOTTOM_BTN,
  SCROLL_TO_TOP_BTN,
  STATS_DIV,
  STORAGE_DATA_AVAILABLE_BYTES,
  STORAGE_DATA_BYTES,
  STORAGE_DATA_BYTES_ON_DISK,
  STORAGE_DATA_BYTES_PER_DAY,
  STORAGE_DATA_BYTES_PER_EVENT,
  STORAGE_DATA_CHARACTERS,
  STORAGE_DATA_DAYS,
  STORAGE_DATA_DAYS_TILL_FULL,
  STORAGE_DATA_EVENTS,
  STORAGE_DATA_EVENTS_PER_DAY,
  STORAGE_DATA_PERCENT_FULL,
  STORAGE_DATA_TOTAL_BYTES,
  STORAGE_DATA_TOTAL_DAYS_TILL_FULL,
  STORAGE_VERSION_SELECT,
  STORAGE_RECALCULATE_MAX_BTN,
  STORAGE_REFRESH_VIEW_BTN,
  TOTAL_TIME_P,
  WEEK_PICKER_DIV_SELECT,
} from './constant_elems.mjs';
import {
  DATA_VIEW_ADDL_INFO_BIG_INDENT,
  STATS_ENTRY_COLOR_BLOCK_WIDTH,
  STATS_ENTRY_GAP_WIDTH,
  TABLE_DATA_FULL_HEIGHT,
  TABLE_STRIPE_WIDTH,
} from './constants.mjs';
import { fillParsedEvents } from './func_charts.mjs';
import { addEvent } from './func_events.mjs';
import { rawDataLoad } from './func_raw_data.mjs';
import {
  allStorageErrorPrinted,
  asyncManager,
  currentHighlightedEvent,
  dataPageEventsShown,
  eventButtons,
  eventManager,
  eventMappings,
  extrasPageManager,
  localStorageUsedMeter,
  mainPageManager,
  parsedEvents,
  recalculateToggleInputsVars,
  resetEventInfo,
  setAllStorageErrorPrinted,
  setCurrentHighlightedEvent,
  setStorageErrorPrinted,
  storageErrorPrinted,
  storageManager,
  storageUsedMeter,
  tableTds,
  toggleInputs,
  toggleInputsObject,
  totalStorageUsedMeter,
  updateEventVars,
} from './globals.mjs';
import {
  localStorageInfoRecalculate,
  localStorageReport,
} from './lib/localstorage_info.mjs';

// top banner update

export async function updateTopBanner() {
  const latestEventName = (await eventManager.getLatestVisibleEvent())?.[1] ?? 'None';
  
  CURRENT_EVENT_TEXT.textContent = latestEventName;
}

// main > events page updates

export async function updateDisplayedButtons(parentElem, eventButtonsSubset) {
  if (!parentElem) {
    parentElem = EVENTS_SECTION_DIV;
    eventButtonsSubset = await eventManager.getEventButtons();
    resetEventInfo();
  }
  
  if (parentElem == EVENTS_SECTION_DIV) {
    removeAllChildren(parentElem);
  }
  
  for (const [ eventOrCategoryName, data ] of Object.entries(eventButtonsSubset)) {
    if (typeof data == 'object' && !Array.isArray(data)) {
      // handle nested group
      const fieldsetElem = document.createElement('fieldset');
      const legendElem = document.createElement('legend');
      legendElem.textContent = eventOrCategoryName;
      fieldsetElem.appendChild(legendElem);
      parentElem.appendChild(fieldsetElem);
      await updateDisplayedButtons(fieldsetElem, data);
    } else {
      // handle object
      
      let objectType, objectParams;
      
      if (typeof data == 'string') {
        objectType = data;
      } else if (Array.isArray(data)) {
        objectType = data[0];
        objectParams = data[1];
      }
      
      if (objectType == 'button') {
        const buttonElem = document.createElement('button');
        buttonElem.textContent = eventOrCategoryName;
        buttonElem.dataset.type = 'normal';
        buttonElem.dataset.event = eventOrCategoryName;
        buttonElem.addEventListener('click', addEvent.bind(null, buttonElem));
        parentElem.appendChild(buttonElem);
        
        eventButtons[eventOrCategoryName] = buttonElem;
      } else if (objectType == 'toggle') {
        const labelElem = document.createElement('label');
        const inputElem = document.createElement('input');
        inputElem.type = 'checkbox';
        inputElem.addEventListener('change', addEvent.bind(null, inputElem));
        const textElem = document.createTextNode(eventOrCategoryName);
        labelElem.appendChild(inputElem);
        labelElem.appendChild(textElem);
        parentElem.appendChild(labelElem);
        
        toggleInputs.push([eventOrCategoryName, inputElem]);
        eventButtons[eventOrCategoryName] = labelElem;
      } else if (objectType == 'seperator') {
        const hrElem = document.createElement('hr');
        parentElem.appendChild(hrElem);
      } else if (objectType == 'button-custom-one-time') {
        const buttonElem = document.createElement('button');
        buttonElem.textContent = eventOrCategoryName;
        buttonElem.dataset.type = 'one time custom';
        buttonElem.addEventListener('click', addEvent.bind(null, buttonElem));
        parentElem.appendChild(buttonElem);
      } else if (objectType == 'button-custom') {
        const buttonElem = document.createElement('button');
        buttonElem.textContent = eventOrCategoryName;
        buttonElem.dataset.type = 'custom';
        
        const categoryPath = objectParams?.categoryPath;
        
        if (categoryPath != null) {
          buttonElem.dataset.categoryPath = JSON.stringify(categoryPath);
        }
        
        buttonElem.addEventListener('click', addEvent.bind(null, buttonElem));
        parentElem.appendChild(buttonElem);
      }
    }
  }
  
  if (parentElem == EVENTS_SECTION_DIV) {
    recalculateToggleInputsVars();
  
    await updateCurrentEventCheckboxes();
    await updateCurrentEventButtonHighlight();
    
    if (BUTTON_DEVELOPER_MODE.checked) {
      // fieldset setup
      const fieldsetElem = document.createElement('fieldset');
      
      const legendElem = document.createElement('legend');
      legendElem.textContent = 'Developer';
      fieldsetElem.appendChild(legendElem);
      
      // button
      const testButton = document.createElement('button');
      testButton.textContent = 'Button Test';
      fieldsetElem.appendChild(testButton);
      
      // disabled button
      const testDisabledButton = document.createElement('button');
      testDisabledButton.textContent = 'Disabled Button Test';
      testDisabledButton.disabled = true;
      fieldsetElem.appendChild(testDisabledButton);
      
      // label
      const testLabel = document.createElement('label');
      
      const testLabelInput = document.createElement('input');
      testLabelInput.type = 'checkbox';
      
      const testLabelText = document.createTextNode('Label Test');
      
      testLabel.appendChild(testLabelInput);
      testLabel.appendChild(testLabelText);
      fieldsetElem.appendChild(testLabel);
      
      // disabled label
      const testDisabledLabel = document.createElement('label');
      
      const testDisabledLabelInput = document.createElement('input');
      testDisabledLabelInput.type = 'checkbox';
      testDisabledLabelInput.disabled = true;
      
      const testDisabledLabelText = document.createTextNode('Disabled Label Test');
      
      testDisabledLabel.appendChild(testDisabledLabelInput);
      testDisabledLabel.appendChild(testDisabledLabelText);
      fieldsetElem.appendChild(testDisabledLabel);
      
      // current event button
      const testCurrentEventButton = document.createElement('button');
      testCurrentEventButton.textContent = 'Button Test';
      testCurrentEventButton.classList.add('current_event');
      fieldsetElem.appendChild(testCurrentEventButton);
      
      // disabled current event button
      const testCurrentEventDisabledButton = document.createElement('button');
      testCurrentEventDisabledButton.textContent = 'Disabled Button Test';
      testCurrentEventDisabledButton.disabled = true;
      testCurrentEventDisabledButton.classList.add('current_event');
      fieldsetElem.appendChild(testCurrentEventDisabledButton);
      
      // current event label
      const testCurrentEventLabel = document.createElement('label');
      testCurrentEventLabel.classList.add('current_event');
      
      const testCurrentEventLabelInput = document.createElement('input');
      testCurrentEventLabelInput.type = 'checkbox';
      
      const testCurrentEventLabelText = document.createTextNode('Label Test');
      
      testCurrentEventLabel.appendChild(testCurrentEventLabelInput);
      testCurrentEventLabel.appendChild(testCurrentEventLabelText);
      fieldsetElem.appendChild(testCurrentEventLabel);
      
      // disabled current event label
      const testCurrentEventDisabledLabel = document.createElement('label');
      testCurrentEventDisabledLabel.classList.add('current_event');
      
      const testCurrentEventDisabledLabelInput = document.createElement('input');
      testCurrentEventDisabledLabelInput.type = 'checkbox';
      testCurrentEventDisabledLabelInput.disabled = true;
      
      const testCurrentEventDisabledLabelText = document.createTextNode('Disabled Label Test');
      
      testCurrentEventDisabledLabel.appendChild(testCurrentEventDisabledLabelInput);
      testCurrentEventDisabledLabel.appendChild(testCurrentEventDisabledLabelText);
      fieldsetElem.appendChild(testCurrentEventDisabledLabel);
      
      // fieldset appending
      parentElem.appendChild(fieldsetElem);
    }
  }
}

export async function updateCurrentEventButtonHighlight() {
  let currentEvent = (await eventManager.getLatestVisibleEvent())?.[1];
  
  const currentHighlightedEventSplit = currentHighlightedEvent == null ? [] : currentHighlightedEvent.split(MULTI_EVENT_SPLIT);
  const currentEventSplit = currentEvent == null ? [] : currentEvent.split(MULTI_EVENT_SPLIT);
  
  if (eventArrOnlyToggles(currentEventSplit) && currentEventSplit.length != 0) {
    currentEventSplit.push(EVENT_NOTHING);
  }
  
  currentEvent = currentEvent == null ? null : currentEventSplit.join(MULTI_EVENT_SPLIT);
  
  if (currentEvent != currentHighlightedEvent) {
    const currentHighlightedEventSet = new Set(currentHighlightedEventSplit);
    const currentEventSet = new Set(currentEventSplit);
    
    for (const highlightedEvent of currentHighlightedEventSet) {
      if (!currentEventSet.has(highlightedEvent) && highlightedEvent in eventButtons) {
        eventButtons[highlightedEvent].classList.remove('current_event');
      }
    }
    
    for (const newEvent of currentEventSet) {
      if (!currentHighlightedEventSet.has(newEvent) && newEvent in eventButtons) {
        eventButtons[newEvent].classList.add('current_event');
      }
    }
    
    setCurrentHighlightedEvent(currentEventSplit.length == 0 ? null : eventArrToEventString(currentEventSplit));
  }
}

export async function updateCurrentEventCheckboxes() {
  const latestEvent = await eventManager.getLatestVisibleEvent();
  // TODO: sync this with toggleInputs?
  if (latestEvent != null) {
    const togglesOnSet = new Set(latestEvent[1].split(MULTI_EVENT_SPLIT).filter(x => x in toggleInputsObject));
    
    for (const toggleEvent in toggleInputsObject) {
      toggleInputsObject[toggleEvent].checked = togglesOnSet.has(toggleEvent);
    }
  } else {
    for (const toggleEvent in toggleInputsObject) {
      toggleInputsObject[toggleEvent].checked = false;
    }
  }
}

function getAllEventsFromEventButtonsList(currentEventButtons, eventsWithButtons) {
  if (!eventsWithButtons) {
    eventsWithButtons = new Set();
  }
  
  for (const [ key, value ] of Object.entries(currentEventButtons)) {
    if (typeof value == 'object' && !Array.isArray(value)) {
      getAllEventsFromEventButtonsList(value, eventsWithButtons);
    } else if (value == 'button' || value == 'toggle') {
      eventsWithButtons.add(key);
    } else if (Array.isArray(value) && (value[0] == 'button' || value[0] == 'toggle')) {
      eventsWithButtons.add(key);
    }
  }
  
  return eventsWithButtons;
}

export async function addEventButtonIfNotAlready(eventName, categoryPath) {
  const currentEventButtons = await eventManager.getEventButtons();
  
  const eventsWithButtons = getAllEventsFromEventButtonsList(currentEventButtons);
  
  if (eventsWithButtons.has(eventName)) return;
  
  let categoryObject = currentEventButtons;
  
  for (const pathEntry of categoryPath) {
    if (!(pathEntry in categoryObject)) {
      categoryObject[pathEntry] = {};
    }
    
    categoryObject = categoryObject[pathEntry];
  }
  
  categoryObject[eventName] = 'button';
  
  await eventManager.setEventButtons(currentEventButtons);
}

// main > charts page updates > initial updating

export async function updateChartsSectionMainEventsUpdate() {
  updateEventVars();
  updateChartsSectionMappingSelect();
}

function updateChartsSectionMappingSelect() {
  const oldValue = EVENT_MAPPINGS_SELECT.value;
  
  removeAllChildren(EVENT_MAPPINGS_SELECT);
  
  for (const eventMapping in eventMappings) {
    const mappingOption = document.createElement('option');
    mappingOption.textContent = eventMapping;
    mappingOption.setAttribute('value', eventMapping);
    if (eventMapping == oldValue) {
      mappingOption.setAttribute('selected', '');
    }
    
    EVENT_MAPPINGS_SELECT.appendChild(mappingOption);
  }
  
  EVENT_MAPPINGS_SELECT.value = oldValue;
  
  if (EVENT_MAPPINGS_SELECT.value == '' && oldValue != '') {
    const eventMappingsArr = Object.keys(eventMappings);
    
    if (eventMappingsArr.length > 0) {
      EVENT_MAPPINGS_SELECT.value = eventMappingsArr[0];
    }
  }
}

// main > charts page updates > main updating

export const updateChartsSection = asyncManager.wrapAsyncFunctionWithButton(
  'updateChartsSection',
  REFRESH_CHARTS_BTN,
  async () => {
    await fillParsedEvents();
    updateWeekSelect();
    updateChartsSectionRenderingOnly();
  }
);

function updateWeekSelect() {
  // clear out select
  removeAllChildren(WEEK_PICKER_DIV_SELECT);
  
  for (let weekIndex = 0; weekIndex < parsedEvents.weekly_stats.length; weekIndex++) {
    const weekDateString = parsedEvents.weekly_stats[weekIndex][0];
    
    const weekOption = document.createElement('option');
    weekOption.textContent = `Week of ${weekDateString}`;
    weekOption.setAttribute('value', weekIndex);
    if (weekIndex == parsedEvents.weekly_stats.length - 1) {
      weekOption.setAttribute('selected', '');
    }
    
    WEEK_PICKER_DIV_SELECT.appendChild(weekOption);
  }
}

export function updateChartsSectionRenderingOnly() {
  updateTableAndWeekStatsDisplay();
  updateAllStatsDisplay();
}

export function updateTableAndWeekStatsDisplay() {
  const weekData = parsedEvents.weekly_stats[WEEK_PICKER_DIV_SELECT.value];
  
  const startDayMiddleMillis = new Date(weekData[0]).getTime() + 12 * 3600 * 1000;
  
  for (let day = 0; day < 7; day++) {
    const dayMiddleMillis = startDayMiddleMillis + 24 * 3600 * 1000 * day;
    const dayString = dateToDateString(new Date(dayMiddleMillis));
    
    const dayData = parsedEvents.day_events.get(dayString) ?? [];
    
    const dayTd = tableTds[day];
    
    removeAllChildrenButOne(dayTd);
    
    dayData.forEach((x, i) => {
      const eventDiv = document.createElement('div');
      
      if (i == 0 && x[1] != 0) {
        eventDiv.style.marginTop = `${x[1] / 86_400 * TABLE_DATA_FULL_HEIGHT}rem`;
      }
      
      eventDiv.style.height = `${x[2] / 86_400 * TABLE_DATA_FULL_HEIGHT}rem`;
      
      let eventDivColors;
      
      switch (getRadioButtonValue('collapse_table_by')) {
        case 'None':
          eventDivColors = getEventColors(x[0]);
          break;
        
        case 'Identical Colors':
          eventDivColors = getEventUniqueColors(x[0]);
          break;
        
        case 'Main Event':
          eventDivColors = getEventColors(getEventSingle(x[0]));
          break;
      }
      
      if (eventDivColors.length == 1) {
        eventDiv.style.backgroundColor = eventDivColors[0];
      } else {
        eventDiv.style.background = `repeating-linear-gradient(45deg, ${eventDivColors.map((y, i) => `${y}${i == 0 ? '' : ' ' + TABLE_STRIPE_WIDTH * i + 'rem'}, ${y} ${TABLE_STRIPE_WIDTH * (i + 1)}rem`).join(', ')})`;
      }
      
      dayTd.appendChild(eventDiv);
    });
  }
  
  const totalTimeSeconds = updateStatsDisplay_Helper(weekData[1], STATS_DIV);
  
  TOTAL_TIME_P.textContent = `Total: ${(totalTimeSeconds / 86_400 / 7 * 100).toFixed(3).padStart(6, '0')}% (${(Math.floor(totalTimeSeconds / 3_600) + '').padStart(2, '0')}:${(Math.floor(totalTimeSeconds / 60 % 60) + '').padStart(2, '0')} / 168:00)`;
}

function updateAllStatsDisplay() {
  const totalTimeSeconds = updateStatsDisplay_Helper(parsedEvents.all_time_stats, ALL_TIME_STATS_DIV);
  
  ALL_TIME_TOTAL_TIME_P.textContent = `Total: ${(totalTimeSeconds / 86_400 / 7).toFixed(3)} weeks (${(Math.floor(totalTimeSeconds / 3_600) + '').padStart(2, '0')}:${(Math.floor(totalTimeSeconds / 60 % 60) + '').padStart(2, '0')})`;
}

function updateStatsDisplay_Helper_RecalculatePercentages(statsArr) {
  return Object.entries(
      statsArr.reduce((a, c) => {
        if (c[0] in a) {
          a[c[0]][0] += c[1];
          a[c[0]][1] += c[2];
        } else a[c[0]] = [c[1], c[2]];
        return a;
      }, {})
    )
    .map(x => [x[0], x[1][0], x[1][1]])
    .sort((a, b) => b[1] - a[1]); // reversed order
}

function updateStatsDisplay_Helper(statsArr, statsElem) {
  removeAllChildren(statsElem);
  
  // if collapse event groups is checked, stats should only list event groups not individual events
  switch (getRadioButtonValue('collapse_stats_by')) {
    case 'None':
      break;
    
    case 'Main Event':
      statsArr = updateStatsDisplay_Helper_RecalculatePercentages(
        statsArr
          .map(entry => [getEventSingle(entry[0]), entry[1], entry[2]])
      );
      break;
    
    case 'Group':
      statsArr = updateStatsDisplay_Helper_RecalculatePercentages(
        statsArr
          .map(entry => [getEventGroupSingle(entry[0]), entry[1], entry[2]])
      );
      break;
  }
  
  let totalTimeSeconds = 0;
  
  for (const entry of statsArr) {
    const spanElem = document.createElement('span');
    
    const spanElemColorBlock = document.createElement('span');
    spanElemColorBlock.style.minWidth = `${STATS_ENTRY_COLOR_BLOCK_WIDTH}rem`;
    
    const spanElemTextNode = document.createTextNode(`${entry[2].toFixed(3).padStart(6, '0')}% (${(Math.floor(entry[1] / 3_600) + '').padStart(2, '0')}:${(Math.floor(entry[1] / 60 % 60) + '').padStart(2, '0')}) ${entry[0]}`);
    
    spanElem.appendChild(spanElemColorBlock);
    spanElem.appendChild(spanElemTextNode);
    
    let expectedColor;
    
    switch (getRadioButtonValue('collapse_stats_by')) {
      case 'None':
        expectedColor = getEventColor(entry[0]);
        break;
      
      case 'Main Event':
        expectedColor = getEventColor(entry[0]);
        break;
      
      case 'Group':
        expectedColor = getEventGroupColor(entry[0]);
        break;
    }
    
    spanElemColorBlock.style.backgroundColor = expectedColor;
    spanElem.style.color = expectedColor;
    spanElem.style.gap = `${STATS_ENTRY_GAP_WIDTH}rem`;
    
    // must add elem to DOM before able to read its color
    statsElem.appendChild(spanElem);
    
    // if average color value of element is over 192, give it a black background for contrast
    if (
      (/rgb\(([0-9]+), ([0-9]+), ([0-9]+)\)/.exec(getComputedStyle(spanElem).color) ?? [])
      .slice(1)
      .map(x => parseInt(x))
      .reduce((a, b) => a + b, 0) / 3 > 160
    ) {
      spanElem.style.backgroundColor = 'rgb(170, 170, 170)';
    }
    
    totalTimeSeconds += entry[1];
  }
  
  totalTimeSeconds = Math.round(totalTimeSeconds * 1000) / 1000;
  
  return totalTimeSeconds;
}

// main > data page updates

export const updateDataSectionDisplay = asyncManager.wrapAsyncFunctionWithButton(
  'updateDataSectionDisplay',
  DATA_SECTION_SHOW_DUPLICATES,
  async () => {
    // put array contents on data_div
    let eventsArr, backtemporalEvents;
    
    const maxDisplayedEvents = dataPageEventsShown.get();
    
    if (maxDisplayedEvents != Infinity) {
      // trim events list
      
      const numEvents = await eventManager.getNumEvents();
      const startIndex = Math.max(numEvents - maxDisplayedEvents, 0);
      const stopIndex = numEvents;
      
      eventsArr = await eventManager.getEventsSlice(startIndex, stopIndex);
      
      backtemporalEvents = new Set(
        (await eventManager.getBacktemporalEventIndices())
          .filter(x => x >= startIndex)
          .map(x => eventsArr[x - startIndex])
      );
    } else {
      // dont trim events list
      
      eventsArr = await eventManager.getAllEvents();
      
      backtemporalEvents = new Set(
        (await eventManager.getBacktemporalEventIndices())
          .map(x => eventsArr[x])
      );
    }
    
    if (eventsArr.length > 0) {
      let processedEventsArr = eventsArr;
      
      // hide deleted events
      if (!DATA_SECTION_SHOW_REMOVED.checked) {
        processedEventsArr = processedEventsArr.filter(x => x[2]);
      }
      
      // hide duplicates
      if (!DATA_SECTION_SHOW_DUPLICATES.checked) {
        const newProcessedEventsArr = [];
        
        let lastEventName = null, lastEventAnnotation = null, lastEventVisible = null;
        
        for (const event of processedEventsArr) {
          if (event[1] != lastEventName || event[4] != lastEventAnnotation || event[2] != lastEventVisible) {
            newProcessedEventsArr.push(event);
            lastEventName = event[1];
            lastEventAnnotation = event[4];
            lastEventVisible = event[2];
          }
        }
        
        processedEventsArr = newProcessedEventsArr;
      }
      
      // hide backtemporal events
      if (!DATA_SECTION_SHOW_BACKTEMPORAL.checked) {
        processedEventsArr = processedEventsArr.filter(x => !backtemporalEvents.has(x));
      }
      
      removeAllChildren(DATA_DIV);
      
      let eventSpanText = '';
      let lastHidden = null, lastBacktemporal = null;
      
      const addSpan = () => {
        if (eventSpanText.length <= 0) {
          return;
        }
        
        const eventSpan = document.createElement('span');
        
        if (lastHidden) {
          // event is hidden
          eventSpan.classList.add('data_page_hidden');
        }
        
        if (lastBacktemporal) {
          // event is backtemporal
          eventSpan.classList.add('data_page_backtemporal');
        }
        
        eventSpan.textContent = eventSpanText;
        
        DATA_DIV.appendChild(eventSpan);
        
        eventSpanText = '';
      };
      
      processedEventsArr.forEach(x => {
        let eventString = `${x[0]}: ${x[1]}`;
        
        if (x.length > 4) {
          // event has annotation
          eventString += '\n  ';
          
          if (DATA_VIEW_ADDL_INFO_BIG_INDENT) {
            eventString += ' '.repeat(36);
          }
          
          eventString += `Addl. Info: ${x[4]}`;
        }
        
        const currentHidden = !x[2];
        const currentBacktemporal = backtemporalEvents.has(x);
        
        if (currentHidden != lastHidden || currentBacktemporal != lastBacktemporal) {
          addSpan();
          
          lastHidden = currentHidden;
          lastBacktemporal = currentBacktemporal;
        }
        
        if (eventSpanText.length <= 0) {
          eventSpanText = eventString;
        } else {
          eventSpanText += '\n' + eventString;
        }
      });
      
      addSpan();
    } else {
      DATA_DIV.textContent = 'No Events';
    }
    
    checkDataSectionScrollHeight();
  }
)

// extras > main page updates

export const refreshStorageCapacityView = asyncManager.wrapAsyncFunction({
  taskName: 'refreshStorageCapacityView',
  groupNames: ['storage'],
  critical: true,
  alreadyRunningBehavior: 'stop',
  exclusive: 'group',
  enterHandlers: [
    () => {
      STORAGE_REFRESH_VIEW_BTN.setAttribute('disabled', '');
      STORAGE_RECALCULATE_MAX_BTN.setAttribute('disabled', '');
      ALL_STORAGE_REFRESH_VIEW_BTN.setAttribute('disabled', '');
      ALL_STORAGE_RECALCULATE_MAX_BTN.setAttribute('disabled', '');
    },
  ],
  exitHandlers: [
    () => {
      STORAGE_REFRESH_VIEW_BTN.removeAttribute('disabled');
      STORAGE_RECALCULATE_MAX_BTN.removeAttribute('disabled');
      ALL_STORAGE_REFRESH_VIEW_BTN.removeAttribute('disabled');
      ALL_STORAGE_RECALCULATE_MAX_BTN.removeAttribute('disabled');
    },
  ],
}, async () => {
  try {
    storageUsedMeter.blankStorageCapacityView();
    
    const report = await storageManager.mediumSpaceReport(x => storageUsedMeter.setStorageCalcProgress(x));
    
    storageUsedMeter.setStorageCapacityView(report.totalBytes, report.usedBytes, report.freeBytes);
  } catch (e) {
    if (!storageErrorPrinted) {
      alert(e.toString());
      setStorageErrorPrinted(true);
    }
    
    throw e;
  }
});

export const resetAndRefreshStorageCapacityView = asyncManager.wrapAsyncFunction({
  taskName: 'resetAndRefreshStorageCapacityView',
  groupNames: ['storage'],
  critical: true,
  alreadyRunningBehavior: 'stop',
  exclusive: 'group',
  enterHandlers: [
    () => {
      STORAGE_REFRESH_VIEW_BTN.setAttribute('disabled', '');
      STORAGE_RECALCULATE_MAX_BTN.setAttribute('disabled', '');
      ALL_STORAGE_REFRESH_VIEW_BTN.setAttribute('disabled', '');
      ALL_STORAGE_RECALCULATE_MAX_BTN.setAttribute('disabled', '');
    },
  ],
  exitHandlers: [
    () => {
      STORAGE_REFRESH_VIEW_BTN.removeAttribute('disabled');
      STORAGE_RECALCULATE_MAX_BTN.removeAttribute('disabled');
      ALL_STORAGE_REFRESH_VIEW_BTN.removeAttribute('disabled');
      ALL_STORAGE_RECALCULATE_MAX_BTN.removeAttribute('disabled');
    },
  ],
}, async () => {
  // reset storage error flag since user requested refresh
  setStorageErrorPrinted(false);
  
  storageUsedMeter.blankStorageCapacityView();
  
  if ((await storageManager.getMediumFormat()) == 'LocalStorage') {
    await localStorageInfoRecalculate(x => storageUsedMeter.setStorageCalcProgress(x));
  }
  
  try {
    const report = await storageManager.mediumSpaceReport();
    
    storageUsedMeter.setStorageCapacityView(report.totalBytes, report.usedBytes, report.freeBytes);
  } catch (e) {
    if (!storageErrorPrinted) {
      alert(e.toString());
      setStorageErrorPrinted(true);
    }
    
    throw e;
  }
});

// extras > storage page updates

export const refreshAllStorageCapacityView = asyncManager.wrapAsyncFunction({
  taskName: 'refreshAllStorageCapacityView',
  groupNames: ['storage'],
  critical: true,
  alreadyRunningBehavior: 'stop',
  exclusive: 'group',
  enterHandlers: [
    () => {
      STORAGE_REFRESH_VIEW_BTN.setAttribute('disabled', '');
      STORAGE_RECALCULATE_MAX_BTN.setAttribute('disabled', '');
      ALL_STORAGE_REFRESH_VIEW_BTN.setAttribute('disabled', '');
      ALL_STORAGE_RECALCULATE_MAX_BTN.setAttribute('disabled', '');
    },
  ],
  exitHandlers: [
    () => {
      STORAGE_REFRESH_VIEW_BTN.removeAttribute('disabled');
      STORAGE_RECALCULATE_MAX_BTN.removeAttribute('disabled');
      ALL_STORAGE_REFRESH_VIEW_BTN.removeAttribute('disabled');
      ALL_STORAGE_RECALCULATE_MAX_BTN.removeAttribute('disabled');
    },
  ],
}, async () => {
  try {
    localStorageUsedMeter.blankStorageCapacityView();
    
    const report = await localStorageReport(x => localStorageUsedMeter.setStorageCalcProgress(x));
    
    localStorageUsedMeter.setStorageCapacityView(report.totalBytes, report.usedBytes, report.freeBytes);
    
    await refreshTotalStorageCapacityView();
  } catch (e) {
    if (!allStorageErrorPrinted) {
      alert(e.toString());
      setAllStorageErrorPrinted(true);
    }
    
    throw e;
  }
});

export const resetAndRefreshAllStorageCapacityView = asyncManager.wrapAsyncFunction({
  taskName: 'resetAndRefreshAllStorageCapacityView',
  groupNames: ['storage'],
  critical: true,
  alreadyRunningBehavior: 'stop',
  exclusive: 'group',
  enterHandlers: [
    () => {
      STORAGE_REFRESH_VIEW_BTN.setAttribute('disabled', '');
      STORAGE_RECALCULATE_MAX_BTN.setAttribute('disabled', '');
      ALL_STORAGE_REFRESH_VIEW_BTN.setAttribute('disabled', '');
      ALL_STORAGE_RECALCULATE_MAX_BTN.setAttribute('disabled', '');
    },
  ],
  exitHandlers: [
    () => {
      STORAGE_REFRESH_VIEW_BTN.removeAttribute('disabled');
      STORAGE_RECALCULATE_MAX_BTN.removeAttribute('disabled');
      ALL_STORAGE_REFRESH_VIEW_BTN.removeAttribute('disabled');
      ALL_STORAGE_RECALCULATE_MAX_BTN.removeAttribute('disabled');
    },
  ],
}, async () => {
  // reset all storage error flag since user requested refresh
  setAllStorageErrorPrinted(false);
  
  localStorageUsedMeter.blankStorageCapacityView();
  
  await localStorageInfoRecalculate(x => localStorageUsedMeter.setStorageCalcProgress(x));
  
  try {
    const report = await localStorageReport();
    
    localStorageUsedMeter.setStorageCapacityView(report.totalBytes, report.usedBytes, report.freeBytes);
    
    await refreshTotalStorageCapacityView();
  } catch (e) {
    if (!allStorageErrorPrinted) {
      alert(e.toString());
      setAllStorageErrorPrinted(true);
    }
    
    throw e;
  }
});

async function refreshTotalStorageCapacityView() {
  // update total storage progress
  
  const storageUsed = await navigator.storage.estimate();
  
  totalStorageUsedMeter.setStorageCapacityView(storageUsed.quota, storageUsed.usage, storageUsed.quota - storageUsed.usage);
  
  // update other stats
  
  const numEvents = await eventManager.getNumEvents();
  
  const now = Date.now();
  let startTime = (await eventManager.getEventByIndex(0))?.[0];
  if (startTime == null) {
    startTime = now;
  } else {
    startTime = dateStringToDate(startTime).getTime();
  }
  const days = (now - startTime) / 86400 / 1000;
  
  const chars = await storageManager.getUsedSizeInChars();
  const bytes = await storageManager.getUsedSizeInBytes();
  
  const report = await storageManager.mediumSpaceReport();
  const bytesDisk = report.usedBytes;
  const availableBytes = report.freeBytes;
  const totalBytes = report.totalBytes;
  
  const percentFull = bytesDisk / totalBytes;
  const totalDays = days / percentFull;
  const daysTillFull = totalDays - days;
  
  STORAGE_DATA_EVENTS.textContent = `${commaifyDecimal(numEvents)} events`;
  STORAGE_DATA_DAYS.textContent = `${commaifyDecimal(days, 3)} days`;
  STORAGE_DATA_EVENTS_PER_DAY.textContent = `${commaifyDecimal(numEvents / days, 3)} events / day`;
  STORAGE_DATA_CHARACTERS.textContent = `${commaifyDecimal(chars)} chars`;
  STORAGE_DATA_BYTES.textContent = `${commaifyDecimal(bytes)} bytes`;
  STORAGE_DATA_BYTES_ON_DISK.textContent = `${commaifyDecimal(bytesDisk)} bytes`;
  STORAGE_DATA_AVAILABLE_BYTES.textContent = `${commaifyDecimal(availableBytes)} bytes`;
  STORAGE_DATA_TOTAL_BYTES.textContent = `${commaifyDecimal(totalBytes)} bytes`;
  STORAGE_DATA_BYTES_PER_EVENT.textContent = `${commaifyDecimal(bytes / numEvents, 3)} bytes / event`;
  STORAGE_DATA_BYTES_PER_DAY.textContent = `${commaifyDecimal(bytes / days, 3)} bytes / day`;
  STORAGE_DATA_PERCENT_FULL.textContent = `${commaifyDecimal(percentFull * 100, 5)}%`;
  STORAGE_DATA_DAYS_TILL_FULL.textContent = `${commaifyDecimal(daysTillFull, 3)} days`;
  STORAGE_DATA_TOTAL_DAYS_TILL_FULL.textContent = `${commaifyDecimal(totalDays, 3)} days`;
}

// extras > raw data page updates

export function updateRawDataDisplay() {
  // put raw data contents on raw_data_text
  rawDataLoad();
}

// extras > settings page updates

// async function updateSettingsPageMediumSelect() {
//   const medium = await eventManager.getMediumFormat();
  
//   switch (medium) {
//     case 'LocalStorage':
//       STORAGE_MEDIUM_SELECT.value = 'LocalStorage';
//       break;
    
//     case 'OPFS':
//       STORAGE_MEDIUM_SELECT.value = 'Origin Private File System';
//       break;
//   }
// }

export function updateSettingsPageVersionSelect() {
  const version = eventManager.getMediumVer();
  
  if (version.major == 1 && version.minor == 0 && version.format == 'json') {
    STORAGE_VERSION_SELECT.value = 'V1';
  } else if (version.major == 1 && version.minor == 0 && version.format == 'json utf-8') {
    STORAGE_VERSION_SELECT.value = 'V1 UTF-8';
  } else if (version.major == 2 && version.minor == 0 && version.format == 'json') {
    STORAGE_VERSION_SELECT.value = 'V2';
  } else if (version.major == 2 && version.minor == 0 && version.format == 'json utf-8') {
    STORAGE_VERSION_SELECT.value = 'V2 UTF-8';
  } else if (version.major == 3 && version.minor == 0 && version.format == 'json') {
    STORAGE_VERSION_SELECT.value = 'V3';
  } else if (version.major == 3 && version.minor == 0 && version.format == 'json utf-8') {
    STORAGE_VERSION_SELECT.value = 'V3 UTF-8';
  }/* else if (version.major == 3 && version.minor == 0 && version.format == 'binary') {
    STORAGE_VERSION_SELECT.value = 'V3 Binary';
  }*/
}

export const updateSettingsPagePersistenceStatus = asyncManager.wrapAsyncFunction({
  taskName: 'updateSettingsPagePersistenceStatus',
  groupNames: ['persistence'],
  critical: true,
  alreadyRunningBehavior: 'wait',
  exclusive: 'group',
}, async () => {
  let persistStatus;
  
  try {
    persistStatus = (await navigator.storage.persisted()) ? 'yes' : 'no';
  } catch {
    persistStatus = 'error';
  }
  
  PERSISTENCE_STATUS.textContent = persistStatus;
});

// page switch convenience functions

export function switchPage(buttonElem) {
  mainPageManager.switchPage(buttonElem.textContent);
}

export function switchExtrasPage(buttonElem) {
  const buttonText = buttonElem.textContent;
  
  if (buttonText == 'Back to Main Page') {
    extrasPageManager.switchPage('Main');
  } else {
    extrasPageManager.switchPage(buttonText);
  }
}

// scroll button functions

export function checkDataSectionScrollHeight() {
  if (DATA_SECTION_DIV.scrollHeight >= SCROLL_ASSIST_BUTTONS_MIN_SCROLL_HEIGHT) {
    showScrollButtons();
  } else {
    hideScrollButtons();
  }
}

function showScrollButtons() {
  SCROLL_TO_TOP_BTN.style.display = '';
  SCROLL_TO_BOTTOM_BTN.style.display = '';
}

export function hideScrollButtons() {
  SCROLL_TO_TOP_BTN.style.display = 'none';
  SCROLL_TO_BOTTOM_BTN.style.display = 'none';
}

export function performScrollToTop() {
  const currentHtmlElem = mainPageManager.getCurrentPageHTMLElem();
  
  currentHtmlElem.scrollTop = 0;
}

export function performScrollToBottom() {
  const currentHtmlElem = mainPageManager.getCurrentPageHTMLElem();
  
  currentHtmlElem.scrollTop = currentHtmlElem.scrollHeight;
}
