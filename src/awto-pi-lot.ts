import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const packageJson = require("../package.json");
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import {
    fetchPpqModels,
    providerName as ppqProviderName,
    registerPpqProvider,
} from "./ppq.js";
import {
    fetchNanoGptModels,
    providerName as nanoGptProviderName,
    registerNanoGptProvider,
} from "./nano-gpt.js";

enum LogType {
    Log,
    Error,
}

export class Logger {
    private logs: Array<{ type: LogType; args: Array<string> }> = [];

    log(...args: string[]) {
        this.logs.push({ type: LogType.Log, args });
    }

    error(...args: string[]) {
        this.logs.push({ type: LogType.Error, args });
    }

    flush() {
        for (const entry of this.logs) {
            if (entry.type === LogType.Log) {
                console.log(...entry.args);
            } else {
                console.error(...entry.args);
            }
        }
        this.logs = [];
    }
}

function discoverModels(ppqLog: Logger, nanoGptLog: Logger) {
    return Promise.all([
        fetchPpqModels(ppqLog),
        fetchNanoGptModels(nanoGptLog),
    ]);
}

// /resume can re-evaluate this module. Share discovery across runtimes, but
// register the models with each runtime's own ExtensionAPI.
const catalogKey = Symbol.for(`${packageJson.name}.modelCatalogs`);
const processCache = globalThis as typeof globalThis & {
    [catalogKey]?: ReturnType<typeof discoverModels>;
};

export default async function (pi: ExtensionAPI) {
    const ppqLog = new Logger();
    const nanoGptLog = new Logger();
    const firstLoad = !processCache[catalogKey];
    if (firstLoad) {
        console.log(
            `${packageJson.name} v${packageJson.version} initializing...\r\n`
        );
    }

    processCache[catalogKey] ??= discoverModels(ppqLog, nanoGptLog);
    const [ppqModels, nanoGptModels] = await processCache[catalogKey];
    registerPpqProvider(pi, ppqModels, ppqLog);
    registerNanoGptProvider(pi, nanoGptModels, nanoGptLog);

    if (firstLoad) {
        ppqLog.flush();
        nanoGptLog.flush();
        if (ppqModels.length > 0 && nanoGptModels.length > 0) {
            console.log(
                `Successfully loaded models for both providers ${nanoGptProviderName} & ${ppqProviderName} in parallel`
            );
        }
    }
}
