"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const action_1 = require("./Rules/Player/action");
const added_1 = require("./Rules/Player/added");
const advance_count_1 = require("./Rules/Research/advance-count");
const captured_1 = require("./Rules/City/captured");
const complete_1 = require("./Rules/Research/complete");
const cost_1 = require("./Rules/Research/cost");
const offered_1 = require("./Rules/Research/offered");
const process_yield_1 = require("./Rules/City/process-yield");
const requirements_1 = require("./Rules/Research/requirements");
const Requirements_1 = require("./Requirements");
const started_1 = require("./Rules/Research/started");
const turn_start_1 = require("./Rules/Player/turn-start");
const withheld_1 = require("./Rules/Research/withheld");
const core_game_1 = require("@civ-clone/core-game");
const register = (game) => {
    game.rules.register(...(0, action_1.default)(game.playerResearch), 
    // Not the random starting advances (`getStartingAdvancesRules`): a rule set registers those
    //  (civ-clone/web-renderer#1646).
    ...(0, added_1.default)(game.advances, game.playerResearch, game.rules), ...(0, captured_1.default)(game.playerResearch, game.rng, game.clients), ...(0, complete_1.default)(game.engine), ...(0, advance_count_1.default)(), ...(0, cost_1.default)(game.difficulty, game.clients, game.playerResearch, game.turn, game.year, game.rules), ...(0, process_yield_1.default)(game.playerResearch, game.rules, game.playerGovernments, game.difficulty, game.clients), ...(0, withheld_1.default)(game.difficulty, game.clients, game.playerResearch, game.rng, game.players), ...(0, offered_1.default)(game.difficulty, game.clients, game.rules));
    // Which advances a player can research, from the entries in `Requirements`: their rules land where the research
    //  rules always were, so nothing else moves in the order rules run (civ-clone/web-renderer#37).
    game.requirements.add(requirements_1.deriveRequirementsRules, ...Requirements_1.default);
    game.rules.register((0, requirements_1.futureTechnology)(game.advances), ...(0, started_1.default)(game.engine), ...(0, turn_start_1.default)(game.playerResearch, game.rules));
};
exports.register = register;
// The plugin loader imports each package for this side effect. Until it passes
// a `Game` of its own, dropping it would produce a game with silently absent
// rules — no error, just wrong behaviour.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map