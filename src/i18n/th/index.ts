// Thai dictionary, merged from one file per area so translations can be edited side by side
// with the screens they belong to.
import { common } from "./common";
import { files } from "./files";
import { sessions } from "./sessions";
import { shell } from "./shell";
import { tools } from "./tools";

const parts: Record<string, string>[] = [common, sessions, files, shell, tools];

export const TH: Record<string, string> = Object.assign({}, ...parts);
