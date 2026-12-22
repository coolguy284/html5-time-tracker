import {
  BUTTON_DEVELOPER_MODE,
  EXIT_EXTRA_SETTINGS,
  EXIT_EXTRA_SETTINGS_DETAILS,
  SCHEDULE_TABLE_MAIN_SECTION_TIMES_DIV,
} from './constant_elems.mjs';
import {
  AUTO_GO_TO_BUTTON_DEVELOPER_PAGE,
  LOCALSTORAGE_MAIN_STORAGE_KEY,
  TABLE_DATA_FULL_HEIGHT,
  SESSIONSTORAGE_STORAGE_UPDATE_KEY,
} from './constants.mjs';
import {
  decreaseWeek,
  increaseWeek,
} from './func_charts.mjs';
import { dispatchStorageUpdate } from './func_events.mjs';
import {
  refreshStorageCapacityView,
  updateSettingsPagePersistenceStatus,
} from './func_ui_updates.mjs';
import {
  eventManager,
  extrasPageManager,
  globalEventTarget,
  mainPageManager,
  storageManager,
} from './globals.mjs';

export function init() {
  BUTTON_DEVELOPER_MODE.checked = false;
  SCHEDULE_TABLE_MAIN_SECTION_TIMES_DIV.style.height = `${TABLE_DATA_FULL_HEIGHT}rem`;
  
  addEventListener('keydown', evt => {
    // if on charts page and left or right arrow pressed, go to next or previous week
    if (mainPageManager.getCurrentPage() == 'Charts') {
      switch (evt.key) {
        case 'ArrowLeft':
          decreaseWeek();
          break;
        
        case 'ArrowRight':
          increaseWeek();
          break;
      }
    }
  });
  
  addEventListener('storage', evt => {
    if (evt.storageArea == localStorage) {
      if (evt.key == LOCALSTORAGE_MAIN_STORAGE_KEY) {
        dispatchStorageUpdate();
      }
    } else if (evt.storageArea == sessionStorage) {
      if (evt.key == SESSIONSTORAGE_STORAGE_UPDATE_KEY && evt.newValue == null) {
        dispatchStorageUpdate();
      }
    }
  });
  
  EXIT_EXTRA_SETTINGS_DETAILS.addEventListener('toggle', () => {
    EXIT_EXTRA_SETTINGS.style.display = EXIT_EXTRA_SETTINGS_DETAILS.open ? '' : 'none';
  });
  
  globalEventTarget.addEventListener('storageUpdate', async () => {
    if (await storageManager.getMediumFormat() == 'LocalStorage') {
      await eventManager.loadFromMediumOrFillWithDefault();
    }
  });
  
  mainPageManager.switchPage('Events');
  extrasPageManager.deactivateWithPage('Main');
  
  (async () => {
    await Promise.all([
      eventManager.loadFromMediumOrFillWithDefault(),
      refreshStorageCapacityView(),
      updateSettingsPagePersistenceStatus(),
    ]);
    
    if (AUTO_GO_TO_BUTTON_DEVELOPER_PAGE) {
      mainPageManager.switchPage('Extras');
      extrasPageManager.switchPage('Developer');
    }
  })();
}
