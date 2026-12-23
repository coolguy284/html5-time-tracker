import {
  CHARTS_DIV_BUTTON,
  CHARTS_SECTION_DIV,
  DATA_SECTION_DIV,
  DATA_DIV_BUTTON,
  DEVELOPER_SECTION_DIV,
  EDIT_SECTION_DIV,
  EDIT_DIV_BUTTON,
  EVENTS_DIV_BUTTON,
  EVENTS_SECTION_DIV,
  EXTRAS_DIV_BUTTON,
  EXTRAS_SECTION_DIV,
  EXTRAS_SECTION_MAIN_PAGE,
  RAW_DATA_SECTION_DIV,
  SETTINGS_SECTION_DIV,
  STORAGE_SECTION_DIV,
} from './constant_elems.mjs';
import { reloadPseudoRawData } from './func_edit.mjs';
import {
  checkDataSectionScrollHeight,
  hideScrollButtons,
  refreshAllStorageCapacityView,
  refreshStorageCapacityView,
  updateChartsSection,
  updateChartsSectionMainEventsUpdate,
  updateCurrentEventButtonHighlight,
  updateCurrentEventCheckboxes,
  updateDataSectionDisplay,
  updateDisplayedButtons,
  updateRawDataDisplay,
  updateSettingsPagePersistenceStatus,
  updateSettingsPageVersionSelect,
  updateTopBanner,
} from './func_ui_updates.mjs';
import {
  mainPageManager,
  eventManager,
  extrasPageManager,
  globalEventTarget,
} from './globals.mjs';

export function initUiUpdates() {
  // Setup listener for currentevent banner at top
  
  eventManager.jsAddEventListener('eventsUpdate', async () => {
    await updateTopBanner();
  });
  
  // Setup listeners for each main page
  
  mainPageManager.createDirtyBits([
    'eventsUpdate',
    'eventButtonsUpdate',
    'eventMappingsPrioritiesUpdate',
  ]);
  
  mainPageManager.setSelectedTabClass('current_tab');
  
  mainPageManager.addPages({
    'Events': {
      htmlElem: EVENTS_SECTION_DIV,
      buttonElem: EVENTS_DIV_BUTTON,
      dirtyBitListeners: {
        'eventsUpdate': [
          async () => await updateCurrentEventCheckboxes(),
          async () => await updateCurrentEventButtonHighlight(),
        ],
        'eventButtonsUpdate': [
          async () => await updateDisplayedButtons(),
        ],
      },
    },
    'Charts': {
      htmlElem: CHARTS_SECTION_DIV,
      buttonElem: CHARTS_DIV_BUTTON,
      dirtyBitListeners: {
        'eventsUpdate': [
          async () => {
            // if this event gets called first (shouldn't happen) chart page might error when updating
            try {
              await updateChartsSection();
            } catch {
              await updateChartsSectionMainEventsUpdate();
              await updateChartsSection();
            }
          },
        ],
        'eventMappingsPrioritiesUpdate': [
          async () => {
            await updateChartsSectionMainEventsUpdate();
            await updateChartsSection();
          },
        ],
      },
    },
    'Data': {
      htmlElem: DATA_SECTION_DIV,
      buttonElem: DATA_DIV_BUTTON,
      dirtyBitListeners: {
        'eventsUpdate': [
          async () => await updateDataSectionDisplay(),
          () => checkDataSectionScrollHeight(),
        ],
      },
      afterRenderEnterListeners: [
        async () => {
          await new Promise(r => setTimeout(r, 0));
          checkDataSectionScrollHeight();
        },
      ],
      afterHideExitListeners: [
        () => hideScrollButtons(),
      ],
    },
    'Edit': {
      htmlElem: EDIT_SECTION_DIV,
      buttonElem: EDIT_DIV_BUTTON,
      dirtyBitListeners: {
        'eventsUpdate': [
          async () => await reloadPseudoRawData(),
        ],
        'eventButtonsUpdate': [
          async () => await reloadPseudoRawData(),
        ],
        'eventMappingsPrioritiesUpdate': [
          async () => await reloadPseudoRawData(),
        ],
      },
    },
    'Extras': {
      htmlElem: EXTRAS_SECTION_DIV,
      buttonElem: EXTRAS_DIV_BUTTON,
      beforeRenderEnterListeners: [
        () => extrasPageManager.activate(),
      ],
      afterHideExitListeners: [
        () => extrasPageManager.deactivate(),
      ],
    },
  });
  
  eventManager.jsAddEventListener('eventsUpdate', () => {
    mainPageManager.setDirtyBit('eventsUpdate');
  });
  
  eventManager.jsAddEventListener('eventButtonsUpdate', () => {
    mainPageManager.setDirtyBit('eventButtonsUpdate');
  });
  
  eventManager.jsAddEventListener('eventMappingsPrioritiesUpdate', () => {
    mainPageManager.setDirtyBit('eventMappingsPrioritiesUpdate');
  });
  
  // Setup listeners for each extras page
  
  extrasPageManager.createDirtyBits([
    'storageUpdate',
    'persistUpdate',
  ]);
  
  extrasPageManager.addPages({
    'Main': {
      htmlElem: EXTRAS_SECTION_MAIN_PAGE,
      dirtyBitListeners: {
        'storageUpdate': [
          () => refreshStorageCapacityView(),
        ],
      },
    },
    'Storage': {
      htmlElem: STORAGE_SECTION_DIV,
      dirtyBitListeners: {
        'storageUpdate': [
          () => refreshAllStorageCapacityView(),
        ],
      },
    },
    'Raw Data': {
      htmlElem: RAW_DATA_SECTION_DIV,
      dirtyBitListeners: {
        'storageUpdate': [
          () => updateRawDataDisplay(),
        ],
      },
    },
    'Settings': {
      htmlElem: SETTINGS_SECTION_DIV,
      dirtyBitListeners: {
        'storageUpdate': [
          () => updateSettingsPageVersionSelect(),
        ],
        'persistUpdate': [
          () => updateSettingsPagePersistenceStatus(),
        ],
      },
    },
    'Developer': {
      htmlElem: DEVELOPER_SECTION_DIV,
    },
  });
  
  eventManager.jsAddEventListener('storageUpdate', () => {
    extrasPageManager.setDirtyBit('storageUpdate');
  });
  
  globalEventTarget.addEventListener('persistUpdate', () => {
    extrasPageManager.setDirtyBit('persistUpdate');
  });
}
