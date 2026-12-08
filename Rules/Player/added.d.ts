import { AdvanceRegistry } from '@civ-clone/core-science/AdvanceRegistry';
import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Added from '@civ-clone/core-player/Rules/Added';
/** The rule that gives a new player up to three advances to start with, picked at random. */
export declare const STARTING_ADVANCES_RULE =
  'civ1-science:player/added/starting-advances';
export declare const getRules: (
  advanceRegistry?: AdvanceRegistry,
  playerResearchRegistry?: PlayerResearchRegistry,
  ruleRegistry?: RuleRegistry
) => Added[];
/**
 * Up to three advances to start with, picked at random, as the game always gave. v474.05 gives none: it makes up a
 *  poor start instead (civ1-player's start handicap, civ-clone/web-renderer#1646). So this package doesn't register
 *  the rule: a rule set does, in the handicap's place (civ1-enhanced's). Its priority is low, so it runs once the
 *  player has its research whichever package registered first (civ1-enhanced loads before this one). The id is as it
 *  always was: the Barbarians, a civilization coming back and a civil war's rebels hold the rule off by it.
 */
export declare const getStartingAdvancesRules: (
  playerResearchRegistry?: PlayerResearchRegistry,
  randomNumberGenerator?: () => number
) => Added[];
export default getRules;
