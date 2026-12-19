import type { TougujiDB } from './db.js';
import type { TougujiPluginConfig } from './types.js';
export interface CommandsServiceLike {
    register: (cmd: unknown) => unknown;
}
export declare function buildHelpText(): string;
export declare function handleTougujiCommand(rawInput: string, db: TougujiDB, config: TougujiPluginConfig): string;
export declare function registerTougujiCommand(commandsService: CommandsServiceLike, db: TougujiDB, config: TougujiPluginConfig): unknown;
