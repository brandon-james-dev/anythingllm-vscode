import { SystemClient } from './systemClient';
import { HardwareInfoClient } from './hardwareInfoClient';
import { SettingsClient } from "./settingsClient";
import { WorkspaceClient } from "./workspaceClient";

export const settingsClient = new SettingsClient();
export const workspaceClient = new WorkspaceClient();
export const harwareInfoClient = new HardwareInfoClient();
export const systemClient = new SystemClient();
