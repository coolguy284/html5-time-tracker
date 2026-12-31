import { prettifyJson } from './common.mjs';
import {
  EDIT_SHOW_EVENTS,
  EDIT_SHOW_OTHER_DATA,
  PSEUDO_RAW_DATA_TEXT,
  RELOAD_PSEUDO_RAW_DATA_BTN,
  RENDER_MODE,
  SET_PSEUDO_RAW_DATA_BTN,
} from './constant_elems.mjs';
import { EDIT_PAGE_TEXT_MODE_MAX_EVTS_PER_DAY } from './constants.mjs';
import {
  asyncManager,
  editPageEventsShown,
  eventManager,
} from './globals.mjs';
import { deepEqual } from './lib/deep_obj_funcs.mjs';
import {
  scrollToBottom,
  scrollToTop,
} from './lib/ui/funcs.mjs';

const getPseudoRawDataFromStorage = asyncManager.wrapAsyncFunction({
  taskName: 'getPseudoRawDataFromStorage',
  groupNames: ['storage'],
  critical: true,
  alreadyRunningBehavior: 'wait',
  exclusive: 'group',
}, async () => {
  let maxEventsShown = editPageEventsShown.get();
  
  if (!Number.isSafeInteger(maxEventsShown)) {
    maxEventsShown = Infinity;
  }
  
  if (maxEventsShown < 0) {
    maxEventsShown = 0;
  }
  
  let events;
  
  const numEvents = await eventManager.getNumEvents();
  
  if (numEvents > maxEventsShown) {
    const elidedNum = numEvents - maxEventsShown;
    
    events = [
      `<${elidedNum} event${elidedNum != 1 ? 's' : ''} elided>`,
      ...(await eventManager.getEventsSlice(elidedNum, numEvents)),
    ];
  } else {
    events = await eventManager.getAllEvents();
  }
  
  return {
    ...(
      EDIT_SHOW_OTHER_DATA.checked ?
        {
          eventButtons: await eventManager.getEventButtons(),
          eventPriorities: await eventManager.getEventPriorities(),
          eventMappings: Array.from((await eventManager.getEventMappings()).entries()),
        } :
        {}
    ),
    ...(
      EDIT_SHOW_EVENTS.checked ?
        { events } :
        {}
    ),
  };
});

const setPseudoRawDataInStorage = asyncManager.wrapAsyncFunction({
  taskName: 'setPseudoRawDataInStorage',
  groupNames: ['storage'],
  critical: true,
  alreadyRunningBehavior: 'wait',
  exclusive: 'group',
}, async (pseudoRawData) => {
  let eventsChecked = false;
  let otherDataChecked = false;
  
  if ('eventButtons' in pseudoRawData) {
    await eventManager.setEventButtons(pseudoRawData.eventButtons);
    
    otherDataChecked = true;
  }
  
  if ('eventPriorities' in pseudoRawData) {
    await eventManager.setEventPriorities(pseudoRawData.eventPriorities);
    
    otherDataChecked = true;
  }
  
  if ('eventMappings' in pseudoRawData) {
    await eventManager.setEventMappings(new Map(pseudoRawData.eventMappings));
    
    otherDataChecked = true;
  }
  
  if ('events' in pseudoRawData) {
    if (typeof pseudoRawData.events[0] == 'string') {
      const match = /^<(\d+) events? elided>$/.exec(pseudoRawData.events[0]);
      
      const startIndex = parseInt(match[1]);
      
      if (Number.isSafeInteger(startIndex)) {
        await eventManager.spliceAndAddEvents(startIndex, Infinity, pseudoRawData.events.slice(1));
      } else {
        alert('Index elided statement invalid');
      }
    } else {
      await eventManager.setAllEvents(pseudoRawData.events);
    }
    
    eventsChecked = true;
  }
  
  EDIT_SHOW_EVENTS.checked = eventsChecked;
  EDIT_SHOW_OTHER_DATA.checked = otherDataChecked;
});

function digitToBool(digit) {
  switch (digit) {
    case '0':
      return false;
    
    case '1':
      return true;
    
    case '-':
    default:
      return null;
  }
}

function boolToDigit(bool) {
  switch (bool) {
    case false:
      return '0';
    
    case true:
      return '1';
    
    case null:
    default:
      return '-';
  }
}

function editViewTextToObject(text) {
  const arr = text
    .trim()
    .split('\n\n\n')
    .map(x => x.trim())
    .filter(x => x.length > 0)
    .map(section => {
      const match = /^([a-zA-Z]+):\n?(.*)$/s.exec(section);
      
      if (!match) {
        return null;
      }
      
      const key = match[1];
      const value = match[2];
      
      switch (key) {
        case 'eventButtons':
        case 'eventPriorities':
        case 'eventMappings':
          try {
            return [key, JSON.parse(value)];
          } catch {
            return null;
          }
        
        case 'events': {
          let day, tz;
          
          const parsed = value.split('\n');
          
          const newParsed = [];
          
          for (const line of parsed) {
            let match2;
            
            if (/^<\d+ events? elided>$/.test(line)) {
              newParsed.push(line);
            } else if ((match2 = /^(\d+-\d{2}-\d{2}):$/.exec(line)) != null) {
              day = match2[1];
            } else if ((match2 = /^(\d+-\d{2}-\d{2}) (UTC[-+]\d+:\d{2}):$/.exec(line)) != null) {
              day = match2[1];
              tz = match2[2];
            } else if ((match2 = /^(UTC[-+]\d+:\d{2}):$/.exec(line)) != null) {
              tz = match2[1];
            } else if ((match2 = /^(\d{2}:\d{2}:\d{2}.\d{3} [AP]M) ([01-])([01-])( ?)(.*)$/.exec(line)) != null) {
              const time = match2[1];
              const visible = digitToBool(match2[2]);
              const estimate = digitToBool(match2[3]);
              const eventNameIsJson = match2[4] != ' ';
              let eventName;
              try {
                eventName = eventNameIsJson ? JSON.parse(match2[5]) : match2[5];
              } catch {
                return null;
              }
              
              newParsed.push([
                `${day} ${time} ${tz}`,
                eventName,
                visible,
                ...(
                  estimate != null ?
                    [estimate] :
                    []
                ),
              ]);
            } else if ((match2 = /^ ( ?)(.*)$/.exec(line)) != null) {
              const annotationIsJson = match2[1] != ' ';
              let annotation;
              try {
                annotation = annotationIsJson ? JSON.parse(match2[2]) : match2[2];
              } catch {
                return null;
              }
              
              if (newParsed.length <= 0) {
                return null;
              } else {
                const pastEvent = newParsed[newParsed.length - 1];
                
                if (typeof pastEvent == 'string') {
                  return null;
                } else {
                  pastEvent[4] = annotation;
                  
                  if (!(3 in pastEvent)) {
                    pastEvent[3] = null;
                  }
                }
              }
            } else if (line == '') {
              // nothing
            } else {
              return null;
            }
          }
          
          return [key, newParsed];
        }
        
        default:
          return null;
      }
    });
  
  if (arr.includes(null)) {
    return null;
  }
  
  return Object.fromEntries(arr);
}

function editViewObjectToText(obj) {
  let textValue = '';
  
  if ('eventButtons' in obj) {
    textValue += `eventButtons:\n${prettifyJson(obj.eventButtons)}\n\n\n`;
  }
  
  if ('eventPriorities' in obj) {
    textValue += `eventPriorities:\n${prettifyJson(obj.eventPriorities)}\n\n\n`;
  }
  
  if ('eventMappings' in obj) {
    textValue += `eventMappings:\n${prettifyJson(obj.eventMappings)}\n\n\n`;
  }
  
  if ('events' in obj) {
    textValue += 'events:\n\n';
    
    let trueEvents;
    
    if (typeof obj.events[0] == 'string') {
      trueEvents = obj.events.slice(1);
      textValue += `${obj.events[0]}\n\n`;
    } else {
      trueEvents = obj.events;
    }
    
    const textDays = [];
    let pastDay = null;
    let pastTZ = null;
    
    for (const event of trueEvents) {
      const tsSplit = event[0].split(' ');
      const day = tsSplit[0];
      const tz = tsSplit[3];
      
      if (tz != pastTZ) {
        textDays.push([
          `${day} ${tz}:\n`,
          [],
        ]);
      } else {
        if (day != pastDay) {
          textDays.push([
            `${day} ${tz}:\n`,
            [],
          ]);
        } else {
          // nothing
        }
      }
      
      pastDay = day;
      pastTZ = tz;
      
      if (textDays.length == 0) {
        textDays.push([
          `${day} ${tz}:\n`,
          [],
        ]);
      }
      
      let appendText = `${tsSplit[1]} ${tsSplit[2]} ${boolToDigit(event[2])}${boolToDigit(event[3])}`;
      
      if (JSON.stringify(event[1]).slice(1, -1) != event[1]) {
        appendText += `${JSON.stringify(event[1])}\n`;
      } else {
        appendText += ` ${event[1]}\n`;
      }
      
      if (event.length > 4) {
        if (JSON.stringify(event[4]).slice(1, -1) != event[4]) {
          appendText += ` ${JSON.stringify(event[4])}\n`;
        } else {
          appendText += `  ${event[4]}\n`;
        }
      }
      
      textDays[textDays.length - 1][1].push(appendText);
    }
    
    const textDaysProcessed = textDays
      .map(([day, events]) => {
        if (events.length < EDIT_PAGE_TEXT_MODE_MAX_EVTS_PER_DAY * 2) {
          return [[day, events]];
        } else {
          const numSections = Math.floor(events.length / EDIT_PAGE_TEXT_MODE_MAX_EVTS_PER_DAY);
          const sectionSize = Math.floor(events.length / numSections);
          
          const result = [];
          
          for (let i = 0; i < numSections; i++) {
            if (i == numSections - 1) {
              result.push([day, events.slice(i * sectionSize)]);
            } else {
              result.push([day, events.slice(i * sectionSize, (i + 1) * sectionSize)]);
            }
          }
          
          return result;
        }
      })
      .flat();
    
    textValue += textDaysProcessed.map(x => x[0] + x[1].join('')).join('\n');
  }
  
  return textValue.trim() + '\n';
}

export const setPseudoRawData = asyncManager.wrapAsyncFunctionWithButton(
  'setPseudoRawData',
  SET_PSEUDO_RAW_DATA_BTN,
  async () => {
    const inputText = PSEUDO_RAW_DATA_TEXT.value;
    
    let parsedJson;
    
    let textSecretlyJson = false;
    
    switch (RENDER_MODE.value) {
      case 'JSON':
        try {
          parsedJson = JSON.parse(inputText);
        } catch {
          alert('JSON invalid');
          return;
        }
        break;
      
      case 'Text-ish':
        if (inputText[0] == '{') {
          try {
            textSecretlyJson = true;
            
            parsedJson = JSON.parse(inputText);
          } catch {
            alert('JSON invalid');
            return;
          }
        } else {
          try {
            parsedJson = editViewTextToObject(inputText);
            
            if (parsedJson == null) {
              alert('Text form invalid');
              return;
            }
          } catch {
            alert('Text form invalid');
            return;
          }
        }
        break;
    }
    
    await setPseudoRawDataInStorage(parsedJson);
    
    switch (RENDER_MODE.value) {
      case 'JSON':
        // nothing
        break;
      
      case 'Text-ish':
        if (textSecretlyJson && ('fallbackFrom' in parsedJson)) {
          RENDER_MODE.value = 'JSON';
        } else {
          // nothing
        }
        break;
    }
  }
);

export const reloadPseudoRawData = asyncManager.wrapAsyncFunctionWithButton(
  'reloadPseudoRawData',
  RELOAD_PSEUDO_RAW_DATA_BTN,
  async () => {
    let storageData = await getPseudoRawDataFromStorage();
    
    let textValue;
    
    switch (RENDER_MODE.value) {
      case 'JSON':
        textValue = prettifyJson(storageData);
        break;
      
      case 'Text-ish':
        textValue = editViewObjectToText(storageData);
        
        // revert to json if text conversion failed somehow
        if (!deepEqual(editViewTextToObject(textValue), storageData)) {
          storageData = {
            fallbackFrom: 'Text-ish',
            ...storageData,
          };
          textValue = prettifyJson(storageData);
        }
        break;
    }
    
    PSEUDO_RAW_DATA_TEXT.value = textValue;
  }
);

export function editPageScrollToTop() {
  scrollToTop(PSEUDO_RAW_DATA_TEXT);
}

export function editPageScrollToBottom() {
  scrollToBottom(PSEUDO_RAW_DATA_TEXT);
}
