import Advance from '@civ-clone/core-science/Advance';
/**
 * Civ1's advances in its own order, the number v474.05 knows each by (civd `GAME.C` `advances[72]`). 67 to 70 are
 *  unused, and Future Technology is 71.
 */
export declare const civ1AdvanceOrder: (typeof Advance | null)[];
/** The number v474.05 knows `AdvanceType` by, or -1 for an advance that isn't one of Civ1's. */
export declare const civ1AdvanceNumber: (AdvanceType: typeof Advance) => number;
export default civ1AdvanceOrder;
