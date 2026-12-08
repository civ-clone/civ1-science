import {
  PlayerGovernmentRegistry,
  instance as playerGovernmentRegistryInstance,
} from '@civ-clone/core-government/PlayerGovernmentRegistry';
import {
  PlayerResearchRegistry,
  instance as playerResearchRegistryInstance,
} from '@civ-clone/core-science/PlayerResearchRegistry';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  ClientRegistry,
  instance as clientRegistryInstance,
} from '@civ-clone/core-client/ClientRegistry';
import {
  GameDifficultyRegistry,
  instance as gameDifficultyRegistryInstance,
} from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import { ADD_RESEARCH_RULE } from '../../RuleIds';
import { Anarchy } from '@civ-clone/civ1-government/Governments';
import Advance from '@civ-clone/core-science/Advance';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import { Research } from '../../Yields';
import Yield from '@civ-clone/core-yield/Yield';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import isHuman from '@civ-clone/civ1-difficulty/isHuman';
import { levelOf } from '@civ-clone/civ1-difficulty/level';
import governedBy from '@civ-clone/base-government-change/lib/governedBy';
import inCivilDisorder from '@civ-clone/base-city-happiness/lib/civilDisorder';

/**
 * The provider civ1-wonder's SETI Program gives the research it adds to a city (`SetiProgram.name`). civ1-wonder depends
 *  on this package, so it's named rather than imported.
 */
export const SETI_PROVIDER = 'SetiProgram';

/** The share of a city's research that the SETI Program added. */
export const setiShare = (cityYields: Yield[]): number =>
  cityYields
    .filter((cityYield: Yield): boolean => cityYield instanceof Research)
    .flatMap((cityYield: Yield) => cityYield.values())
    .filter(([, provider]) => provider === SETI_PROVIDER)
    .reduce((total: number, [value]) => total + value, 0);

/**
 * Whether `playerResearch` is researching an advance that another civilization (not the Barbarians) already gained
 *  in play, even one since destroyed: v474.05 asks whether anyone discovered it first (`advance_owners[i] & 7`, civd
 *  `ADVISORS.C:100`, `ECONOMY.C` ~766). An advance a civilization started with doesn't count: those are given before
 *  `advance_owners` is set (`ECONOMY.C` ~724–726, ~822). For an advance that can be gained again (Future Technology),
 *  the player's own count too: v474.05 sets `advance_owners[71]` for whoever reaches it and never asks whether the
 *  owner is someone else, so research toward the next one doubles once the player has one
 *  (civ-clone/web-renderer#1674).
 */
export const knownElsewhere = (
  playerResearch: PlayerResearch,
  playerResearchRegistry: PlayerResearchRegistry,
  researching: typeof Advance | null = playerResearch.researching()
): boolean => {
  return (
    researching !== null &&
    playerResearchRegistry
      .entries()
      .some(
        (other: PlayerResearch): boolean =>
          (other !== playerResearch || researching.repeatable === true) &&
          !isBarbarian(other.player()) &&
          other.completed(researching) &&
          !other
            .startingAdvances()
            .some((advance): boolean => advance instanceof researching)
      )
  );
};

/**
 * Whether a city's research adds to its player's at all: not in civil disorder, nor under Anarchy, when no scientific
 *  research happens (p217, Wilson, J.L & Emrich A. (1992). Sid Meier's Civilization, or Rome on 640K a Day. Rocklin,
 *  CA: Prima Publishing).
 */
export const addsResearch = (
  city: City,
  cityYields: Yield[],
  ruleRegistry: RuleRegistry = ruleRegistryInstance,
  playerGovernmentRegistry: PlayerGovernmentRegistry = playerGovernmentRegistryInstance
): boolean =>
  !inCivilDisorder(city, cityYields, ruleRegistry) &&
  !governedBy(city.player(), [Anarchy], playerGovernmentRegistry);

/**
 * Whether `playerResearch`'s research counts twice toward `AdvanceType` (the advance being researched, by default): on
 *  Chieftain, for a person, toward an advance another civilization knows (civd `CITYMGT.C` ~1815–1820,
 *  civ-clone/web-renderer#174).
 */
export const doublesResearchToward = (
  playerResearch: PlayerResearch,
  AdvanceType: typeof Advance | null = playerResearch.researching(),
  playerResearchRegistry: PlayerResearchRegistry = playerResearchRegistryInstance,
  gameDifficultyRegistry: GameDifficultyRegistry = gameDifficultyRegistryInstance,
  clientRegistry: ClientRegistry = clientRegistryInstance
): boolean =>
  levelOf(gameDifficultyRegistry) === 0 &&
  isHuman(playerResearch.player(), clientRegistry) &&
  knownElsewhere(playerResearch, playerResearchRegistry, AdvanceType);

/**
 * The research a city adds a second time where it counts twice: all of it but the SETI Program's half, which v474.05
 *  adds after the doubling.
 */
export const researchCountedTwice = (
  research: number,
  cityYields: Yield[]
): number => Math.max(0, research - setiShare(cityYields));

export const getRules: (
  playerResearchRegistry?: PlayerResearchRegistry,
  ruleRegistry?: RuleRegistry,
  playerGovernmentRegistry?: PlayerGovernmentRegistry,
  gameDifficultyRegistry?: GameDifficultyRegistry,
  clientRegistry?: ClientRegistry
) => ProcessYield[] = (
  playerResearchRegistry: PlayerResearchRegistry = playerResearchRegistryInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance,
  playerGovernmentRegistry: PlayerGovernmentRegistry = playerGovernmentRegistryInstance,
  gameDifficultyRegistry: GameDifficultyRegistry = gameDifficultyRegistryInstance,
  clientRegistry: ClientRegistry = clientRegistryInstance
): ProcessYield[] => [
  new ProcessYield(
    ADD_RESEARCH_RULE,
    new Criterion((cityYield: Yield): boolean => cityYield instanceof Research),
    new Criterion((cityYield: Yield, city: City, yields: Yield[]): boolean =>
      addsResearch(city, yields, ruleRegistry, playerGovernmentRegistry)
    ),
    // On Chieftain, a person's research counts twice toward an advance another civilization knows, and the SETI
    //  Program's half is of the city's research before that (civd `CITYMGT.C` ~1815–1820, civ-clone/web-renderer#174):
    //
    //      civ_research_tally[selected_owner] += scratch_i;
    //      if (selected_owner == civnow && cur_tier == 0 && (advance_owners[selected_index] & 7))
    //          civ_research_tally[selected_owner] += scratch_i;
    //      if (civ_wonder(selected_owner, 20))
    //          civ_research_tally[selected_owner] += scratch_i / 2;
    //
    //  Added as one, so research that completes an advance carries its overflow as it would.
    new Effect((cityYield: Yield, city: City, cityYields: Yield[]): void => {
      const playerResearch = playerResearchRegistry.getByPlayer(city.player()),
        doubled = doublesResearchToward(
          playerResearch,
          playerResearch.researching(),
          playerResearchRegistry,
          gameDifficultyRegistry,
          clientRegistry
        );

      if (!doubled) {
        playerResearch.add(cityYield);

        return;
      }

      const research = cityYield.clone();

      research.add(
        researchCountedTwice(cityYield.value(), cityYields),
        'Chieftain'
      );

      playerResearch.add(research);
    })
  ),
];

export default getRules;
