import { ClientRegistry } from '@civ-clone/core-client/ClientRegistry';
import { GameDifficultyRegistry } from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Advance from '@civ-clone/core-science/Advance';
import Offered from '@civ-clone/core-science/Rules/Offered';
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
export declare const offeredFrom: (
  available: (typeof Advance)[],
  techCount: number
) => (typeof Advance)[];
export declare const getRules: (
  gameDifficultyRegistry?: GameDifficultyRegistry,
  clientRegistry?: ClientRegistry,
  ruleRegistry?: RuleRegistry
) => Offered[];
export default getRules;
