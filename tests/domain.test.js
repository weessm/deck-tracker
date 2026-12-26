const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const context = vm.createContext({});
const files = ["core/config", "core/utils", "domain/stats", "domain/versions", "domain/cards", "domain/backup"];
for (const file of files) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../js", file + ".js"), "utf8"), context);
}
const run = (code) => JSON.parse(vm.runInContext("JSON.stringify(" + code + ")", context));

test("stats: contagem e sequências", () => {
  const s = run('stats([{result:"win"},{result:"win"},{result:"loss"},{result:"draw"}])');
  assert.deepStrictEqual([s.win, s.loss, s.draw, s.winRate, s.maxStreak], [2, 1, 1, 50, 2]);
});
test("parseCards: soma cartas repetidas", () => {
  assert.deepStrictEqual(run('parseCards("4 Lucario ex\\nLucario ex x2")'), [{ name: "Lucario ex", qty: 6 }]);
});
test("parseBackup: aceita backup válido e recusa outro arquivo", () => {
  const r = run('parseBackup({app:"DeckTracker",version:2,data:{finished:[{name:"A",battles:[{opponent:"B",result:"win"}]}]}})');
  assert.strictEqual(r.finished[0].battles.length, 1);
  assert.throws(() => run('parseBackup({app:"Outro",finished:[]})'));
});
