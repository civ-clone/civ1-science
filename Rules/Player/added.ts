import {
  AdvanceRegistry,
  instance as advanceRegistryInstance,
} from '@civ-clone/core-science/AdvanceRegistry';
import {
  PlayerResearchRegistry,
  instance as playerResearchRegistryInstance,
} from '@civ-clone/core-science/PlayerResearchRegistry';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  addPlayerResearch,
  addStartingAdvances,
} from '@civ-clone/base-science-research/lib/playerResearch';
import Added from '@civ-clone/core-player/Rules/Added';
import Effect from '@civ-clone/core-rule/Effect';
import { Low } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import { instance as rngInstance } from '@civ-clone/core-random';

/** The rule that gives a new player up to three advances to start with, picked at random. */
export const STARTING_ADVANCES_RULE =
  'civ1-science:player/added/starting-advances';

export const getRules: (
  advanceRegistry?: AdvanceRegistry,
  playerResearchRegistry?: PlayerResearchRegistry,
  ruleRegistry?: RuleRegistry
) => Added[] = (
  advanceRegistry: AdvanceRegistry = advanceRegistryInstance,
  playerResearchRegistry: PlayerResearchRegistry = playerResearchRegistryInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): Added[] => [
  new Added(
    'civ1-science:player/added/register-player-research',
    new Effect((player: Player): void =>
      addPlayerResearch(
        player,
        advanceRegistry,
        playerResearchRegistry,
        ruleRegistry
      )
    )
  ),
];

/**
 * Up to three advances to start with, picked at random, as the game always gave. v474.05 gives none: it makes up a
 *  poor start instead (civ1-player's start handicap, civ-clone/web-renderer#1646). So this package doesn't register
 *  the rule: a rule set does, in the handicap's place (civ1-enhanced's). Its priority is low, so it runs once the
 *  player has its research whichever package registered first (civ1-enhanced loads before this one). The id is as it
 *  always was: the Barbarians, a civilization coming back and a civil war's rebels hold the rule off by it.
 */
export const getStartingAdvancesRules: (
  playerResearchRegistry?: PlayerResearchRegistry,
  randomNumberGenerator?: () => number
) => Added[] = (
  playerResearchRegistry: PlayerResearchRegistry = playerResearchRegistryInstance,
  randomNumberGenerator: () => number = rngInstance
): Added[] => [
  new Added(
    STARTING_ADVANCES_RULE,
    new Low(),
    new Effect((player: Player): void =>
      addStartingAdvances(
        player,
        4,
        randomNumberGenerator,
        playerResearchRegistry
      )
    )
  ),
];

export default getRules;
