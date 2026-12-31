import { EVENT_MAPPINGS_SELECT } from './constant_elems.mjs';
import {
  EDIT_PRETTIFY_LINE_LIMIT,
  EVENT_MAPPINGS_DEFAULT_EVENT_GROUP,
  EVENT_MAPPINGS_DEFAULT_EVENT_GROUP_COLOR,
  EVENT_NOTHING,
  MULTI_EVENT_SPLIT,
} from './constants.mjs';
import {
  eventPriorities,
  eventMappings,
  toggleEventsSet,
} from './globals.mjs';

export function dateToFullString(dateObj) {
  return `${dateObj.getFullYear()}-${(dateObj.getMonth() + 1 + '').padStart(2, '0')}-${(dateObj.getDate() + '').padStart(2, '0')} ${((dateObj.getHours() % 12 + 11) % 12 + 1 + '').padStart(2, '0')}:${(dateObj.getMinutes() + '').padStart(2, '0')}:${(dateObj.getSeconds() + '').padStart(2, '0')}.${(dateObj.getMilliseconds() + '').padStart(3, '0')} ${dateObj.getHours() >= 12 ? 'PM' : 'AM'} UTC${dateObj.getTimezoneOffset() > 0 ? '-' : '+'}${(Math.floor(Math.abs(dateObj.getTimezoneOffset()) / 60) + '').padStart(2, '0')}:${(Math.abs(dateObj.getTimezoneOffset()) % 60 + '').padStart(2, '0')}`;
}

// tz offset is in minutes. UTC-XX:XX is negative. this is the opposite of Date.getTimezoneOffset()
export function dateToFullStringWithOffset(dateObj, offset) {
  dateObj = new Date(dateObj.getTime() + offset * 60000);
  
  return `${dateObj.getUTCFullYear()}-${(dateObj.getUTCMonth() + 1 + '').padStart(2, '0')}-${(dateObj.getUTCDate() + '').padStart(2, '0')} ${((dateObj.getUTCHours() % 12 + 11) % 12 + 1 + '').padStart(2, '0')}:${(dateObj.getUTCMinutes() + '').padStart(2, '0')}:${(dateObj.getUTCSeconds() + '').padStart(2, '0')}.${(dateObj.getUTCMilliseconds() + '').padStart(3, '0')} ${dateObj.getUTCHours() >= 12 ? 'PM' : 'AM'} UTC${offset > 0 ? '+' : '-'}${(Math.floor(Math.abs(offset) / 60) + '').padStart(2, '0')}:${(Math.abs(offset) % 60 + '').padStart(2, '0')}`;
}

export function dateToDateString(dateObj) {
  return `${dateObj.getFullYear()}-${(dateObj.getMonth() + 1 + '').padStart(2, '0')}-${(dateObj.getDate() + '').padStart(2, '0')}`;
}

export function dateStringToDate(dateStr) {
  const dateStrSplit = dateStr.split(' ');
  const dateStrTimeSplit = dateStrSplit[1].split(':');
  const hoursUnclocked = dateStrTimeSplit[0] == '12' ? 0 : dateStrTimeSplit[0];
  
  return new Date(new Date(`${dateStrSplit[0]}T${((dateStrSplit[2] == 'PM' ? parseInt(hoursUnclocked) + 12 : hoursUnclocked) + '').padStart(2, '0')}:${dateStrTimeSplit[1]}:${dateStrTimeSplit[2]}Z`).getTime() + (dateStrSplit[3][3] == '-' ? -1 : 1) * (parseInt(dateStrSplit[3].slice(4, 6)) * 60 + parseInt(dateStrSplit[3].slice(7, 9))) * -60_000);
}

// returns tz offset in minutes. UTC-XX:XX is negative. this is the opposite of Date.getTimezoneOffset()
export function dateStringToTZOffset(dateStr) {
  const dateStrSplit = dateStr.split(' ');
  
  return (dateStrSplit[3][3] == '-' ? -1 : 1) * (parseInt(dateStrSplit[3].slice(4, 6)) * 60 + parseInt(dateStrSplit[3].slice(7, 9)));
}

export function prettifyBytes(bytes) {
  if (bytes < 2 ** 10 * 15) {
    return commaifyDecimal(bytes, 0) + ' B';
  } else if (bytes < 2 ** 20 * 15) {
    return commaifyDecimal(bytes / 2 ** 10, 0) + ' KB';
  } else if (bytes < 2 ** 30 * 15) {
    return commaifyDecimal(bytes / 2 ** 20, 0) + ' MB';
  } else {
    return commaifyDecimal(bytes / 2 ** 30, 0) + ' GB';
  }
}

export function commaifyDecimal(num, precision) {
  num = String(num).split('.');
  
  if (precision == null) {
    if (num.length > 1) {
      return `${Number(num[0]).toLocaleString()}.${num[1]}`;
    } else {
      return Number(num[0]).toLocaleString();
    }
  } else if (precision == 0) {
    return Number(num[0]).toLocaleString();
  } else {
    if (!Number.isFinite(Number(num[0]))) {
      return Number(num[0]).toLocaleString();
    } else if (num.length > 1) {
      return `${Number(num[0]).toLocaleString()}.${Number('0.' + num[1]).toFixed(precision).slice(2)}`;
    } else {
      return `${Number(num[0]).toLocaleString()}.${'0'.repeat(precision)}`;
    }
  }
}

function getEvents(eventName) {
  return eventName.split(MULTI_EVENT_SPLIT);
}

function getEventGroups(eventName) {
  const eventToGroupMapping = eventMappings.get(EVENT_MAPPINGS_SELECT.value).eventToGroup;
  
  return getEvents(eventName).map(eventNameEntry => {
    if (eventNameEntry in eventToGroupMapping) {
      return eventToGroupMapping[eventNameEntry];
    } else {
      return EVENT_MAPPINGS_DEFAULT_EVENT_GROUP;
    }
  });
}

function getEventGroup(eventNameSingle) {
  const eventToGroupMapping = eventMappings.get(EVENT_MAPPINGS_SELECT.value).eventToGroup;
  
  if (eventNameSingle in eventToGroupMapping) {
    return eventToGroupMapping[eventNameSingle];
  } else {
    return EVENT_MAPPINGS_DEFAULT_EVENT_GROUP;
  }
}

// gets the event with highest priority from a list
export function getEventSingle(eventName) {
  return getEvents(eventName).map(x => [x, eventPriorities[x]]).reduce((a, c) => c[1] > a[1] ? c : a)[0];
}

export function getEventGroupSingle(eventName) {
  return getEventGroup(getEventSingle(eventName));
}

function getEventGroupColors(groupNames) {
  return groupNames.map(getEventGroupColor);
}

export function getEventGroupColor(groupName) {
  const groupToColorMapping = eventMappings.get(EVENT_MAPPINGS_SELECT.value).groupToColor;
  
  if (groupName in groupToColorMapping) {
    return groupToColorMapping[groupName];
  } else {
    return groupToColorMapping[EVENT_MAPPINGS_DEFAULT_EVENT_GROUP] ?? EVENT_MAPPINGS_DEFAULT_EVENT_GROUP_COLOR;
  }
}

export function getEventColors(eventName) {
  const eventColors = getEventGroupColors(getEventGroups(eventName));
  
  if (eventColors.length == 0) {
    return eventColors;
  } else {
    if (eventColors.every(x => x == eventColors[0])) {
      return [eventColors[0]];
    } else {
      return eventColors;
    }
  }
}

export function getEventUniqueColors(eventName) {
  return Array.from(new Set(getEventGroupColors(getEventGroups(eventName))));
}

export function getEventColor(eventName) {
  return getEventGroupColor(getEventGroupSingle(eventName));
}

export function eventArrOnlyToggles(eventNames) {
  return eventNames.reduce((a, c) => toggleEventsSet.has(c) ? a + 1 : a, 0) == eventNames.length;
}

// function eventStringToEventArr(eventString) {
//   return eventString.split(MULTI_EVENT_SPLIT).filter(x => x != EVENT_NOTHING);
// }

export function eventArrToEventString(eventArr) {
  if (eventArr.length == 0) {
    return EVENT_NOTHING;
  } else {
    return eventArr.join(MULTI_EVENT_SPLIT);
  }
}

export function normalizeSlice(start, end, length) {
  if (start == null) start = 0;
  if (end == null) end = length;
  
  if (start < 0) start = length + start - 1;
  if (end < 0) end = length + end - 1;
  
  if (start < 0) start = 0;
  if (start >= length) start = length - 1;
  
  if (end < 0) end = 0;
  if (end >= length) end = length;
  
  return [start, end];
}

export function prettifyJson(jsonValue, depth) {
  if (depth == null) depth = 0;
  
  let json;
  
  if (typeof jsonValue == 'string') {
    if (jsonValue.startsWith('+')) {
      json = jsonValue.slice(1);
    } else {
      try {
        json = JSON.parse(jsonValue);
      } catch {
        alert('Error: raw data not json');
        throw new Error('raw data not json');
      }
    }
  } else {
    json = jsonValue;
  }
  
  const newJsonString = JSON.stringify(json);
  
  if (newJsonString.length > EDIT_PRETTIFY_LINE_LIMIT) {
    if (Array.isArray(json)) {
      return '[\n' +
        json.map(
          x =>
            '  '.repeat(depth + 1) +
              prettifyJson(typeof x == 'string' ? '+' + x : x, depth + 1)
        )
          .join(',\n') +
        '\n' +
        '  '.repeat(depth) +
        ']';
    } else if (typeof json == 'object') {
      return '{\n' +
        Object.entries(json)
          .map(
            ([k, v]) =>
              '  '.repeat(depth + 1) +
            `${JSON.stringify(k)}: ${prettifyJson(typeof v == 'string' ? '+' + v : v, depth + 1)}`
          )
          .join(',\n') +
        '\n' +
        '  '.repeat(depth) +
        '}';
    } else {
      return newJsonString;
    }
  } else {
    return newJsonString;
  }
}
