import {
  ClientRegistry,
  instance as clientRegistryInstance,
} from '@civ-clone/core-client/ClientRegistry';
import {
  GameDifficultyRegistry,
  instance as gameDifficultyRegistryInstance,
} from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import Advance from '@civ-clone/core-science/Advance';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { OFFERED_RULE } from '../../RuleIds';
import Offered from '@civ-clone/core-science/Rules/Offered';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import advanceCount from '@civ-clone/core-science/advanceCount';
import { civ1AdvanceNumber } from '../../lib/civ1AdvanceOrder';
import isHuman from '@civ-clone/civ1-difficulty/isHuman';
import { levelOf } from '@civ-clone/civ1-difficulty/level';

/**
 * Which of `available` v474.05's research menu lists from Warlord up (civd `ECONOMY.C` ~675–684,
 *  civ-clone/web-renderer#174): it walks the advances in Civ1's order, and once two are listed it leaves out advance `i`
 *  where `(i - tech_count) % 3 == 0`:
 *
 *      if (!((forced || (nopt > 1 && (i - tech_count[civ]) % 3 == 0 && cur_tier)) && (!forced || menu[nopt] != i))) {
 *
 *  `tech_count` is the advances counted as known (`advanceCount`, the `AdvanceCount` rules) plus 1, as v474.05 starts
 *  it at 1. An advance that isn't one of Civ1's is always offered. `offered()` keeps `available()`'s order, so the
 *  order this returns only decides which are left out.
 */
export const offeredFrom = (
  available: (typeof Advance)[],
  techCount: number
): (typeof Advance)[] => {
  const civ1 = available
      .filter((AdvanceType) => civ1AdvanceNumber(AdvanceType) !== -1)
      .sort((a, b) => civ1AdvanceNumber(a) - civ1AdvanceNumber(b)),
    others = available.filter(
      (AdvanceType) => civ1AdvanceNumber(AdvanceType) === -1
    ),
    listed: (typeof Advance)[] = [];

  civ1.forEach((AdvanceType: typeof Advance): void => {
    if (
      listed.length > 1 &&
      (civ1AdvanceNumber(AdvanceType) - techCount) % 3 === 0
    ) {
      return;
    }

    listed.push(AdvanceType);
  });

  return [...listed, ...others];
};

// On Chieftain, and for computer players, who choose from every advance (the rating loop before the menu), all are
//  offered. The advance being researched always is: v474.05 builds the menu once, when the player chooses, but
//  `offered()` is worked out afresh, and an advance gained since could otherwise leave it out.
export const getRules: (
  gameDifficultyRegistry?: GameDifficultyRegistry,
  clientRegistry?: ClientRegistry,
  ruleRegistry?: RuleRegistry
) => Offered[] = (
  gameDifficultyRegistry: GameDifficultyRegistry = gameDifficultyRegistryInstance,
  clientRegistry: ClientRegistry = clientRegistryInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): Offered[] => [
  new Offered(
    OFFERED_RULE,
    new Criterion((): boolean => levelOf(gameDifficultyRegistry) > 0),
    new Criterion((playerResearch: PlayerResearch): boolean =>
      isHuman(playerResearch.player(), clientRegistry)
    ),
    new Effect(
      (
        playerResearch: PlayerResearch,
        available: (typeof Advance)[]
      ): (typeof Advance)[] => {
        const listed = offeredFrom(
            available,
            advanceCount(playerResearch, ruleRegistry) + 1
          ),
          researching = playerResearch.researching();

        return researching !== null && !listed.includes(researching)
          ? [...listed, researching]
          : listed;
      }
    )
  ),
];

export default getRules;
