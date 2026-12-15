// Public surface of the submodule boundary. Every other module in the
// overview imports from here, never directly from "features/..." or
// "sunflower-land/..." paths. Re-exports are explicit (not export *) so
// upstream signature changes fail to compile here, not 12 callsites away.

export {
  getCropYieldAmount,
  getPatchFruitYield,
  getGreenhouseYield,
  getCropMachinePackYield,
  getWoodYield,
  getStoneYield,
  getIronYield,
  getGoldYield,
  getCrimstoneYield,
  getOilYield,
  type CropYieldArgs,
  type PatchFruitYieldArgs,
  type GreenhouseYieldArgs,
  type CropMachinePackYieldArgs,
  type WoodYieldArgs,
  type StoneYieldArgs,
  type IronYieldArgs,
  type GoldYieldArgs,
  type CrimstoneYieldArgs,
  type OilYieldArgs,
} from "./yields.ts";
export {
  batchCropYields,
  batchPatchFruitYields,
  batchGreenhouseYields,
  batchWoodYields,
  batchStoneYields,
  batchIronYields,
  batchGoldYields,
  batchCrimstoneYields,
  batchSunstoneYields,
  batchOilYields,
} from "./batch-yields.ts";
export {
  getItemIcon,
  getBoostIcon,
  getBoostLabel,
  getBudImage,
} from "./icons.ts";
// Typed Object.entries / Object.keys — upstream's thin wrappers that
// preserve the `keyof T` and value types, so iterating
// `producing.items` / `recipe.outputs` (both
// `Partial<Record<InventoryItemName, …>>`) yields `[InventoryItemName,
// …]` instead of `[string, …]`.
export { getObjectEntries, getKeys } from "lib/object";
// Hydrates the raw API payload into a GameState — wraps inventory /
// balance / stock fields in Decimal so upstream helpers that call
// `.gt(0)` (e.g. animal boost gates on "Barn Manager") work. The API
// response itself ships plain numbers.
export { makeGame } from "features/game/lib/transforms";

// Pure passthroughs from the submodule. Re-exporting keeps timer files
// inside the boundary rule (only src/game/** may import from features/*).
export { FLOWERS, FLOWER_SEEDS } from "features/game/types/flowers";
export { getFlowerAmount } from "features/game/events/landExpansion/harvestFlower";
export { CROPS, GREENHOUSE_CROPS } from "features/game/types/crops";
export {
  PATCH_FRUIT,
  PATCH_FRUIT_SEEDS,
  GREENHOUSE_FRUIT,
} from "features/game/types/fruits";
export {
  TREE_RECOVERY_TIME,
  STONE_RECOVERY_TIME,
  IRON_RECOVERY_TIME,
  GOLD_RECOVERY_TIME,
  CRIMSTONE_RECOVERY_TIME,
  SUNSTONE_RECOVERY_TIME,
} from "features/game/lib/constants";
export { OIL_RESERVE_RECOVERY_TIME } from "features/game/events/landExpansion/drillOilReserve";
// Live ready-at derivation across BOTH boost models. Upstream's
// speed-rate refactor turned temporary collectibles (Sparrow Shrine,
// hourglasses, totems, …) from a one-shot discount baked in at
// plant/chop/mine time into live SPEED windows: while a boost window is
// open the in-progress timer accrues faster. Each `get…ReadyAt` resolves
// the real ready time for a node — when it carries the new
// `baseDurationMs` marker they derive it from the active boost windows,
// otherwise they fall back to the legacy back-dated
// `plantedAt` / `choppedAt` / `minedAt` + base duration. Calling these
// instead of recomputing the formula ourselves keeps us off the
// replication path (CLAUDE.md) and meant the dashboard's countdowns stayed
// correct when SPEED_BOOSTS was released to every farm (#7982) — no
// overview change needed. Covered slices: crops (#7382), trees (#7391), mines (#7392),
// fruit (#7394), flowers (#7395), crop fertilisers (#7396 — Rapid Root /
// Sproutroot Surprise are a per-plot window, so `getCropReadyAt` takes the
// plot's `fertiliser` as a 4th arg, mirroring `getFruitReadyAt` +
// Turbofruit Mix), greenhouse (greenhouse crops/fruit get their own boost
// windows — totems / Tortoise Shrine / Harvest Hourglass — plus the pot's
// Greenhouse Glow fertiliser window, so `getGreenhouseReadyAt` takes the
// pot's `fertiliser` as a 3rd arg; `getGreenhousePotReadyAt` is the
// pot-level convenience that reads `pot.plant` / `pot.fertiliser` for us),
// oil reserves (#7404 — permanent boosts Dev Wrench / Oil Be Back are baked
// into the reserve's `baseDurationMs`, and the temporary Stag Shrine half is
// a live 1.35x speed window; `getOilReserveReadyAt` resolves both), and
// animal sleep (#7578 — Collie Shrine (Cow/Sheep) and Bantam Shrine
// (Chicken) became 1.35x rate windows over the nap, so a shrine placed
// mid-sleep speeds up the remainder; `getAnimalReadyAt` resolves the live
// wake time and `animal.awakeAt` is now only the legacy fallback it returns
// when the animal carries no `baseDurationMs` marker), and cooking (#7582 —
// Gourmet Hourglass / Super + Time Warp Totem / Legendary Shrine at 2x and
// Boar Shrine at 1.25x; see `getCookingQueueReadyAts` below, which is
// queue-shaped rather than per-node).
export { getCropReadyAt } from "features/game/events/landExpansion/harvest";
export { getTreeReadyAt } from "features/game/events/landExpansion/chop";
export { getMineReadyAt } from "features/game/lib/resourceNodes";
export { getFruitReadyAt } from "features/game/events/landExpansion/fruitPatchReadiness";
export { getFlowerReadyAt } from "features/game/lib/flowerBedReadiness";
export {
  getGreenhouseReadyAt,
  getGreenhousePotReadyAt,
} from "features/game/events/landExpansion/greenhouseReadiness";
export { getOilReserveReadyAt } from "features/game/events/landExpansion/drillOilReserve";
export { getAnimalReadyAt } from "features/game/lib/animals";
// Cooking is the one SEQUENTIAL windowed activity: a queued recipe cannot
// start until the one ahead finishes, so ready times resolve as a chain
// over the whole queue rather than per node — a recipe with no `startedAt`
// begins at the DERIVED ready time of its predecessor, which is what lets a
// boost placed mid-cook pull the rest of the queue forward. Hence a
// queue-shaped helper instead of a `getXReadyAt(node)` one. Only cooking
// buildings' `crafting` queues are windowed; the Fish Market's `processing`
// queue is still plain `startAt + duration` upstream (processResource.ts),
// so it keeps its stored readyAt. A building's oil tank is itself a speed
// window over the queue (#7957), so the helper also takes the tank ledger —
// read it with `getCookingOil`, exactly as upstream's own cooking UI does.
export {
  getCookingOil,
  getCookingQueueReadyAts,
} from "features/game/lib/cookingReadiness";
// Crafting Box (#7654) — the second SEQUENTIAL windowed activity, same shape
// as cooking: one box, one queue, a craft with no `startedAt` chains off the
// derived time the box next frees up. Two crafting-only wrinkles the helper
// already handles for us: a Fox Shrine instant proc (`baseDurationMs === 0`)
// sits in the queue ready at its own anchor and never OCCUPIES the box, so
// crafts behind it chain off the last real craft; and legacy crafts (no
// `baseDurationMs`) keep their stored `readyAt` while still advancing the
// cursor, so a part-migrated queue resolves correctly.
export { getCraftingQueueReadyAts } from "features/game/lib/craftingReadiness";
// Crop Machine (#7608, #7674) — windowed too, but the odd one out: packs grow
// sequentially AND the tank drains 1:1 with the wall clock while a pack is
// growing, so a boost both finishes a pack sooner and burns less fuel. Ready
// times and fuel therefore have to be resolved in one forward pass over the
// whole queue, which is what `resolveCropMachine` does — it returns a timing
// per pack (`readyAt` when the pack completes, `growsUntil` when the tank runs
// dry mid-pack, neither when the pack never starts). `getCropMachineBoostWindows`
// builds the windows (Tortoise Shrine is the machine's only temporary boost).
// A legacy machine (no `oilSettledAt`) passes its stored `readyAt`s straight
// through, so this is safe to call unconditionally.
export { resolveCropMachine } from "features/game/lib/cropMachineReadiness";
export type { CropMachinePackTiming } from "features/game/lib/cropMachineReadiness";
export { getCropMachineBoostWindows } from "features/game/lib/boostWindows";
// Lava pits — `getLavaPitTime` returns the boost-scaled production time
// (Obsidian Necklace, Magma Stone); `getObsidianYield` returns the per-
// collection obsidian amount plus the boosts that contributed to it.
export {
  LAVA_PIT_TIME,
  getLavaPitTime,
} from "features/game/events/landExpansion/startLavaPit";
export { getObsidianYield } from "features/game/events/landExpansion/collectLavaPit";
// Crab traps — `getCrustaceanAmount` boosts a base catch amount by
// trap-specific boosts (Crab House flat +2, Pistol Shrimp 20% PRNG +1).
// Caller passes `prngArgs` seeded by farmActivity[`${name} Caught`] so
// the Pistol Shrimp roll matches what the server will compute at
// collection time.
export { getCrustaceanAmount } from "features/game/events/landExpansion/collectWaterTrap";
// Animals — `getAnimalLevel` maps experience → level, `ANIMAL_RESOURCE_DROP`
// is the per-level base drop table, and `getResourceDropAmount` threads
// all boosts (collectibles, wearables, skills, Buds) onto a single
// resource for a given animal.
export { ANIMAL_RESOURCE_DROP } from "features/game/types/animals";
export {
  getAnimalLevel,
  getResourceDropAmount,
} from "features/game/lib/animals";
// Every animal building, as its BuildingName ("Hen House", "Barn",
// "Pigpen") and as its GameState key ("henHouse", "barn", "pigpen"), in
// the same order. Upstream derives both from one exhaustive set, so
// looping over these instead of naming the buildings means a new one
// (the Pigpen, Chapter 16) can't be missed.
export {
  ANIMAL_BUILDING_TYPES,
  type AnimalBuildingType,
} from "features/game/types/animals";
export {
  ANIMAL_BUILDING_KEYS,
  makeAnimalBuildingKey,
} from "features/game/lib/animals";
// Cooking + processing yield prediction. `getCookingAmount` takes an
// explicit counter so we can thread per-recipe PRNG sequences across
// the queue (Fiery Jackpot, Master Chef's Cleaver). Fish Market reads
// its counter straight from `farmActivity` and returns the boost list
// already itemised.
export { getCookingAmount } from "features/game/events/landExpansion/collectRecipe";
export { getProcessedResourceAmount } from "features/game/events/landExpansion/collectProcessedResource";
// Discriminator dictionaries for the cooking / processing recipe union.
// `name in COOKABLES` narrows `CookableName | ProcessedResource` →
// `CookableName`; `name in PROCESSED_RESOURCES` does the inverse. Used
// by the cooking-timer extractor.
export { COOKABLES } from "features/game/types/consumables";
export { PROCESSED_RESOURCES } from "features/game/types/processedFood";
// Per-building queue / capacity caps used by the IdlePanel to compute
// "X slots free". `hasVipAccess` gates the larger cap for cooking and
// fish processing; `getBoostedAnimalCapacity` accounts for skill /
// collectible / wearable bonuses on animal building capacity.
export { MAX_COOKING_SLOTS } from "features/game/events/landExpansion/cook";
export { MAX_FISH_PROCESSING_SLOTS } from "features/game/events/landExpansion/processResource";
export { MAX_QUEUE_SIZE as MAX_CROP_MACHINE_QUEUE_SIZE } from "features/game/events/landExpansion/supplyCropMachine";
export {
  hasVipAccess,
  hasLifetimeFarmerBanner,
} from "features/game/lib/vipAccess";
export { getBoostedAnimalCapacity } from "features/game/events/landExpansion/buyAnimal";
export { getNextLoveAvailableAt } from "features/game/events/landExpansion/loveAnimal";
export { getMaxFermentationSlots } from "features/game/types/fermentation";
export { getMaxSpiceRackSlots } from "features/game/types/spiceRack";
export { getAgingSlotCount } from "features/game/types/aging";
// Composters — `rollWormAmount` deterministically predicts the
// worm yield at collect time (same PRNG seed the server uses), and
// `composterDetails` maps each composter to its worm type
// (Earthworm / Grub / Red Wiggler).
export { rollWormAmount } from "features/game/events/landExpansion/composterBait";
export {
  getCompostAmount,
  getReadyAt as getComposterReadyAt,
} from "features/game/events/landExpansion/startComposter";
export { composterDetails } from "features/game/types/composters";
// Aging shed — three sub-racks (aging / fermentation / spice). Recipe
// lookups give us the output item + duration for each job. Aged-fish
// jobs are `Aged ${fishName}`, but each carries a chance to flip to
// `Prime Aged ${fishName}` — a seeded-PRNG roll resolved at collect.
// We surface that prediction by dry-running upstream `collectAgedFish`
// (never replicating the seed math): call it with a future `createdAt`
// and read `agingShed.lastAgingCollect` for the per-slot prime/normal
// outcome. `getPrimeAgedChance` gives the headline % for the card.
export { getFermentationRecipe } from "features/game/types/fermentation";
export { getSpiceRackRecipe } from "features/game/types/spiceRack";
export {
  collectAgedFish,
  type CollectAgedFishAction,
} from "features/game/events/landExpansion/collectAgedFish";
// Spice Rack — the `Refiner` skill grants a seeded-PRNG chance (resolved
// inside upstream `getAgingOutput` at collect) to add +1 to `Refined Salt`
// outputs. `getRefinedSaltChance` gives the headline % for the card (15 if
// the player has Refiner, else 0). Per-slot prediction rides on
// `predictSpiceOutputs` (see spiceOutputs.ts): because the roll lives
// inside the exported `getAgingOutput`, we thread the collect counter and
// read the realized amount — no PRNG replication, no upstream record.
export {
  getPrimeAgedChance,
  getRefinedSaltChance,
} from "features/game/types/agingFormulas";
export { predictSpiceOutputs, type SpiceJobOutput } from "./spiceOutputs.ts";
// Salt farm — these are deterministic helpers; never read salt.storedCharges
// or salt.nextChargeAt directly off the game state. Run the node through
// `materializeSaltRegen` first so accrued charges since the last server
// touch are realized against `now`.
export {
  materializeSaltRegen,
  getSaltChargeGenerationTime,
  getMaxStoredSaltCharges,
  getNextSaltChargeInSeconds,
  getSaltYieldPerRake,
  SALT_CHARGE_GENERATION_TIME,
  MAX_STORED_SALT_CHARGES_PER_NODE,
  BASE_SALT_YIELD,
} from "features/game/types/salt";
export {
  DEFAULT_HONEY_PRODUCTION_TIME,
  refreshBeehives,
  getCurrentHoneyProduced,
  getCurrentSpeed,
  getHoneyMultiplier,
} from "./beehives.ts";
// Bumpkin level helpers. `getAscensionLevel` is the ascension-aware
// standing (within-ascension level 1..50 + progress + isReadyToAscend);
// `getTotalBumpkinLevel` is the monotonic lifetime total. Ascension is
// live for everyone now, so the cap is the fixed `PRE_ASCENSION_MAX_LEVEL`
// (150) rather than a flag-dependent one. All are driven by the canonical
// LEVEL_EXPERIENCE table upstream.
export {
  getAscensionLevel,
  getExperienceToNextLevel,
  getTotalBumpkinLevel,
  isMaxLevel,
} from "features/game/lib/level";
export type { AscensionLevel } from "features/game/lib/level";
// Power skills — `getPowerSkills` returns the `power: true` entries of
// the revamp skill tree; `getSkillCooldown` applies the cooldown boost
// (Luna's Crescent halves it). The power-skills timer reads
// `bumpkin.previousPowerUseAt[name] + getSkillCooldown(...)` for the
// next-available timestamp, exactly as the in-game PowerSkills panel does.
export { getPowerSkills } from "features/game/types/bumpkinSkills";
export { getSkillCooldown } from "features/game/events/landExpansion/skillUsed";
// Deliveries — `getOrderSellPrice` handles boost-adjusted coin / SFL
// rewards, `generateDeliveryTickets` handles seasonal-ticket rewards
// (those aren't stored on the order; upstream computes them at claim
// time from the NPC + VIP + chapter boost items + Double Delivery
// calendar event). `getChapterTicket` tells us which token icon to
// render for the current season.
export {
  getOrderSellPrice,
  generateDeliveryTickets,
} from "features/game/events/landExpansion/deliver";
export { isTicketNPC } from "features/island/delivery/lib/delivery";
export {
  getChapterTicket,
  getCurrentChapter,
} from "features/game/types/chapters";
export type { Order, Delivery } from "features/game/types/game";
// Chore Board. Each NPC offers one chore at a time (`choreBoard.chores`,
// keyed by NPCName). `NPC_CHORES[name].requirement` is the goal and
// `.progress(game)` the lifetime activity count; `getChoreProgress`
// subtracts the chore's stored `initialProgress` to give the count earned
// since it was issued (so we never re-derive the activity math). The chore
// `name` is itself the human-readable task ("Harvest Sunflowers 150 times"),
// which we render verbatim (CHORE_DETAILS' i18n'd `description` resolves to
// "" under our stubbed i18n). We do pull in `CHORE_DETAILS` for its `icon`,
// though — it's the canonical chore → item-image map the in-game Codex board
// renders, so the panel shows the same per-chore icon without us replicating
// the 300-entry chore → item lookup locally.
// `generateChoreRewards` returns the reward items with the chapter-ticket
// amount already boosted (VIP +2, chapter collectibles / wearables +1 each)
// — the same value the player banks on completion.
export { NPC_CHORES, getChoreProgress } from "features/game/types/choreBoard";
export { CHORE_DETAILS } from "features/island/hud/components/codex/lib/choreDetails";
export { generateChoreRewards } from "features/game/events/landExpansion/completeNPCChore";
export type {
  ChoreBoard,
  NpcChore,
  ChoreName,
} from "features/game/types/choreBoard";
// Bounties (Poppy's exchange board). `bounties.requests` holds the active
// asks; `bounties.completed` the fulfilled ids. `BOUNTY_CATEGORIES` is the
// set of upstream type-guards that bucket a request by the item wanted —
// animal bounties match none (they're exchanged at the barn, not Poppy's
// board), so we use the guards both to keep the board's non-animal subset
// and to narrow the Mark (has `quantity`) / Obsidian (has `sfl`) variants.
// `canSellBounty` is the single eligibility check (request exists, not
// already sold, enough owned); `generateBountyTicket` / `generateBountyCoins`
// apply the same boosts the server does at claim time. `getCountAndType` is
// upstream's "how many of this does the player actually have" (counts placed
// collectibles, not just raw inventory).
export {
  BOUNTY_CATEGORIES,
  canSellBounty,
  generateBountyTicket,
  generateBountyCoins,
} from "features/game/events/landExpansion/sellBounty";
export { getCountAndType } from "features/island/hud/components/inventory/utils/inventory";
export type { Bounties, BountyRequest } from "features/game/types/game";
// Animal bounties (grabnab's barn board). Unlike Poppy's item bounties,
// these are fulfilled by exchanging a *placed* animal at or above the
// requested level — `isValidDeal` is upstream's eligibility check (type
// match, the level gate with its "ready"-state off-by-one, and the awake
// gate, which since #7578 resolves the wake time through
// `getAnimalReadyAt` and so needs the `game` to read boost windows from).
// Reward computation is shared with item
// bounties (`generateBountyCoins`/`generateBountyTicket` above; the +50%
// Bountiful Bounties skill only fires for these). `ANIMALS` keys the three
// animal types, so `name in ANIMALS` positively identifies an animal
// bounty (its `name` is an AnimalType, matching none of the item-only
// `BOUNTY_CATEGORIES`).
export { isValidDeal } from "features/game/events/landExpansion/sellAnimal";
export { ANIMALS } from "features/game/types/animals";
export type { AnimalBounty } from "features/game/types/game";
// Desert digging. The overview's /digging page mirrors `state.desert.
// digging.grid` (a sparse list of revealed `DugHole`s on a 10×10 site)
// and overlays its own sand/crab deduction. These helpers are the
// canonical game facts we surface alongside that deduction:
// `getRemainingDigs` is the boosted daily digs-left (just extracted into
// the pure `desert.ts` so we can call it without dragging the HUD's
// React graph in), `getTreasuresFound` / `getArtefactsFound` count what's
// been revealed, `hasClaimedReward` reports whether today's streak reward
// is already banked, and `getTreasureCount` totals the plots across
// today's formations. `DIGGING_FORMATIONS` is the relative-plot table;
// `CHAPTER_ARTEFACT` maps the active chapter to its "Seasonal Artefact".
export {
  getRemainingDigs,
  getTreasuresFound,
  getArtefactsFound,
  hasClaimedReward,
  getTreasureCount,
  secondsTillDesertStorm,
  DIGGING_FORMATIONS,
  CHAPTER_ARTEFACT,
  DESERT_GRID_WIDTH,
  DESERT_GRID_HEIGHT,
} from "features/game/types/desert";
// Floating Island ("Love Island") event. `getActiveFloatingIsland`
// returns the schedule window covering `now` (or undefined when the
// island isn't currently reachable).
export { getActiveFloatingIsland } from "features/game/types/floatingIsland";
// The island's daily puzzles. Two slots, each holding one puzzle that
// rotates by UTC day, exactly as `LoveIslandScene.create` builds them:
//
//   - the CENTRE puzzle — `getLoveIslandCentrePuzzle` alternates Lover's
//     Push and Love Buttons day by day (the Lover's Dilemma only runs if
//     `LOVE_ISLAND_CENTRE_PUZZLE_OVERRIDE` pins it back on);
//   - the CROWD game — `getLoveIslandDailyGame` alternates the Love
//     Boulder and the lake's Love Marvel by UTC weekday.
//
// Push and Buttons each pay one Bronze Love Box a day; the Boulder and
// the Marvel pay a box or coins rolled SERVER-side (the client can't
// know which). Every one of them is once-a-day, keyed on the UTC-day
// claim ledger in `floatingIsland.prizeClaims` — hence a
// `hasClaimedXToday` per puzzle rather than one shared helper.
//
// The petal puzzle these replaced (#7612) is gone: nothing opens its
// modal any more, so `hasClaimedPetalPrize` is deliberately NOT
// re-exported.
export {
  getLoveIslandCentrePuzzle,
  getLoveIslandDailyGame,
  hasClaimedLovePushToday,
  hasClaimedLoveButtonsToday,
  hasClaimedLoveBoulderToday,
  getLoveDilemmaAttemptsLeft,
  LOVE_DILEMMA_MAX_ATTEMPTS,
  LOVE_PUSH_PRIZE,
  LOVE_BUTTONS_PRIZE,
} from "features/world/lib/loveIsland";
export type {
  LoveIslandCentrePuzzle,
  LoveIslandDailyGame,
} from "features/world/lib/loveIsland";
export { hasClaimedLoveKrakenToday } from "features/world/lib/loveKraken";
// The Plaza's Bud Box (#7588) — a chest that opens once a UTC day, but
// only for a player holding a Bud of the day's type. `BUD_ORDER` is the
// ten-type cycle and `getDailyBudBoxType` picks today's from it; both
// are what the in-game Plaza indicator and the box's own modal read, so
// the dashboard names the same type the player will see on the chest.
export { BUD_ORDER, getDailyBudBoxType } from "features/game/lib/budBox";
export type { TypeTrait as BudTypeTrait } from "features/game/types/buds";
// The island-wide daily Love Charm cap. Puzzles that pay an ITEM (Push,
// Buttons) or whose prize is rolled server-side (Boulder, Marvel) don't
// count against it — it bounds the Charm-paying puzzles only — but it is
// the number a player actually plans their day around, and it is
// VIP-gated (100/day vs 5/day), so we surface both halves.
export {
  getFloatingIslandLoveCharmsRemainingToday,
  getFloatingIslandDailyLoveCharmLimit,
} from "features/game/events/landExpansion/claimFloatingIslandPrize";
// Pets. The overview reads live pet state from `state.pets.common`
// (common breeds) and `state.pets.nfts` (NFT pets). `getPetLevel` maps
// total experience → level/progress (the same quadratic the in-game pet
// panel uses); `getPetType` resolves the breed (common) or NFT trait
// type; `isPetNapping` / `isPetNeglected` mirror the two interaction
// gates in the feed reducer; `getPetRequestXP` is the per-food XP
// reward. `getPetFoodRequests` (from the feed reducer) narrows a pet's
// raw request list to the foods actually active at its level — we call
// it rather than re-deriving the level tiers. `getPetImage` returns the
// sprite URL for a pet: a bundled asset for common breeds, a
// CDN-rendered image for NFT pets, so we never composite trait layers
// ourselves.
export {
  getPetLevel,
  getPetType,
  isPetNapping,
  isPetNeglected,
  getPetRequestXP,
} from "features/game/types/pets";
export { getPetFoodRequests } from "features/game/events/pets/feedPet";
export { getPetImage } from "features/island/pets/lib/petShared";
// `isCollectibleBuilt` is the upstream placement check for a common
// pet (and any other collectible): true iff a ready PlacedItem exists
// in any of the placeable locations (farm, home, interior, level_one,
// petHouse). Matches `feedPet`'s gate for common pets.
export { isCollectibleBuilt } from "features/game/lib/collectibleBuilt";
// Boost collectibles + wearables the player owns but that aren't in
// effect (expired, in the chest, unworn), with upstream's buff labels —
// see inactiveBoosts.ts.
export {
  getExpiredBoosters,
  getChestBoostCollectibles,
  getUnwornBoostWearables,
  type InactiveBoost,
  type BuffLabel,
} from "./inactiveBoosts.ts";
// Discriminator for the `InventoryItemName | BumpkinItem` union — true
// when the name is a collectible (i.e. lives in `state.inventory`),
// false when it's a wearable (lives in `state.wardrobe`). Used by the
// delivery row to look up the player's "have" count in the right place.
export { isCollectible } from "features/game/events/landExpansion/garbageSold";
// NPC avatar pieces. `NPC_WEARABLES` is the canonical equipped-parts
// map upstream uses everywhere it renders an NPC; `getAnimatedWebpUrl`
// builds the CDN URL the in-game `NPCIcon` component points at. Pair
// them to render the same "idle-small" bumpkin animation our overview
// shows for each delivery row.
export { NPC_WEARABLES } from "lib/npcs";
export type { NPCName } from "lib/npcs";
export { getAnimatedWebpUrl } from "features/world/lib/animations";
// The Cave (#7721). Only the public half: the batch board is derived from
// a seed the server strips from community payloads, so the overview can
// see each Myco Bin's batch timing and which tiles are dug, never
// what's buried where. `isCaveBuildingReady` is the gate every cave.*
// event checks; `isCavePatchCleared` decides a patch is fully dug.
export { isCaveBuildingReady } from "features/game/lib/cave";
export {
  CAVE_PATCH_TILE_COUNT,
  isCavePatchCleared,
} from "features/game/types/caveRecipes";
export { BEETLES } from "features/game/types/beetles";
// Gloomwick, the Goblin Cave Merchant. The API rolls each visit's stock on
// every farm load (`cave.merchantVisit`), like Love Island's shop, so the
// overview only reads it: open/closed, uses left per slot, and the Cave
// tier that unlocks the next slot all come from these upstream helpers.
export {
  getAvailableCaveMerchantOffers,
  getCaveMerchantOffersLeft,
  isCaveMerchantOpen,
} from "features/game/types/caveMerchant";
export { CAVE_MAX_TIER, getNextCaveTier } from "features/game/types/caveTiers";

export type {
  GameState,
  CaveRecipeName,
  CropName,
  CropPlot,
  PatchFruitName,
  PlantedFruit,
  FruitPatch,
  GreenhousePlantName,
  GreenhousePlant,
  GreenhousePot,
  Greenhouse,
  CropMachineQueueItem,
  CropMachineBuilding,
  FlowerName,
  PlantedFlower,
  FlowerBed,
  FlowersState,
  AttachedFlower,
  Beehive,
  Beehives,
  Wood,
  Tree,
  Stone,
  Rock,
  FiniteResource,
  Oil,
  OilReserve,
  SaltNode,
  SaltNodes,
  SaltFarm,
  Salt,
  LavaPit,
  Animal,
  AnimalBuilding,
  AnimalResource,
  AnimalLevel,
  AnimalState,
  AnimalType,
  BuildingName,
  BuildingProduct,
  CookableName,
  CookingBuildingName,
  CompostBuilding,
  ComposterName,
  PlacedItem,
  ProcessedResource,
  ProcessingBuildingName,
  AgingShed,
  AgingRackSlot,
  FermentationJob,
  SpiceRackJob,
  FermentationRecipeName,
  SpiceRackRecipeName,
  FishName,
  AgedFishName,
  PrimeAgedFishName,
  // Crab traps
  CrabTrap,
  WaterTrap,
  WaterTrapName,
  CrustaceanName,
  CrustaceanChum,
  CraftingQueueItem,
  TradeListing,
  TradeOffer,
  CollectionName,
  // Composter worm name + the corresponding farmActivity counter key.
  Worm,
  // Activity counter keys (template-literal union covering every
  // `${X} Cooked` / `${X} Processed` / `${Worm} Collected` etc).
  FarmActivityName,
  // AOE bookkeeping for resource yield batching.
  AOE,
  // Boost union + critical-drop callback arg
  BoostName,
  CriticalHitName,
  // Inventory key union (collectibles + tools + tickets + ...)
  InventoryItemName,
  // Island progression + faction pledge
  IslandType,
  FactionName,
  // Power-skill name union — keys of `bumpkin.previousPowerUseAt` and
  // the `power: true` entries returned by getPowerSkills. `BumpkinSkillRevamp`
  // is the structural skill type (its `requirements.cooldown` is optional),
  // used to read cooldowns off the otherwise-narrow getPowerSkills() union.
  BumpkinRevampSkillName,
  BumpkinSkillRevamp,
  // Wearable name union — Crafting Box queues these alongside collectibles.
  BumpkinItem,
  // Resource node-name unions (Tree / Rock variants)
  TreeName,
  RockName,
  // Compost names — plot fertiliser vs. greenhouse fertiliser differ
  FruitCompostName,
  CropCompostName,
  GreenhouseCompostName,
  // Pets — `Pet`/`PetNFT` are the per-pet records on `state.pets`;
  // `PetType` is the breed (common) or NFT trait type.
  Pet,
  PetNFT,
  Pets,
  PetName,
  PetNFTName,
  PetType,
  CommonPetType,
  PetNFTType,
  // Village projects / social farming
  MonumentName,
  SocialFarming,
  // Desert digging — `Desert` is the `state.desert` slice; `DugHole` a
  // single revealed hole; `StreakReward` the daily streak tracker;
  // `DiggingFormationName` keys today's `digging.patterns`;
  // `DiggingFormation` the relative-plot layout of one formation.
  Desert,
  DugHole,
  StreakReward,
  DiggingFormationName,
  DiggingFormation,
} from "./types.ts";
export { TEAM_USERNAMES, MANAGER_IDS } from "lib/access";
// Village projects (social farming). `REQUIRED_CHEERS` is the per-
// monument completion threshold; `REWARD_ITEMS` is the inventory item
// granted at completion (only defined for the workbench-fruit and
// cooking-pot monuments — help-limit and megastore monuments grant
// passive boosts instead, so they don't appear here). `getProjectReward`
// applies the Cornucopia +1 boost to Big Fruit rewards when the player
// has an active Cornucopia monument.
export {
  REQUIRED_CHEERS,
  REWARD_ITEMS,
  getProjectReward,
} from "features/game/types/monuments";

// Community-API data shapes and lookups. `Auction` is upstream's own
// auction record — `/community/data?type=auctions` returns exactly
// this shape (the BE spreads `auctionId` into each entry, matching the
// client type's `AuctionBase`). Type-only, so nothing from
// auctionMachine (xstate, bid actions) reaches the bundle.
export type {
  Auction,
  AuctionBase,
  CollectibleAuction,
  WearableAuction,
  NFTAuction,
} from "features/game/lib/auctionMachine";
// id → name lookups, the inverse of KNOWN_IDS / ITEM_IDS. Marketplace
// activity keys items as `{collection}-{id}`, so rendering a name and
// icon means resolving the id upstream's way rather than ours.
export { KNOWN_ITEMS } from "features/game/types";
export { ITEM_NAMES } from "features/game/types/bumpkin";
