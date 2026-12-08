"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStartingAdvancesRules = exports.getRules = exports.STARTING_ADVANCES_RULE = void 0;
const RuleIds_1 = require("../../RuleIds");
Object.defineProperty(exports, "STARTING_ADVANCES_RULE", { enumerable: true, get: function () { return RuleIds_1.STARTING_ADVANCES_RULE; } });
const AdvanceRegistry_1 = require("@civ-clone/core-science/AdvanceRegistry");
const PlayerResearchRegistry_1 = require("@civ-clone/core-science/PlayerResearchRegistry");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const playerResearch_1 = require("@civ-clone/base-science-research/lib/playerResearch");
const Added_1 = require("@civ-clone/core-player/Rules/Added");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const core_random_1 = require("@civ-clone/core-random");
const getRules = (advanceRegistry = AdvanceRegistry_1.instance, playerResearchRegistry = PlayerResearchRegistry_1.instance, ruleRegistry = RuleRegistry_1.instance) => [
    new Added_1.default('civ1-science:player/added/register-player-research', new Effect_1.default((player) => (0, playerResearch_1.addPlayerResearch)(player, advanceRegistry, playerResearchRegistry, ruleRegistry))),
];
exports.getRules = getRules;
/**
 * Up to three advances to start with, picked at random, as the game always gave. v474.05 gives none: it makes up a
 *  poor start instead (civ1-player's start handicap, civ-clone/web-renderer#1646). So this package doesn't register
 *  the rule: a rule set does, in the handicap's place (civ1-enhanced's). Its priority is low, so it runs once the
 *  player has its research whichever package registered first (civ1-enhanced loads before this one). The id is as it
 *  always was: the Barbarians, a civilization coming back and a civil war's rebels hold the rule off by it.
 */
const getStartingAdvancesRules = (playerResearchRegistry = PlayerResearchRegistry_1.instance, randomNumberGenerator = core_random_1.instance) => [
    new Added_1.default(RuleIds_1.STARTING_ADVANCES_RULE, new Priorities_1.Low(), new Effect_1.default((player) => (0, playerResearch_1.addStartingAdvances)(player, 4, randomNumberGenerator, playerResearchRegistry))),
];
exports.getStartingAdvancesRules = getStartingAdvancesRules;
exports.default = exports.getRules;
//# sourceMappingURL=added.js.map