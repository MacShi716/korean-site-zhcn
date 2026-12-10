// index.html 的主脚本拆到了 app.js，英文/韩文文案和部分面板按需加载。
// 读首页源码的测试用这里，把这些文件拼在一起检查。
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

export const HOME_SCRIPT_FILES = ["app.js", "i18n-en.js", "i18n-ko.js", "panels/settings-panel.js", "panels/ai-panel.js"];

export function readHomeScript() {
  return HOME_SCRIPT_FILES.map(read).join("\n");
}

export function readHomeSource() {
  return read("index.html") + "\n" + readHomeScript();
}
