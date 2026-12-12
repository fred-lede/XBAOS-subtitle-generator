// electron-builder afterPack：macOS 上对整个 .app 做 ad-hoc 重簽。
// 官方 Electron zip 的 binary 帶 ad-hoc 簽名，electron-builder 以
// identity: null 打包會剝掉 _CodeSignature/CodeResources 使主包封印失效，
// 用戶從網路下載後 quarantine 會觸發 Gatekeeper 全檢報「應用已損壞」。
// ad-hoc 簽名不等於 Developer ID 簽名，「未簽名與公證」的策略不變。
import { execFile } from "node:child_process";
import path from "node:path";
import fs from "node:fs";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export default async function afterPack(context) {
  if (context.electronPlatformName !== "darwin") return;
  const outDir = context.appOutDir;
  const apps = fs.readdirSync(outDir).filter((n) => n.endsWith(".app"));
  for (const app of apps) {
    const bundle = path.join(outDir, app);
    // --deep：簽 Resources/engine/ 下的引擎與 dylib（本就各自有效，重簽一次保證封印一致）
    await execFileAsync("codesign", ["--force", "--deep", "--sign", "-", bundle]);
  }
};
