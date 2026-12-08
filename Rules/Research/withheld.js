"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const ClientRegistry_1 = require("@civ-clone/core-client/ClientRegistry");
const GameDifficultyRegistry_1 = require("@civ-clone/core-difficulty/GameDifficultyRegistry");
const PlayerRegistry_1 = require("@civ-clone/core-player/PlayerRegistry");
const PlayerResearchRegistry_1 = require("@civ-clone/core-science/PlayerResearchRegistry");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const RuleIds_1 = require("../../RuleIds");
const Withheld_1 = require("@civ-clone/core-science/Rules/Withheld");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const isHuman_1 = require("@civ-clone/civ1-difficulty/isHuman");
const level_1 = require("@civ-clone/civ1-difficulty/level");
const core_random_1 = require("@civ-clone/core-random");
// On Chieftain, a computer player whose research completes an advance the human doesn't have gets nothing half the
//  time: the research is spent, and the advance isn't given (civd `ECONOMY.C` ~572, in the function that gives an
//  advance, which the research's completion calls once its tally is reset, civ-clone/web-renderer#174):
//
//      if (civ != civnow || !turn_tick) {
//          if (turn_tick && !cur_tier && !has_tech(civnow, top) && rand_scaled(2))
//              return -1;
//
//  With more than one person playing, it's withheld when any of them still in the game doesn't have it: a defeated
//  player leaves `PlayerRegistry` but their research stays registered, and what they never learnt is no reason to hold
//  anyone back (civ-clone/web-renderer#1672). Darwin's Voyage's completions are research too, so they're withheld as
//  v474.05 withholds them (`CITYMGT.C` ~761, `TURN.C` ~659).
const getRules = (gameDifficultyRegistry = GameDifficultyRegistry_1.instance, clientRegistry = ClientRegistry_1.instance, playerResearchRegistry = PlayerResearchRegistry_1.instance, randomNumberGenerator = core_random_1.instance, playerRegistry = PlayerRegistry_1.instance) => [
    new Withheld_1.default(RuleIds_1.WITHHELD_RULE, new Criterion_1.default(() => (0, level_1.levelOf)(gameDifficultyRegistry) === 0), new Criterion_1.default((playerResearch) => !(0, isHuman_1.default)(playerResearch.player(), clientRegistry) &&
        !(0, isBarbarian_1.default)(playerResearch.player())), new Criterion_1.default((playerResearch, AdvanceType) => playerResearchRegistry
        .entries()
        .some((other) => (0, isHuman_1.default)(other.player(), clientRegistry) &&
        playerRegistry.includes(other.player()) &&
        !other.completed(AdvanceType))), new Effect_1.default(() => randomNumberGenerator() >= 0.5)),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=withheld.js.map