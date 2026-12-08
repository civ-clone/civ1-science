import { PlayerGovernmentRegistry } from '@civ-clone/core-government/PlayerGovernmentRegistry';
import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { ClientRegistry } from '@civ-clone/core-client/ClientRegistry';
import { GameDifficultyRegistry } from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import Advance from '@civ-clone/core-science/Advance';
import City from '@civ-clone/core-city/City';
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
 *  `advance_owners` is set (`ECONOMY.C` ~724–726, ~822). For an advance that can be gained again (Future Technology),
 *  the player's own count too: v474.05 sets `advance_owners[71]` for whoever reaches it and never asks whether the
 *  owner is someone else, so research toward the next one doubles once the player has one
 *  (civ-clone/web-renderer#1674).
 */
export declare const knownElsewhere: (
  playerResearch: PlayerResearch,
  playerResearchRegistry: PlayerResearchRegistry,
  researching?: typeof Advance | null
) => boolean;
/**
 * Whether a city's research adds to its player's at all: not in civil disorder, nor under Anarchy, when no scientific
 *  research happens (p217, Wilson, J.L & Emrich A. (1992). Sid Meier's Civilization, or Rome on 640K a Day. Rocklin,
 *  CA: Prima Publishing).
 */
export declare const addsResearch: (
  city: City,
  cityYields: Yield[],
  ruleRegistry?: RuleRegistry,
  playerGovernmentRegistry?: PlayerGovernmentRegistry
) => boolean;
/**
 * Whether `playerResearch`'s research counts twice toward `AdvanceType` (the advance being researched, by default): on
 *  Chieftain, for a person, toward an advance another civilization knows (civd `CITYMGT.C` ~1815–1820,
 *  civ-clone/web-renderer#174).
 */
export declare const doublesResearchToward: (
  playerResearch: PlayerResearch,
  AdvanceType?: typeof Advance | null,
  playerResearchRegistry?: PlayerResearchRegistry,
  gameDifficultyRegistry?: GameDifficultyRegistry,
  clientRegistry?: ClientRegistry
) => boolean;
/**
 * The research a city adds a second time where it counts twice: all of it but the SETI Program's half, which v474.05
 *  adds after the doubling.
 */
export declare const researchCountedTwice: (
  research: number,
  cityYields: Yield[]
) => number;
export declare const getRules: (
  playerResearchRegistry?: PlayerResearchRegistry,
  ruleRegistry?: RuleRegistry,
  playerGovernmentRegistry?: PlayerGovernmentRegistry,
  gameDifficultyRegistry?: GameDifficultyRegistry,
  clientRegistry?: ClientRegistry
) => ProcessYield[];
export default getRules;
