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
 *  `advance_owners` is set (`ECONOMY.C` ~724–726, ~822).
 */
export const knownElsewhere = (
  playerResearch: PlayerResearch,
  playerResearchRegistry: PlayerResearchRegistry
): boolean => {
  const researching = playerResearch.researching();

  return (
    researching !== null &&
    playerResearchRegistry
      .entries()
      .some(
        (other: PlayerResearch): boolean =>
          other !== playerResearch &&
          !isBarbarian(other.player()) &&
          other.completed(researching) &&
          !other
            .startingAdvances()
            .some((advance): boolean => advance instanceof researching)
      )
  );
};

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
    new Criterion(
      (cityYield: Yield, city: City, yields: Yield[]) =>
        !inCivilDisorder(city, yields, ruleRegistry)
    ),
    // Under Anarchy no scientific research happens: p217, Wilson, J.L & Emrich A. (1992). Sid Meier's Civilization, or
    // Rome on 640K a Day. Rocklin, CA: Prima Publishing
    new Criterion(
      (cityYield: Yield, city: City): boolean =>
        !governedBy(city.player(), [Anarchy], playerGovernmentRegistry)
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
        doubled =
          levelOf(gameDifficultyRegistry) === 0 &&
          isHuman(city.player(), clientRegistry) &&
          knownElsewhere(playerResearch, playerResearchRegistry);

      if (!doubled) {
        playerResearch.add(cityYield);

        return;
      }

      const research = cityYield.clone();

      research.add(
        Math.max(0, cityYield.value() - setiShare(cityYields)),
        'Chieftain'
      );

      playerResearch.add(research);
    })
  ),
];

export default getRules;
