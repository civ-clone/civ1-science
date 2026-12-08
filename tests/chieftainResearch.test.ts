import {
  Alphabet,
  BronzeWorking,
  CeremonialBurial,
  FutureTechnology,
  HorsebackRiding,
  Masonry,
  Pottery,
} from '../Advances';
import {
  Chieftain,
  King,
  Warlord,
} from '@civ-clone/civ1-difficulty/Difficulties';
import { describe, it } from 'mocha';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import Advance from '@civ-clone/core-science/Advance';
import AdvanceRegistry from '@civ-clone/core-science/AdvanceRegistry';
import Barbarian from '@civ-clone/base-civilization-barbarian/Barbarian';
import Client from '@civ-clone/core-client/Client';
import ClientRegistry from '@civ-clone/core-client/ClientRegistry';
import Cost from '@civ-clone/core-science/Rules/Cost';
import Difficulty from '@civ-clone/core-difficulty/Difficulty';
import Effect from '@civ-clone/core-rule/Effect';
import GameDifficultyRegistry from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import Player from '@civ-clone/core-player/Player';
import PlayerRegistry from '@civ-clone/core-player/PlayerRegistry';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import PlayerResearchRegistry from '@civ-clone/core-science/PlayerResearchRegistry';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import { Research } from '../Yields';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import { expect } from 'chai';
import offered, { offeredFrom } from '../Rules/Research/offered';
import processYield, {
  SETI_PROVIDER,
  doublesResearchToward,
  researchCountedTwice,
} from '../Rules/City/process-yield';
import setUpCity from '@civ-clone/civ1-city/tests/lib/setUpCity';
import withheld from '../Rules/Research/withheld';

type Seat = 'person' | 'computer' | 'barbarian';

// civ-clone/web-renderer#174, from civd (the citations are on the rules).
describe('Chieftain research', (): void => {
  const setUp = (Level: typeof Difficulty, rolls: number[] = []) => {
    const ruleRegistry = new RuleRegistry(),
      advanceRegistry = new AdvanceRegistry(),
      playerResearchRegistry = new PlayerResearchRegistry(),
      gameDifficultyRegistry = new GameDifficultyRegistry(),
      clientRegistry = new ClientRegistry(),
      playerRegistry = new PlayerRegistry(),
      seat = (player: Player, kind: Seat): PlayerResearch => {
        const playerResearch = new PlayerResearch(
          player,
          advanceRegistry,
          ruleRegistry
        );

        if (kind === 'person') {
          clientRegistry.register(new Client(player));
        }

        if (kind === 'computer') {
          clientRegistry.register(new AIClient(player));
        }

        if (kind === 'barbarian') {
          player.setCivilization(new Barbarian());
          clientRegistry.register(new AIClient(player));
        }

        playerResearchRegistry.register(playerResearch);
        playerRegistry.register(player);

        return playerResearch;
      };

    gameDifficultyRegistry.set(Level);
    advanceRegistry.register(
      Alphabet,
      BronzeWorking,
      CeremonialBurial,
      HorsebackRiding,
      Masonry,
      Pottery
    );
    ruleRegistry.register(
      new Cost(new Effect((): number => 20)),
      ...processYield(
        playerResearchRegistry,
        ruleRegistry,
        undefined,
        gameDifficultyRegistry,
        clientRegistry
      ),
      ...withheld(
        gameDifficultyRegistry,
        clientRegistry,
        playerResearchRegistry,
        (): number => rolls.shift() ?? 0,
        playerRegistry
      ),
      ...offered(gameDifficultyRegistry, clientRegistry, ruleRegistry)
    );

    return {
      ruleRegistry,
      seat,
      playerRegistry,
      playerResearchRegistry,
      gameDifficultyRegistry,
      clientRegistry,
    };
  };

  describe('double research toward an advance someone has', (): void => {
    const progressAfter = async (
      Level: typeof Difficulty,
      kind: Seat,
      knownBy: Seat | null,
      yields: Research[] = [new Research(6)],
      starting: boolean = false
    ): Promise<number> => {
      const { ruleRegistry, seat } = setUp(Level),
        city = await setUpCity({ ruleRegistry }),
        playerResearch = seat(city.player(), kind);

      if (knownBy !== null) {
        seat(new Player(), knownBy).addAdvance(Alphabet, { starting });
      }

      playerResearch.research(Alphabet);

      ruleRegistry.process(
        ProcessYield,
        new Research(
          yields.reduce((total, part) => total + part.value(), 0),
          'Consolidated'
        ),
        city,
        yields
      );

      return playerResearch.progress().value();
    };

    it('counts a person’s research twice on Chieftain when another civilization knows the advance', async (): Promise<void> => {
      expect(await progressAfter(Chieftain, 'person', 'computer')).to.equal(12);
    });

    it('counts it once when nobody else knows it', async (): Promise<void> => {
      expect(await progressAfter(Chieftain, 'person', null)).to.equal(6);
    });

    it('counts it once when only the Barbarians know it', async (): Promise<void> => {
      expect(await progressAfter(Chieftain, 'person', 'barbarian')).to.equal(6);
    });

    it('counts it once when the other civilization only started with it', async (): Promise<void> => {
      expect(
        await progressAfter(
          Chieftain,
          'person',
          'computer',
          [new Research(6)],
          true
        )
      ).to.equal(6);
    });

    it('counts it once on Warlord', async (): Promise<void> => {
      expect(await progressAfter(Warlord, 'person', 'computer')).to.equal(6);
    });

    it('counts it once for a computer player', async (): Promise<void> => {
      expect(await progressAfter(Chieftain, 'computer', 'person')).to.equal(6);
    });

    it('adds the SETI Program’s share only once', async (): Promise<void> => {
      // 6 of the city's own, and 3 from the SETI Program: 9, and 6 more on Chieftain.
      expect(
        await progressAfter(Chieftain, 'person', 'computer', [
          new Research(6),
          new Research(3, 'SetiProgram'),
        ])
      ).to.equal(15);
    });
  });

  describe('withheld advances', (): void => {
    const researched = (
      Level: typeof Difficulty,
      kind: Seat,
      personKnows: boolean,
      rolls: number[]
    ): PlayerResearch => {
      const { seat } = setUp(Level, rolls),
        person = seat(new Player(), 'person'),
        playerResearch = seat(new Player(), kind);

      if (personKnows) {
        person.addAdvance(Alphabet);
      }

      playerResearch.research(Alphabet);
      playerResearch.add(new Research(25));

      return playerResearch;
    };

    it('withholds a computer player’s advance the person doesn’t have on a high roll', (): void => {
      const playerResearch = researched(Chieftain, 'computer', false, [0.5]);

      expect(playerResearch.completed(Alphabet)).to.false;
      expect(playerResearch.researching()).to.equal(Alphabet);
      expect(playerResearch.progress().value()).to.equal(5);
    });

    it('gives it on a low roll', (): void => {
      expect(
        researched(Chieftain, 'computer', false, [0.49]).completed(Alphabet)
      ).to.true;
    });

    it('gives it when the person has it, without a roll', (): void => {
      const rolls = [0.9],
        playerResearch = researched(Chieftain, 'computer', true, rolls);

      expect(playerResearch.completed(Alphabet)).to.true;
      expect(rolls).to.eql([0.9]);
    });

    // civ-clone/web-renderer#1672: a defeated player leaves `PlayerRegistry`, and their research stays registered.
    it('gives it when the only person without it has been defeated, without a roll', (): void => {
      const rolls = [0.9],
        { playerRegistry, seat } = setUp(Chieftain, rolls),
        defeated = seat(new Player(), 'person'),
        person = seat(new Player(), 'person'),
        playerResearch = seat(new Player(), 'computer');

      person.addAdvance(Alphabet);
      playerRegistry.unregister(defeated.player());

      playerResearch.research(Alphabet);
      playerResearch.add(new Research(25));

      expect(playerResearch.completed(Alphabet)).to.true;
      expect(rolls).to.eql([0.9]);
    });

    it('still withholds it for a person in the game, with another defeated', (): void => {
      const { playerRegistry, seat } = setUp(Chieftain, [0.5]),
        defeated = seat(new Player(), 'person'),
        playerResearch = seat(new Player(), 'computer');

      seat(new Player(), 'person');
      defeated.addAdvance(Alphabet);
      playerRegistry.unregister(defeated.player());

      playerResearch.research(Alphabet);
      playerResearch.add(new Research(25));

      expect(playerResearch.completed(Alphabet)).to.false;
    });

    it('never withholds on Warlord', (): void => {
      expect(researched(Warlord, 'computer', false, [0.9]).completed(Alphabet))
        .to.true;
    });

    it('never withholds a person’s advance', (): void => {
      expect(researched(Chieftain, 'person', false, [0.9]).completed(Alphabet))
        .to.true;
    });
  });

  describe('the advances offered', (): void => {
    // Civ1's numbers: Alphabet 0, Masonry 16, Bronze Working 17, Ceremonial Burial 25, Horseback Riding 31, Pottery 42.
    const available: (typeof Advance)[] = [
      Pottery,
      HorsebackRiding,
      CeremonialBurial,
      BronzeWorking,
      Masonry,
      Alphabet,
    ];

    it('lists two, then leaves out each advance i with (i - tech_count) % 3 == 0, in Civ1’s order', (): void => {
      // tech_count 1: 0 and 16 are listed; 17 (16 % 3 = 1) is; 25 (24) and 31 (30) aren't; 42 (41 % 3 = 2) is.
      expect(offeredFrom(available, 1)).to.eql([
        Alphabet,
        Masonry,
        BronzeWorking,
        Pottery,
      ]);
      // tech_count 2: 0, 16; 17 (15) is left out; 25 (23), 31 (29) and 42 (40) aren't.
      expect(offeredFrom(available, 2)).to.eql([
        Alphabet,
        Masonry,
        CeremonialBurial,
        HorsebackRiding,
        Pottery,
      ]);
    });

    it('always lists the first two', (): void => {
      // tech_count 0: Alphabet (0) and Ceremonial Burial (25) would both be left out, but are first and second.
      expect(offeredFrom([CeremonialBurial, Alphabet], 0)).to.eql([
        Alphabet,
        CeremonialBurial,
      ]);
    });

    const offeredTo = (Level: typeof Difficulty, kind: Seat) => {
      const { seat } = setUp(Level);

      return seat(new Player(), kind).offered();
    };

    it('offers a person fewer from Warlord up', (): void => {
      // Nothing known: tech_count 1. `offered()` keeps `available()`'s order, the order they were registered in.
      expect(offeredTo(King, 'person')).to.eql([
        Alphabet,
        BronzeWorking,
        Masonry,
        Pottery,
      ]);
    });

    it('keeps offering the advance being researched', (): void => {
      const { seat } = setUp(King),
        playerResearch = seat(new Player(), 'person');

      // Ceremonial Burial (25) is left out with tech_count 1, but stays while it's being researched.
      playerResearch.research(CeremonialBurial);

      expect(playerResearch.offered()).to.eql([
        Alphabet,
        BronzeWorking,
        CeremonialBurial,
        Masonry,
        Pottery,
      ]);
    });

    it('offers every advance on Chieftain, and to a computer player', (): void => {
      expect(offeredTo(Chieftain, 'person')).to.have.length(6);
      expect(offeredTo(King, 'computer')).to.have.length(6);
    });
  });
  describe('the helpers a client estimates with', (): void => {
    const toward = (
      Level: typeof Difficulty,
      kind: Seat,
      knownBy: Seat | null,
      starting: boolean = false
    ): boolean => {
      const {
          seat,
          playerResearchRegistry,
          gameDifficultyRegistry,
          clientRegistry,
        } = setUp(Level),
        playerResearch = seat(new Player(), kind);

      if (knownBy !== null) {
        seat(new Player(), knownBy).addAdvance(Alphabet, { starting });
      }

      // Not the advance being researched: a client asks about each advance it offers.
      playerResearch.research(Pottery);

      expect(playerResearch.researching()).to.equal(Pottery);

      return doublesResearchToward(
        playerResearch,
        Alphabet,
        playerResearchRegistry,
        gameDifficultyRegistry,
        clientRegistry
      );
    };

    it('says a person’s research counts twice toward any advance another civilization gained, on Chieftain', (): void => {
      expect(toward(Chieftain, 'person', 'computer')).to.equal(true);
    });

    // civ-clone/web-renderer#1674: v474.05 marks Future Technology as owned by whoever reaches it, the player too.
    it('says it counts twice toward Future Technology once the player has one, and toward no other advance of their own', (): void => {
      const {
          seat,
          playerResearchRegistry,
          gameDifficultyRegistry,
          clientRegistry,
        } = setUp(Chieftain),
        playerResearch = seat(new Player(), 'person'),
        doubled = (AdvanceType: typeof Advance): boolean =>
          doublesResearchToward(
            playerResearch,
            AdvanceType,
            playerResearchRegistry,
            gameDifficultyRegistry,
            clientRegistry
          );

      expect(doubled(FutureTechnology)).to.equal(false);

      playerResearch.addAdvance(FutureTechnology);
      playerResearch.addAdvance(Alphabet);

      expect(doubled(FutureTechnology)).to.equal(true);
      expect(doubled(Alphabet)).to.equal(false);
    });

    it('asks about the advance being researched by default', (): void => {
      const {
          seat,
          playerResearchRegistry,
          gameDifficultyRegistry,
          clientRegistry,
        } = setUp(Chieftain),
        playerResearch = seat(new Player(), 'person');

      seat(new Player(), 'computer').addAdvance(Alphabet);

      const doubled = (): boolean =>
        doublesResearchToward(
          playerResearch,
          undefined,
          playerResearchRegistry,
          gameDifficultyRegistry,
          clientRegistry
        );

      playerResearch.research(Pottery);
      expect(doubled()).to.equal(false);

      playerResearch.research(Alphabet);
      expect(doubled()).to.equal(true);
    });

    it('says it doesn’t otherwise', (): void => {
      expect(toward(Chieftain, 'person', null)).to.equal(false);
      expect(toward(Chieftain, 'person', 'computer', true)).to.equal(false);
      expect(toward(Chieftain, 'person', 'barbarian')).to.equal(false);
      expect(toward(Chieftain, 'computer', 'computer')).to.equal(false);
      expect(toward(Warlord, 'person', 'computer')).to.equal(false);
    });

    it('counts all of a city’s research twice but the SETI Program’s share', (): void => {
      expect(researchCountedTwice(6, [new Research(6)])).to.equal(6);
      expect(
        researchCountedTwice(9, [
          new Research(6),
          new Research(3, SETI_PROVIDER),
        ])
      ).to.equal(6);
      expect(researchCountedTwice(0, [])).to.equal(0);
    });
  });
});
