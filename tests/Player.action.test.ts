import { Alphabet, BronzeWorking, CeremonialBurial } from '../Advances';
import { describe, it } from 'mocha';
import AdvanceRegistry from '@civ-clone/core-science/AdvanceRegistry';
import { ChooseResearch } from '../PlayerActions';
import Player from '@civ-clone/core-player/Player';
import PlayerResearchRegistry from '@civ-clone/core-science/PlayerResearchRegistry';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import action from '../Rules/Player/action';
import added, {
  STARTING_ADVANCES_RULE,
  getStartingAdvancesRules,
} from '../Rules/Player/added';
import { expect } from 'chai';

describe('Player.action', () => {
  it('should provide a `ChooseResearch` `PlayerAction` when the `PlayerResearch` is not researching', () => {
    const ruleRegistry = new RuleRegistry(),
      playerResearchRegistry = new PlayerResearchRegistry(),
      advanceRegistry = new AdvanceRegistry();

    // The rule set's rule first, as civ1-enhanced loads before this package: it still runs once the player has its
    //  research.
    ruleRegistry.register(
      ...getStartingAdvancesRules(playerResearchRegistry, () => 0.5),
      ...action(playerResearchRegistry),
      ...added(advanceRegistry, playerResearchRegistry, ruleRegistry)
    );

    advanceRegistry.register(Alphabet, BronzeWorking);

    const player = new Player(ruleRegistry),
      playerResearch = playerResearchRegistry.getByPlayer(player);

    // The rule set's rule gives some advances on `Added`, as starting advances.
    expect(playerResearch.complete()).length(2);
    expect(playerResearch.startingAdvances()).length(2);

    playerResearchRegistry.register(playerResearch);

    expect(playerResearch.player().actions()).length(0);

    advanceRegistry.register(CeremonialBurial);

    expect(playerResearch.player().mandatoryActions()).length(1);
    expect(playerResearch.player().action()).instanceof(ChooseResearch);

    playerResearch.research(playerResearch.available()[0]);

    expect(playerResearch.player().mandatoryActions()).length(0);
  });

  // civ-clone/web-renderer#1646: v474.05 gives no random advances, so they are a rule set's to register.
  it("should give a new player no advances with this package's own rules", () => {
    const ruleRegistry = new RuleRegistry(),
      playerResearchRegistry = new PlayerResearchRegistry(),
      advanceRegistry = new AdvanceRegistry();

    ruleRegistry.register(
      ...added(advanceRegistry, playerResearchRegistry, ruleRegistry)
    );

    advanceRegistry.register(Alphabet, BronzeWorking);

    expect(
      playerResearchRegistry.getByPlayer(new Player(ruleRegistry)).complete()
    ).length(0);
    expect(ruleRegistry.getById(STARTING_ADVANCES_RULE)).null;
    expect(
      getStartingAdvancesRules(playerResearchRegistry).map((rule) => rule.id())
    ).eql(['civ1-science:player/added/starting-advances']);
  });
});
