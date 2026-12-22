import {
  EVENTS_EVENT_BTN,
  EVENTS_NIL_BTN,
  SCROLL_TO_TOP_BUTTON,
} from './constant_elems.mjs';
import { addEvent } from './func_events.mjs';
import { performScrollToTop } from './func_ui_updates.mjs';

export function initOnClick() {
  SCROLL_TO_TOP_BUTTON.addEventListener('click', () => { performScrollToTop(); });
  
  [
    EVENTS_NIL_BTN,
    EVENTS_EVENT_BTN,
    events_event_in_category_btn,
    events_event_in_sub_category_btn,
  ].map(
    elem =>
      elem.addEventListener(
        'click',
        () => {
          addEvent.bind(null, elem);
        }
      )
  );
}
