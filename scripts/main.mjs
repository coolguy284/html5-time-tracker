import { eventManager } from './globals.mjs';
import { init } from './init.mjs';
import { initClickChange } from './init_click_change.mjs';
import { initUiUpdates } from './init_ui_updates.mjs';

await eventManager.prepareDatabase();
initClickChange();
initUiUpdates();
await init();
