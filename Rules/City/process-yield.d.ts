import { PlayerGovernmentRegistry } from '@civ-clone/core-government/PlayerGovernmentRegistry';
import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { ClientRegistry } from '@civ-clone/core-client/ClientRegistry';
import { GameDifficultyRegistry } from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import Yield from '@civ-clone/core-yield/Yield';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
/**
 * The provider civ1-wonder's SETI Program gives the research it adds to a city (`SetiProgram.name`). civ1-wonder depends
 *  on this package, so it's named rather than imported.
 */
export declare const SETI_PROVIDER = 'SetiProgram';
/** The share of a city's research that the SETI Program added. */
export declare const setiShare: (cityYields: Yield[]) => number;
/**
 * Whether `playerResearch` is researching an advance that another civilization (not the Barbarians) already gained
 *  in play, even one since destroyed: v474.05 asks whether anyone discovered it first (`advance_owners[i] & 7`, civd
 *  `ADVISORS.C:100`, `ECONOMY.C` ~766). An advance a civilization started with doesn't count: those are given before
 *  `advance_owners` is set (`ECONOMY.C` ~724–726, ~822).
 */
export declare const knownElsewhere: (
  playerResearch: PlayerResearch,
  playerResearchRegistry: PlayerResearchRegistry
) => boolean;
export declare const getRules: (
  playerResearchRegistry?: PlayerResearchRegistry,
  ruleRegistry?: RuleRegistry,
  playerGovernmentRegistry?: PlayerGovernmentRegistry,
  gameDifficultyRegistry?: GameDifficultyRegistry,
  clientRegistry?: ClientRegistry
) => ProcessYield[];
export default getRules;
