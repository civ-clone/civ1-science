"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.researchCountedTwice = exports.doublesResearchToward = exports.addsResearch = exports.knownElsewhere = exports.setiShare = exports.SETI_PROVIDER = void 0;
const PlayerGovernmentRegistry_1 = require("@civ-clone/core-government/PlayerGovernmentRegistry");
const PlayerResearchRegistry_1 = require("@civ-clone/core-science/PlayerResearchRegistry");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const ClientRegistry_1 = require("@civ-clone/core-client/ClientRegistry");
const GameDifficultyRegistry_1 = require("@civ-clone/core-difficulty/GameDifficultyRegistry");
const RuleIds_1 = require("../../RuleIds");
const Governments_1 = require("@civ-clone/civ1-government/Governments");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const ProcessYield_1 = require("@civ-clone/core-city/Rules/ProcessYield");
const Yields_1 = require("../../Yields");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const isHuman_1 = require("@civ-clone/civ1-difficulty/isHuman");
const level_1 = require("@civ-clone/civ1-difficulty/level");
const governedBy_1 = require("@civ-clone/base-government-change/lib/governedBy");
const civilDisorder_1 = require("@civ-clone/base-city-happiness/lib/civilDisorder");
/**
 * The provider civ1-wonder's SETI Program gives the research it adds to a city (`SetiProgram.name`). civ1-wonder depends
 *  on this package, so it's named rather than imported.
 */
exports.SETI_PROVIDER = 'SetiProgram';
/** The share of a city's research that the SETI Program added. */
const setiShare = (cityYields) => cityYields
    .filter((cityYield) => cityYield instanceof Yields_1.Research)
    .flatMap((cityYield) => cityYield.values())
    .filter(([, provider]) => provider === exports.SETI_PROVIDER)
    .reduce((total, [value]) => total + value, 0);
exports.setiShare = setiShare;
/**
 * Whether `playerResearch` is researching an advance that another civilization (not the Barbarians) already gained
 *  in play, even one since destroyed: v474.05 asks whether anyone discovered it first (`advance_owners[i] & 7`, civd
 *  `ADVISORS.C:100`, `ECONOMY.C` ~766). An advance a civilization started with doesn't count: those are given before
 *  `advance_owners` is set (`ECONOMY.C` ~724–726, ~822). For an advance that can be gained again (Future Technology),
 *  the player's own count too: v474.05 sets `advance_owners[71]` for whoever reaches it and never asks whether the
 *  owner is someone else, so research toward the next one doubles once the player has one
 *  (civ-clone/web-renderer#1674).
 */
const knownElsewhere = (playerResearch, playerResearchRegistry, researching = playerResearch.researching()) => {
    return (researching !== null &&
        playerResearchRegistry
            .entries()
            .some((other) => (other !== playerResearch || researching.repeatable === true) &&
            !(0, isBarbarian_1.default)(other.player()) &&
            other.completed(researching) &&
            !other
                .startingAdvances()
                .some((advance) => advance instanceof researching)));
};
exports.knownElsewhere = knownElsewhere;
/**
 * Whether a city's research adds to its player's at all: not in civil disorder, nor under Anarchy, when no scientific
 *  research happens (p217, Wilson, J.L & Emrich A. (1992). Sid Meier's Civilization, or Rome on 640K a Day. Rocklin,
 *  CA: Prima Publishing).
 */
const addsResearch = (city, cityYields, ruleRegistry = RuleRegistry_1.instance, playerGovernmentRegistry = PlayerGovernmentRegistry_1.instance) => !(0, civilDisorder_1.default)(city, cityYields, ruleRegistry) &&
    !(0, governedBy_1.default)(city.player(), [Governments_1.Anarchy], playerGovernmentRegistry);
exports.addsResearch = addsResearch;
/**
 * Whether `playerResearch`'s research counts twice toward `AdvanceType` (the advance being researched, by default): on
 *  Chieftain, for a person, toward an advance another civilization knows (civd `CITYMGT.C` ~1815–1820,
 *  civ-clone/web-renderer#174).
 */
const doublesResearchToward = (playerResearch, AdvanceType = playerResearch.researching(), playerResearchRegistry = PlayerResearchRegistry_1.instance, gameDifficultyRegistry = GameDifficultyRegistry_1.instance, clientRegistry = ClientRegistry_1.instance) => (0, level_1.levelOf)(gameDifficultyRegistry) === 0 &&
    (0, isHuman_1.default)(playerResearch.player(), clientRegistry) &&
    (0, exports.knownElsewhere)(playerResearch, playerResearchRegistry, AdvanceType);
exports.doublesResearchToward = doublesResearchToward;
/**
 * The research a city adds a second time where it counts twice: all of it but the SETI Program's half, which v474.05
 *  adds after the doubling.
 */
const researchCountedTwice = (research, cityYields) => Math.max(0, research - (0, exports.setiShare)(cityYields));
exports.researchCountedTwice = researchCountedTwice;
const getRules = (playerResearchRegistry = PlayerResearchRegistry_1.instance, ruleRegistry = RuleRegistry_1.instance, playerGovernmentRegistry = PlayerGovernmentRegistry_1.instance, gameDifficultyRegistry = GameDifficultyRegistry_1.instance, clientRegistry = ClientRegistry_1.instance) => [
    new ProcessYield_1.default(RuleIds_1.ADD_RESEARCH_RULE, new Criterion_1.default((cityYield) => cityYield instanceof Yields_1.Research), new Criterion_1.default((cityYield, city, yields) => (0, exports.addsResearch)(city, yields, ruleRegistry, playerGovernmentRegistry)), 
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
    new Effect_1.default((cityYield, city, cityYields) => {
        const playerResearch = playerResearchRegistry.getByPlayer(city.player()), doubled = (0, exports.doublesResearchToward)(playerResearch, playerResearch.researching(), playerResearchRegistry, gameDifficultyRegistry, clientRegistry);
        if (!doubled) {
            playerResearch.add(cityYield);
            return;
        }
        const research = cityYield.clone();
        research.add((0, exports.researchCountedTwice)(cityYield.value(), cityYields), 'Chieftain');
        playerResearch.add(research);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=process-yield.js.map