"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.offeredFrom = void 0;
const ClientRegistry_1 = require("@civ-clone/core-client/ClientRegistry");
const GameDifficultyRegistry_1 = require("@civ-clone/core-difficulty/GameDifficultyRegistry");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const RuleIds_1 = require("../../RuleIds");
const Offered_1 = require("@civ-clone/core-science/Rules/Offered");
const advanceCount_1 = require("@civ-clone/core-science/advanceCount");
const civ1AdvanceOrder_1 = require("../../lib/civ1AdvanceOrder");
const isHuman_1 = require("@civ-clone/civ1-difficulty/isHuman");
const level_1 = require("@civ-clone/civ1-difficulty/level");
/**
 * Which of `available` v474.05's research menu lists from Warlord up (civd `ECONOMY.C` ~675–684,
 *  civ-clone/web-renderer#174): it walks the advances in Civ1's order, and once two are listed it leaves out advance `i`
 *  where `(i - tech_count) % 3 == 0`:
 *
 *      if (!((forced || (nopt > 1 && (i - tech_count[civ]) % 3 == 0 && cur_tier)) && (!forced || menu[nopt] != i))) {
 *
 *  `tech_count` is the advances counted as known (`advanceCount`, the `AdvanceCount` rules) plus 1, as v474.05 starts
 *  it at 1. An advance that isn't one of Civ1's is always offered, after Civ1's.
 */
const offeredFrom = (available, techCount) => {
    const civ1 = available
        .filter((AdvanceType) => (0, civ1AdvanceOrder_1.civ1AdvanceNumber)(AdvanceType) !== -1)
        .sort((a, b) => (0, civ1AdvanceOrder_1.civ1AdvanceNumber)(a) - (0, civ1AdvanceOrder_1.civ1AdvanceNumber)(b)), others = available.filter((AdvanceType) => (0, civ1AdvanceOrder_1.civ1AdvanceNumber)(AdvanceType) === -1), listed = [];
    civ1.forEach((AdvanceType) => {
        if (listed.length > 1 &&
            ((0, civ1AdvanceOrder_1.civ1AdvanceNumber)(AdvanceType) - techCount) % 3 === 0) {
            return;
        }
        listed.push(AdvanceType);
    });
    return [...listed, ...others];
};
exports.offeredFrom = offeredFrom;
// On Chieftain, and for computer players, who choose from every advance (the rating loop before the menu), all are
//  offered.
const getRules = (gameDifficultyRegistry = GameDifficultyRegistry_1.instance, clientRegistry = ClientRegistry_1.instance, ruleRegistry = RuleRegistry_1.instance) => [
    new Offered_1.default(RuleIds_1.OFFERED_RULE, new Criterion_1.default(() => (0, level_1.levelOf)(gameDifficultyRegistry) > 0), new Criterion_1.default((playerResearch) => (0, isHuman_1.default)(playerResearch.player(), clientRegistry)), new Effect_1.default((playerResearch, available) => (0, exports.offeredFrom)(available, (0, advanceCount_1.default)(playerResearch, ruleRegistry) + 1))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=offered.js.map