# Data storage format v4

```
this version is a slight modificaiton of v3 that stores data using IndexedDB

note: all numbers are stored as strings if they are outside the safe integer range (in principle, in practice it doesnt matter so its not implemented)

database:
  version: 4
  
  object store other data:
    data:
      key: 0
      value: object {
        TODO: update stuff below this:
        ["eventNamesList"]: array: lists out every event name used by later code
          [
            string: event name string,
            ...
          ]
        ["eventButtonsKeyList"]: array: lists out every string in a button or category's name
          [
            string: button/category name string,
            ...
          ]
        ["eventButtons"]: array: arbitrarily nested listing of visible buttons corresponding to events
          [
            zero or more entries of the following format:
            array [
              [0] entry type:
                1 = button
                2 = toggle
                3 = seperator
                4 = button-custom-one-time
                5 = button-custom
                6 = category
              entry type button:
                [1] number (eventIndex): button's event index
              entry type toggle:
                [1] number (eventIndex): toggle's event index
              entry type seperator:
                nothing
              entry type button-custom-one-time:
                [1] number (eventButtonsKeyIndex): button's name index
              entry type button-custom:
                [1] number (eventButtonsKeyIndex): button's name index
                [2] array (categoryPath): path to category of custom button
                  [
                    zero or more entries of the following format:
                    number: eventButtonsKeyIndex,
                    ...
                  ]
              entry type category:
                [1] number (eventButtonsKeyIndex): category's name index
                [2] array (subcopy of eventButtons list)
            ],
            ...
          ]
        ["eventPriorities"]: array: list of events by priority
          (lower index is higher priority)
          [
            zero or more entries of the following format:
            number (eventIndex): index of event
            ...
          ]
        ["eventMappings"]: array: contains category mapping and coloring information
          [
            zero or more entries of the following format:
            array [
              [0] string: mapping name,
              [1] array (groupNamesList) [
                zero or more entries of the following format:
                string: group name string
              ],
              [2] array (eventToGroup) [
                zero or more entries of the following format:
                array: entry [
                  [0] number (eventIndex),
                  [1] number (groupNamesIndex),
                ],
                ...
              ],
              [3] array (groupToColor) [
                zero or more entries of the following format:
                array: entry [
                  [0] number (groupNamesIndex),
                  [1] number: color entry type,
                  entry type 0:
                    [2] number: css color name index,
                  entry type 1:
                    [2] number: red value,
                    [3] number: green value,
                    [4] number: blue value,
                  entry type 2:
                    [2] number: red value,
                    [3] number: green value,
                    [4] number: blue value,
                    [5] number: alpha value,
                  entry type 3:
                    [2] string: css color string,
                ],
              ],
            ],
            ...
          ]
      }
  
  object store events:
    key: array [
      number: timestamp,
        the number of milliseconds since 2023-08-23 UTC (this is in contrast to format V1 or V2 storing the timestamp in local time)
      number: duplication index (to separate identical keys),
    ]
    value: object {
      visible: boolean: visible flag
        used to hide "deleted" events so that the user can undelete them by pressing the undelete button (a purge button is also provided to irreversably remove all invisible events)
      manual: boolean: manually added / edited flag
        if this is true, it indicates an event that was added after the fact, or edited
      annotationExists: boolean: annotation exists
      timestampOffset: number: timestamp offset
        the number of minutes relative to utc of the event, as this is still useful information to know
        example:
          a number of 60 would mean UTC+01:00
      activeEvents: array: active events
        an array of the current active events
        [
          zero or more entries of the following format:
          string: event name
        ],
      if annotation exists:
        annotation: string: annotation
          an optional text description for the event, used if an extra clarification is needed
    }
  
  index eventNames:
    base object store: events
    key path: activeEvents

see binary documentation file for css color names and variable names explanation
```
