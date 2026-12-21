import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const packageJson = require("../package.json");
import { Option, Some } from "fp-sdk";
import type {
    ExtensionAPI,
    ProviderModelConfig,
} from "@earendil-works/pi-coding-agent";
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

type ModelCatalogs = [
    ppq: Array<ProviderModelConfig>,
    nanoGpt: Array<ProviderModelConfig>
];

function discoverModels(
    ppqLog: Logger,
    nanoGptLog: Logger
): Promise<ModelCatalogs> {
    return Promise.all([
        fetchPpqModels(ppqLog),
        fetchNanoGptModels(nanoGptLog),
    ]);
}

// Symbol.for returns the same symbol for the same string, unlike Symbol(),
// which creates a new one each time. When /resume reloads this module, it can
// therefore find the original cache entry on Node's process object.
// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/for
const catalogKey = Symbol.for(`${packageJson.name}.modelCatalogs`);

// `declare global` tells TypeScript that Node's process object can have this
// extra property. It emits no JavaScript: assigning to process[catalogKey]
// below is what actually creates the cache entry.
// https://www.typescriptlang.org/docs/handbook/declaration-merging.html#global-augmentation
declare global {
    namespace NodeJS {
        interface Process {
            [catalogKey]?: Promise<ModelCatalogs>;
        }
    }
}

export default async function (pi: ExtensionAPI) {
    const ppqLog = new Logger();
    const nanoGptLog = new Logger();
    const cachedCatalogs = Option.ofObj(process[catalogKey]);
    let catalogs: Promise<ModelCatalogs>;
    if (cachedCatalogs instanceof Some) {
        catalogs = cachedCatalogs.value;
    } else {
        console.log(
            `${packageJson.name} v${packageJson.version} initializing...\r\n`
        );
        catalogs = discoverModels(ppqLog, nanoGptLog);
        process[catalogKey] = catalogs;
    }

    const [ppqModels, nanoGptModels] = await catalogs;
    registerPpqProvider(pi, ppqModels, ppqLog);
    registerNanoGptProvider(pi, nanoGptModels, nanoGptLog);

    if (!(cachedCatalogs instanceof Some)) {
        ppqLog.flush();
        nanoGptLog.flush();
        if (ppqModels.length > 0 && nanoGptModels.length > 0) {
            console.log(
                `Successfully loaded models for both providers ${nanoGptProviderName} & ${ppqProviderName} in parallel`
            );
        }
    }
}
