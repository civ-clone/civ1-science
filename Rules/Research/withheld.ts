import {
  ClientRegistry,
  instance as clientRegistryInstance,
} from '@civ-clone/core-client/ClientRegistry';
import {
  GameDifficultyRegistry,
  instance as gameDifficultyRegistryInstance,
} from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import {
  PlayerResearchRegistry,
  instance as playerResearchRegistryInstance,
} from '@civ-clone/core-science/PlayerResearchRegistry';
import Advance from '@civ-clone/core-science/Advance';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import { WITHHELD_RULE } from '../../RuleIds';
import Withheld from '@civ-clone/core-science/Rules/Withheld';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import isHuman from '@civ-clone/civ1-difficulty/isHuman';
import { levelOf } from '@civ-clone/civ1-difficulty/level';
import { instance as rngInstance } from '@civ-clone/core-random';

// On Chieftain, a computer player whose research completes an advance the human doesn't have gets nothing half the
//  time: the research is spent, and the advance isn't given (civd `ECONOMY.C` ~572, in the function that gives an
//  advance, which the research's completion calls once its tally is reset, civ-clone/web-renderer#174):
//
//      if (civ != civnow || !turn_tick) {
//          if (turn_tick && !cur_tier && !has_tech(civnow, top) && rand_scaled(2))
//              return -1;
//
//  With more than one person playing, it's withheld when any of them doesn't have it. Darwin's Voyage's completions are
//  research too, so they're withheld as v474.05 withholds them (`CITYMGT.C` ~761, `TURN.C` ~659).
export const getRules: (
  gameDifficultyRegistry?: GameDifficultyRegistry,
  clientRegistry?: ClientRegistry,
  playerResearchRegistry?: PlayerResearchRegistry,
  randomNumberGenerator?: () => number
) => Withheld[] = (
  gameDifficultyRegistry: GameDifficultyRegistry = gameDifficultyRegistryInstance,
  clientRegistry: ClientRegistry = clientRegistryInstance,
  playerResearchRegistry: PlayerResearchRegistry = playerResearchRegistryInstance,
  randomNumberGenerator: () => number = rngInstance
): Withheld[] => [
  new Withheld(
    WITHHELD_RULE,
    new Criterion((): boolean => levelOf(gameDifficultyRegistry) === 0),
    new Criterion(
      (playerResearch: PlayerResearch): boolean =>
        !isHuman(playerResearch.player(), clientRegistry) &&
        !isBarbarian(playerResearch.player())
    ),
    new Criterion(
      (playerResearch: PlayerResearch, AdvanceType: typeof Advance): boolean =>
        playerResearchRegistry
          .entries()
          .some(
            (other: PlayerResearch): boolean =>
              isHuman(other.player(), clientRegistry) &&
              !other.completed(AdvanceType)
          )
    ),
    new Effect((): boolean => randomNumberGenerator() >= 0.5)
  ),
];

export default getRules;
