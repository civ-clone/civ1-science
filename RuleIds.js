"use strict";
// The ids of this package's rules that another package is expected to name (civ-clone/web-renderer#954): a set that
//  supersedes one, or a host that switches or describes it. Imported, a rename breaks the other package's build.
Object.defineProperty(exports, "__esModule", { value: true });
exports.STARTING_ADVANCES_RULE = exports.OFFERED_RULE = exports.WITHHELD_RULE = exports.ADD_RESEARCH_RULE = exports.ADVANCE_COUNT_RULE = exports.CATCH_UP_RULE = exports.RATE_MULTIPLIER_RULE = exports.COST_RULE = void 0;
/** An advance costs the advances known, plus one, times the rate: v474.05's research cost. */
exports.COST_RULE = 'civ1-science:research/cost/by-advances-known';
/** The rate of research cost doubles from AD (civ-clone/web-renderer#1077). */
exports.RATE_MULTIPLIER_RULE = 'civ1-science:research/rate-multiplier/doubled-from-ad';
/** The rate rises when the leader is ahead of schedule, from AD (civ-clone/web-renderer#1077). */
exports.CATCH_UP_RULE = 'civ1-science:research/catch-up/from-ad';
/**
 * A player is counted as knowing only the advances gained in play, not those it started with, as v474.05 counts
 *  `tech_count` for research costs and the power ranking (civ-clone/web-renderer#973).
 */
exports.ADVANCE_COUNT_RULE = 'civ1-science:research/advance-count/gained-in-play';
/**
 * On Chieftain, a person's research counts double toward an advance another civilization already knows, as v474.05
 *  (civ-clone/web-renderer#174). It's part of the rule that adds a city's research to its player's.
 */
exports.ADD_RESEARCH_RULE = 'civ1-science:city/process-yield/add-research';
/**
 * On Chieftain, half of a computer player's advances that a person doesn't have are withheld, as v474.05
 *  (civ-clone/web-renderer#174).
 */
exports.WITHHELD_RULE = 'civ1-science:research/withheld/chieftain';
/** From Warlord up, a person is offered only some of the advances they could research, as v474.05 (civ-clone/web-renderer#174). */
exports.OFFERED_RULE = 'civ1-science:research/offered/from-warlord';
/**
 * A new player is given up to three advances at random. Not registered by this package: a rule set registers it
 *  (`Rules/Player/added`'s `getStartingAdvancesRules`), as v474.05 gives none (civ-clone/web-renderer#1646).
 */
exports.STARTING_ADVANCES_RULE = 'civ1-science:player/added/starting-advances';
//# sourceMappingURL=RuleIds.js.map