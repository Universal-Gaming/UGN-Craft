import {slabVariants} from './slab-state.js';
import {directionalVariants} from './build-direction.js';
import {wildBlocks} from './wilds.js';
import {frontierBlocks} from './frontier.js';
export const extraBlocks=[
  {
    "name": "Granite",
    "color": 11828584
  },
  {
    "name": "Diorite",
    "color": 12895423
  },
  {
    "name": "Andesite",
    "color": 8948101
  },
  {
    "name": "Slate",
    "color": 4344149
  },
  {
    "name": "Stone Bricks",
    "color": 9606810
  },
  {
    "name": "Red Bricks",
    "color": 11096899
  },
  {
    "name": "Sandstone",
    "color": 14139787
  },
  {
    "name": "Red Sand",
    "color": 12151096
  },
  {
    "name": "Gravel",
    "color": 9209217
  },
  {
    "name": "Clay",
    "color": 10332085
  },
  {
    "name": "Snow",
    "color": 15332602
  },
  {
    "name": "Ice",
    "color": 10210277
  },
  {
    "name": "Obsidian",
    "color": 3154750
  },
  {
    "name": "Birch Log",
    "color": 13945005
  },
  {
    "name": "Spruce Log",
    "color": 6636847
  },
  {
    "name": "Birch Planks",
    "color": 14205322
  },
  {
    "name": "Spruce Planks",
    "color": 8937533
  },
  {
    "name": "Coal Ore",
    "color": 5264474
  },
  {
    "name": "Iron Ore",
    "color": 11636344
  },
  {
    "name": "Gold Ore",
    "color": 14268494
  },
  {
    "name": "Diamond Ore",
    "color": 5621443
  },
  {
    "name": "Emerald Ore",
    "color": 4761450
  },
  {
    "name": "Copper Ore",
    "color": 13073749
  },
  {
    "name": "Coal Block",
    "color": 2566187
  },
  {
    "name": "Iron Block",
    "color": 14014424
  },
  {
    "name": "Gold Block",
    "color": 15319883
  },
  {
    "name": "Diamond Block",
    "color": 5625812
  },
  {
    "name": "Emerald Block",
    "color": 3781995
  },
  {
    "name": "Bookshelf",
    "color": 9003837
  },
  {
    "name": "Crafting Table",
    "color": 10778435
  },
  {
    "name": "Furnace",
    "color": 6711662
  },
  {
    "name": "Chest",
    "color": 11632952
  },
  {
    "name": "UGN Cosmic Stone",
    "color": 5714572
  },
  {
    "name": "UGN Cyan Crystal",
    "color": 4377051
  },
  {
    "name": "White Concrete",
    "color": 15066597
  },
  {
    "name": "White Wool",
    "color": 15066597
  },
  {
    "name": "White Terracotta",
    "color": 15066597
  },
  {
    "name": "Orange Concrete",
    "color": 14975273
  },
  {
    "name": "Orange Wool",
    "color": 14975273
  },
  {
    "name": "Orange Terracotta",
    "color": 14975273
  },
  {
    "name": "Magenta Concrete",
    "color": 12078501
  },
  {
    "name": "Magenta Wool",
    "color": 12078501
  },
  {
    "name": "Magenta Terracotta",
    "color": 12078501
  },
  {
    "name": "Light Blue Concrete",
    "color": 7387355
  },
  {
    "name": "Light Blue Wool",
    "color": 7387355
  },
  {
    "name": "Light Blue Terracotta",
    "color": 7387355
  },
  {
    "name": "Yellow Concrete",
    "color": 15060546
  },
  {
    "name": "Yellow Wool",
    "color": 15060546
  },
  {
    "name": "Yellow Terracotta",
    "color": 15060546
  },
  {
    "name": "Lime Concrete",
    "color": 9158453
  },
  {
    "name": "Lime Wool",
    "color": 9158453
  },
  {
    "name": "Lime Terracotta",
    "color": 9158453
  },
  {
    "name": "Pink Concrete",
    "color": 14847918
  },
  {
    "name": "Pink Wool",
    "color": 14847918
  },
  {
    "name": "Pink Terracotta",
    "color": 14847918
  },
  {
    "name": "Gray Concrete",
    "color": 5264219
  },
  {
    "name": "Gray Wool",
    "color": 5264219
  },
  {
    "name": "Gray Terracotta",
    "color": 5264219
  },
  {
    "name": "Light Gray Concrete",
    "color": 10526880
  },
  {
    "name": "Light Gray Wool",
    "color": 10526880
  },
  {
    "name": "Light Gray Terracotta",
    "color": 10526880
  },
  {
    "name": "Cyan Concrete",
    "color": 2726302
  },
  {
    "name": "Cyan Wool",
    "color": 2726302
  },
  {
    "name": "Cyan Terracotta",
    "color": 2726302
  },
  {
    "name": "Purple Concrete",
    "color": 7685027
  },
  {
    "name": "Purple Wool",
    "color": 7685027
  },
  {
    "name": "Purple Terracotta",
    "color": 7685027
  },
  {
    "name": "Blue Concrete",
    "color": 3755694
  },
  {
    "name": "Blue Wool",
    "color": 3755694
  },
  {
    "name": "Blue Terracotta",
    "color": 3755694
  },
  {
    "name": "Brown Concrete",
    "color": 7754042
  },
  {
    "name": "Brown Wool",
    "color": 7754042
  },
  {
    "name": "Brown Terracotta",
    "color": 7754042
  },
  {
    "name": "Green Concrete",
    "color": 5470770
  },
  {
    "name": "Green Wool",
    "color": 5470770
  },
  {
    "name": "Green Terracotta",
    "color": 5470770
  },
  {
    "name": "Red Concrete",
    "color": 12074044
  },
  {
    "name": "Red Wool",
    "color": 12074044
  },
  {
    "name": "Red Terracotta",
    "color": 12074044
  },
  {
    "name": "Black Concrete",
    "color": 2434347
  },
  {
    "name": "Black Wool",
    "color": 2434347
  },
  {
    "name": "Black Terracotta",
    "color": 2434347
  },
  {
    "name": "Oak Log",
    "color": 10976328
  },
  {
    "name": "Oak Planks",
    "color": 10976328
  },
  {
    "name": "Oak Stripped Log",
    "color": 10976328
  },
  {
    "name": "Oak Leaves",
    "color": 4685115
  },
  {
    "name": "Jungle Log",
    "color": 11567704
  },
  {
    "name": "Jungle Planks",
    "color": 11567704
  },
  {
    "name": "Jungle Stripped Log",
    "color": 11567704
  },
  {
    "name": "Jungle Leaves",
    "color": 4685115
  },
  {
    "name": "Acacia Log",
    "color": 11955011
  },
  {
    "name": "Acacia Planks",
    "color": 11955011
  },
  {
    "name": "Acacia Stripped Log",
    "color": 11955011
  },
  {
    "name": "Acacia Leaves",
    "color": 4685115
  },
  {
    "name": "Dark Oak Log",
    "color": 5322786
  },
  {
    "name": "Dark Oak Planks",
    "color": 5322786
  },
  {
    "name": "Dark Oak Stripped Log",
    "color": 5322786
  },
  {
    "name": "Dark Oak Leaves",
    "color": 4685115
  },
  {
    "name": "Mangrove Log",
    "color": 8404792
  },
  {
    "name": "Mangrove Planks",
    "color": 8404792
  },
  {
    "name": "Mangrove Stripped Log",
    "color": 8404792
  },
  {
    "name": "Mangrove Leaves",
    "color": 4685115
  },
  {
    "name": "Cherry Log",
    "color": 15115948
  },
  {
    "name": "Cherry Planks",
    "color": 15115948
  },
  {
    "name": "Cherry Stripped Log",
    "color": 15115948
  },
  {
    "name": "Cherry Leaves",
    "color": 15310010
  },
  {
    "name": "Bamboo Log",
    "color": 12957788
  },
  {
    "name": "Bamboo Planks",
    "color": 12957788
  },
  {
    "name": "Bamboo Stripped Log",
    "color": 12957788
  },
  {
    "name": "Bamboo Leaves",
    "color": 4685115
  },
  {
    "name": "Pale Oak Log",
    "color": 13814203
  },
  {
    "name": "Pale Oak Planks",
    "color": 13814203
  },
  {
    "name": "Pale Oak Stripped Log",
    "color": 13814203
  },
  {
    "name": "Pale Oak Leaves",
    "color": 9017482
  },
  {
    "name": "Polished Granite",
    "color": 11828584
  },
  {
    "name": "Polished Diorite",
    "color": 12895423
  },
  {
    "name": "Polished Andesite",
    "color": 8948101
  },
  {
    "name": "Mossy Cobblestone",
    "color": 6912346
  },
  {
    "name": "Mossy Stone Bricks",
    "color": 7833195
  },
  {
    "name": "Cracked Stone Bricks",
    "color": 8948621
  },
  {
    "name": "Chiseled Stone Bricks",
    "color": 9606810
  },
  {
    "name": "Deepslate Bricks",
    "color": 4475217
  },
  {
    "name": "Deepslate Tiles",
    "color": 3619908
  },
  {
    "name": "Tuff",
    "color": 7632747
  },
  {
    "name": "Calcite",
    "color": 14342606
  },
  {
    "name": "Dripstone Block",
    "color": 10254431
  },
  {
    "name": "Mud",
    "color": 5327688
  },
  {
    "name": "Mud Bricks",
    "color": 9598813
  },
  {
    "name": "Packed Mud",
    "color": 10914664
  },
  {
    "name": "Moss Block",
    "color": 6586166
  },
  {
    "name": "Mycelium",
    "color": 8417667
  },
  {
    "name": "Podzol",
    "color": 7754295
  },
  {
    "name": "Packed Ice",
    "color": 8697311
  },
  {
    "name": "Blue Ice",
    "color": 6986723
  },
  {
    "name": "Quartz Block",
    "color": 15328476
  },
  {
    "name": "Quartz Bricks",
    "color": 14802132
  },
  {
    "name": "Prismarine",
    "color": 6856340
  },
  {
    "name": "Dark Prismarine",
    "color": 3563352
  },
  {
    "name": "Sea Lantern",
    "color": 11986649
  },
  {
    "name": "Glowstone",
    "color": 14067532
  },
  {
    "name": "Netherrack",
    "color": 7814204
  },
  {
    "name": "Nether Bricks",
    "color": 4466479
  },
  {
    "name": "Red Nether Bricks",
    "color": 7351858
  },
  {
    "name": "Basalt",
    "color": 5461082
  },
  {
    "name": "Blackstone",
    "color": 3683389
  },
  {
    "name": "End Stone",
    "color": 14211482
  },
  {
    "name": "Purpur Block",
    "color": 10976423
  },
  {
    "name": "Amethyst Block",
    "color": 9528509
  },
  {
    "name": "Copper Block",
    "color": 13073749
  },
  {
    "name": "Exposed Copper",
    "color": 10846821
  },
  {
    "name": "Weathered Copper",
    "color": 7512458
  },
  {
    "name": "Oxidized Copper",
    "color": 4955523
  },
  {
    "name": "Glass",
    "color": 12246246
  },
  {
    "name": "Tinted Glass",
    "color": 6640749
  },
  {
    "name": "Pumpkin",
    "color": 14256681
  },
  {
    "name": "Melon",
    "color": 8627514
  },
  {
    "name": "Hay Bale",
    "color": 13085762
  },
  {
    "name": "Sponge",
    "color": 13811026
  },
  {
    "name": "Bedrock",
    "color": 4802634
  },
  {
    "name": "Lapis Ore",
    "color": 3561139
  },
  {
    "name": "Redstone Ore",
    "color": 12004406
  },
  {
    "name": "Lapis Block",
    "color": 3429284
  },
  {
    "name": "Redstone Block",
    "color": 12003122
  },
  {
    "name": "White Stained Glass",
    "color": 15066597
  },
  {
    "name": "White Concrete Powder",
    "color": 15066597
  },
  {
    "name": "Orange Stained Glass",
    "color": 14975273
  },
  {
    "name": "Orange Concrete Powder",
    "color": 14975273
  },
  {
    "name": "Magenta Stained Glass",
    "color": 12078501
  },
  {
    "name": "Magenta Concrete Powder",
    "color": 12078501
  },
  {
    "name": "Light Blue Stained Glass",
    "color": 7387355
  },
  {
    "name": "Light Blue Concrete Powder",
    "color": 7387355
  },
  {
    "name": "Yellow Stained Glass",
    "color": 15060546
  },
  {
    "name": "Yellow Concrete Powder",
    "color": 15060546
  },
  {
    "name": "Lime Stained Glass",
    "color": 9158453
  },
  {
    "name": "Lime Concrete Powder",
    "color": 9158453
  },
  {
    "name": "Pink Stained Glass",
    "color": 14847918
  },
  {
    "name": "Pink Concrete Powder",
    "color": 14847918
  },
  {
    "name": "Gray Stained Glass",
    "color": 5264219
  },
  {
    "name": "Gray Concrete Powder",
    "color": 5264219
  },
  {
    "name": "Light Gray Stained Glass",
    "color": 10526880
  },
  {
    "name": "Light Gray Concrete Powder",
    "color": 10526880
  },
  {
    "name": "Cyan Stained Glass",
    "color": 2726302
  },
  {
    "name": "Cyan Concrete Powder",
    "color": 2726302
  },
  {
    "name": "Purple Stained Glass",
    "color": 7685027
  },
  {
    "name": "Purple Concrete Powder",
    "color": 7685027
  },
  {
    "name": "Blue Stained Glass",
    "color": 3755694
  },
  {
    "name": "Blue Concrete Powder",
    "color": 3755694
  },
  {
    "name": "Brown Stained Glass",
    "color": 7754042
  },
  {
    "name": "Brown Concrete Powder",
    "color": 7754042
  },
  {
    "name": "Green Stained Glass",
    "color": 5470770
  },
  {
    "name": "Green Concrete Powder",
    "color": 5470770
  },
  {
    "name": "Red Stained Glass",
    "color": 12074044
  },
  {
    "name": "Red Concrete Powder",
    "color": 12074044
  },
  {
    "name": "Black Stained Glass",
    "color": 2434347
  },
  {
    "name": "Black Concrete Powder",
    "color": 2434347
  },
  {
    "name": "Birch Leaves",
    "color": 12241793
  },
  {
    "name": "Spruce Leaves",
    "color": 3562553
  },
  {
    "name": "Oak Slab",
    "color": 10976328,
    "shape": "slab"
  },
  {
    "name": "Oak Stairs",
    "color": 10976328,
    "shape": "stairs"
  },
  {
    "name": "Birch Slab",
    "color": 14205322,
    "shape": "slab"
  },
  {
    "name": "Birch Stairs",
    "color": 14205322,
    "shape": "stairs"
  },
  {
    "name": "Spruce Slab",
    "color": 8937533,
    "shape": "slab"
  },
  {
    "name": "Spruce Stairs",
    "color": 8937533,
    "shape": "stairs"
  },
  {
    "name": "Jungle Slab",
    "color": 11567704,
    "shape": "slab"
  },
  {
    "name": "Jungle Stairs",
    "color": 11567704,
    "shape": "stairs"
  },
  {
    "name": "Acacia Slab",
    "color": 11955011,
    "shape": "slab"
  },
  {
    "name": "Acacia Stairs",
    "color": 11955011,
    "shape": "stairs"
  },
  {
    "name": "Dark Oak Slab",
    "color": 5322786,
    "shape": "slab"
  },
  {
    "name": "Dark Oak Stairs",
    "color": 5322786,
    "shape": "stairs"
  },
  {
    "name": "Mangrove Slab",
    "color": 8404792,
    "shape": "slab"
  },
  {
    "name": "Mangrove Stairs",
    "color": 8404792,
    "shape": "stairs"
  },
  {
    "name": "Cherry Slab",
    "color": 15115948,
    "shape": "slab"
  },
  {
    "name": "Cherry Stairs",
    "color": 15115948,
    "shape": "stairs"
  },
  {
    "name": "Bamboo Slab",
    "color": 12957788,
    "shape": "slab"
  },
  {
    "name": "Bamboo Stairs",
    "color": 12957788,
    "shape": "stairs"
  },
  {
    "name": "Pale Oak Slab",
    "color": 13814203,
    "shape": "slab"
  },
  {
    "name": "Pale Oak Stairs",
    "color": 13814203,
    "shape": "stairs"
  },
  {
    "name": "Stone Slab",
    "color": 8949401,
    "shape": "slab"
  },
  {
    "name": "Stone Stairs",
    "color": 8949401,
    "shape": "stairs"
  },
  {
    "name": "Cobblestone Slab",
    "color": 7829888,
    "shape": "slab"
  },
  {
    "name": "Cobblestone Stairs",
    "color": 7829888,
    "shape": "stairs"
  },
  {
    "name": "Stone Brick Slab",
    "color": 9606810,
    "shape": "slab"
  },
  {
    "name": "Stone Brick Stairs",
    "color": 9606810,
    "shape": "stairs"
  },
  {
    "name": "Brick Slab",
    "color": 11096899,
    "shape": "slab"
  },
  {
    "name": "Brick Stairs",
    "color": 11096899,
    "shape": "stairs"
  },
  {
    "name": "Sandstone Slab",
    "color": 14139787,
    "shape": "slab"
  },
  {
    "name": "Sandstone Stairs",
    "color": 14139787,
    "shape": "stairs"
  },
  {
    "name": "Quartz Slab",
    "color": 15328476,
    "shape": "slab"
  },
  {
    "name": "Quartz Stairs",
    "color": 15328476,
    "shape": "stairs"
  },
  {
    "name": "Blackstone Slab",
    "color": 3683389,
    "shape": "slab"
  },
  {
    "name": "Blackstone Stairs",
    "color": 3683389,
    "shape": "stairs"
  },
  {
    "name": "Deepslate Brick Slab",
    "color": 4475217,
    "shape": "slab"
  },
  {
    "name": "Deepslate Brick Stairs",
    "color": 4475217,
    "shape": "stairs"
  },
  {
    "name": "Smooth Stone",
    "color": 10921637
  },
  {
    "name": "Smooth Sandstone",
    "color": 14797207
  },
  {
    "name": "Chiseled Sandstone",
    "color": 14139787
  },
  {
    "name": "Red Sandstone",
    "color": 12151096
  },
  {
    "name": "Smooth Quartz",
    "color": 15855076
  },
  {
    "name": "Chiseled Quartz",
    "color": 14868181
  },
  {
    "name": "Quartz Pillar",
    "color": 15130838
  },
  {
    "name": "Soul Sand",
    "color": 6639684
  },
  {
    "name": "Soul Soil",
    "color": 5784632
  },
  {
    "name": "Crimson Nylium",
    "color": 10041922
  },
  {
    "name": "Warped Nylium",
    "color": 3443584
  },
  {
    "name": "Crimson Planks",
    "color": 8404569
  },
  {
    "name": "Warped Planks",
    "color": 3440249
  },
  {
    "name": "Crimson Stem",
    "color": 7617622
  },
  {
    "name": "Warped Stem",
    "color": 3698025
  },
  {
    "name": "Nether Wart Block",
    "color": 9118761
  },
  {
    "name": "Warped Wart Block",
    "color": 2459260
  },
  {
    "name": "Honey Block",
    "color": 15115563
  },
  {
    "name": "Honeycomb Block",
    "color": 13077297
  },
  {
    "name": "Slime Block",
    "color": 8636764
  },
  {
    "name": "Dried Kelp Block",
    "color": 4412218
  },
  {
    "name": "Bone Block",
    "color": 14735804
  },
  {
    "name": "Raw Iron Block",
    "color": 10717815
  },
  {
    "name": "Raw Gold Block",
    "color": 14134327
  },
  {
    "name": "Raw Copper Block",
    "color": 10976600
  },
  {
    "name": "Netherite Block",
    "color": 4801354
  },
  {
    "name": "Ancient Debris",
    "color": 7097667
  },
  {
    "name": "Gilded Blackstone",
    "color": 6640445
  },
  {
    "name": "Obsidian Crying",
    "color": 5255792
  },
  {
    "name": "Magma Block",
    "color": 12804905
  },
  {
    "name": "Shroomlight",
    "color": 15245388
  },
  {
    "name": "Froglight Ochre",
    "color": 15128474
  },
  {
    "name": "Froglight Verdant",
    "color": 12901289
  },
  {
    "name": "Froglight Pearlescent",
    "color": 14861017
  },
  {
    "name": "Chiseled Copper",
    "color": 13073749
  },
  {
    "name": "Cut Copper",
    "color": 13073749
  },
  {
    "name": "Cut Oxidized Copper",
    "color": 4955523
  },
  {
    "name": "Budding Amethyst",
    "color": 10056637
  },
  {
    "name": "Sculk",
    "color": 1522499
  },
  {
    "name": "Sculk Catalyst",
    "color": 4684407
  },
  {
    "name": "Reinforced Deepslate",
    "color": 5594203
  },
  {
    "name": "Oak Fence",
    "color": 10976328,
    "shape": "fence"
  },
  {
    "name": "Oak Fence Gate",
    "color": 10976328,
    "shape": "gate"
  },
  {
    "name": "Oak Door",
    "color": 10976328,
    "shape": "door"
  },
  {
    "name": "Oak Trapdoor",
    "color": 10976328,
    "shape": "trapdoor"
  },
  {
    "name": "Oak Pressure Plate",
    "color": 10976328,
    "shape": "plate"
  },
  {
    "name": "Oak Button",
    "color": 10976328,
    "shape": "button"
  },
  {
    "name": "Birch Fence",
    "color": 14205322,
    "shape": "fence"
  },
  {
    "name": "Birch Fence Gate",
    "color": 14205322,
    "shape": "gate"
  },
  {
    "name": "Birch Door",
    "color": 14205322,
    "shape": "door"
  },
  {
    "name": "Birch Trapdoor",
    "color": 14205322,
    "shape": "trapdoor"
  },
  {
    "name": "Birch Pressure Plate",
    "color": 14205322,
    "shape": "plate"
  },
  {
    "name": "Birch Button",
    "color": 14205322,
    "shape": "button"
  },
  {
    "name": "Spruce Fence",
    "color": 8937533,
    "shape": "fence"
  },
  {
    "name": "Spruce Fence Gate",
    "color": 8937533,
    "shape": "gate"
  },
  {
    "name": "Spruce Door",
    "color": 8937533,
    "shape": "door"
  },
  {
    "name": "Spruce Trapdoor",
    "color": 8937533,
    "shape": "trapdoor"
  },
  {
    "name": "Spruce Pressure Plate",
    "color": 8937533,
    "shape": "plate"
  },
  {
    "name": "Spruce Button",
    "color": 8937533,
    "shape": "button"
  },
  {
    "name": "Jungle Fence",
    "color": 11567704,
    "shape": "fence"
  },
  {
    "name": "Jungle Fence Gate",
    "color": 11567704,
    "shape": "gate"
  },
  {
    "name": "Jungle Door",
    "color": 11567704,
    "shape": "door"
  },
  {
    "name": "Jungle Trapdoor",
    "color": 11567704,
    "shape": "trapdoor"
  },
  {
    "name": "Jungle Pressure Plate",
    "color": 11567704,
    "shape": "plate"
  },
  {
    "name": "Jungle Button",
    "color": 11567704,
    "shape": "button"
  },
  {
    "name": "Acacia Fence",
    "color": 11955011,
    "shape": "fence"
  },
  {
    "name": "Acacia Fence Gate",
    "color": 11955011,
    "shape": "gate"
  },
  {
    "name": "Acacia Door",
    "color": 11955011,
    "shape": "door"
  },
  {
    "name": "Acacia Trapdoor",
    "color": 11955011,
    "shape": "trapdoor"
  },
  {
    "name": "Acacia Pressure Plate",
    "color": 11955011,
    "shape": "plate"
  },
  {
    "name": "Acacia Button",
    "color": 11955011,
    "shape": "button"
  },
  {
    "name": "Dark Oak Fence",
    "color": 5322786,
    "shape": "fence"
  },
  {
    "name": "Dark Oak Fence Gate",
    "color": 5322786,
    "shape": "gate"
  },
  {
    "name": "Dark Oak Door",
    "color": 5322786,
    "shape": "door"
  },
  {
    "name": "Dark Oak Trapdoor",
    "color": 5322786,
    "shape": "trapdoor"
  },
  {
    "name": "Dark Oak Pressure Plate",
    "color": 5322786,
    "shape": "plate"
  },
  {
    "name": "Dark Oak Button",
    "color": 5322786,
    "shape": "button"
  },
  {
    "name": "Mangrove Fence",
    "color": 8404792,
    "shape": "fence"
  },
  {
    "name": "Mangrove Fence Gate",
    "color": 8404792,
    "shape": "gate"
  },
  {
    "name": "Mangrove Door",
    "color": 8404792,
    "shape": "door"
  },
  {
    "name": "Mangrove Trapdoor",
    "color": 8404792,
    "shape": "trapdoor"
  },
  {
    "name": "Mangrove Pressure Plate",
    "color": 8404792,
    "shape": "plate"
  },
  {
    "name": "Mangrove Button",
    "color": 8404792,
    "shape": "button"
  },
  {
    "name": "Cherry Fence",
    "color": 15115948,
    "shape": "fence"
  },
  {
    "name": "Cherry Fence Gate",
    "color": 15115948,
    "shape": "gate"
  },
  {
    "name": "Cherry Door",
    "color": 15115948,
    "shape": "door"
  },
  {
    "name": "Cherry Trapdoor",
    "color": 15115948,
    "shape": "trapdoor"
  },
  {
    "name": "Cherry Pressure Plate",
    "color": 15115948,
    "shape": "plate"
  },
  {
    "name": "Cherry Button",
    "color": 15115948,
    "shape": "button"
  },
  {
    "name": "Bamboo Fence",
    "color": 12957788,
    "shape": "fence"
  },
  {
    "name": "Bamboo Fence Gate",
    "color": 12957788,
    "shape": "gate"
  },
  {
    "name": "Bamboo Door",
    "color": 12957788,
    "shape": "door"
  },
  {
    "name": "Bamboo Trapdoor",
    "color": 12957788,
    "shape": "trapdoor"
  },
  {
    "name": "Bamboo Pressure Plate",
    "color": 12957788,
    "shape": "plate"
  },
  {
    "name": "Bamboo Button",
    "color": 12957788,
    "shape": "button"
  },
  {
    "name": "Pale Oak Fence",
    "color": 13814203,
    "shape": "fence"
  },
  {
    "name": "Pale Oak Fence Gate",
    "color": 13814203,
    "shape": "gate"
  },
  {
    "name": "Pale Oak Door",
    "color": 13814203,
    "shape": "door"
  },
  {
    "name": "Pale Oak Trapdoor",
    "color": 13814203,
    "shape": "trapdoor"
  },
  {
    "name": "Pale Oak Pressure Plate",
    "color": 13814203,
    "shape": "plate"
  },
  {
    "name": "Pale Oak Button",
    "color": 13814203,
    "shape": "button"
  },
  {
    "name": "Crimson Fence",
    "color": 8404569,
    "shape": "fence"
  },
  {
    "name": "Crimson Fence Gate",
    "color": 8404569,
    "shape": "gate"
  },
  {
    "name": "Crimson Door",
    "color": 8404569,
    "shape": "door"
  },
  {
    "name": "Crimson Trapdoor",
    "color": 8404569,
    "shape": "trapdoor"
  },
  {
    "name": "Crimson Pressure Plate",
    "color": 8404569,
    "shape": "plate"
  },
  {
    "name": "Crimson Button",
    "color": 8404569,
    "shape": "button"
  },
  {
    "name": "Warped Fence",
    "color": 3440249,
    "shape": "fence"
  },
  {
    "name": "Warped Fence Gate",
    "color": 3440249,
    "shape": "gate"
  },
  {
    "name": "Warped Door",
    "color": 3440249,
    "shape": "door"
  },
  {
    "name": "Warped Trapdoor",
    "color": 3440249,
    "shape": "trapdoor"
  },
  {
    "name": "Warped Pressure Plate",
    "color": 3440249,
    "shape": "plate"
  },
  {
    "name": "Warped Button",
    "color": 3440249,
    "shape": "button"
  },
  {
    "name": "White Carpet",
    "color": 15066597,
    "shape": "carpet"
  },
  {
    "name": "Orange Carpet",
    "color": 14975273,
    "shape": "carpet"
  },
  {
    "name": "Magenta Carpet",
    "color": 12078501,
    "shape": "carpet"
  },
  {
    "name": "Light Blue Carpet",
    "color": 7387355,
    "shape": "carpet"
  },
  {
    "name": "Yellow Carpet",
    "color": 15060546,
    "shape": "carpet"
  },
  {
    "name": "Lime Carpet",
    "color": 9158453,
    "shape": "carpet"
  },
  {
    "name": "Pink Carpet",
    "color": 14847918,
    "shape": "carpet"
  },
  {
    "name": "Gray Carpet",
    "color": 5264219,
    "shape": "carpet"
  },
  {
    "name": "Light Gray Carpet",
    "color": 10526880,
    "shape": "carpet"
  },
  {
    "name": "Cyan Carpet",
    "color": 2726302,
    "shape": "carpet"
  },
  {
    "name": "Purple Carpet",
    "color": 7685027,
    "shape": "carpet"
  },
  {
    "name": "Blue Carpet",
    "color": 3755694,
    "shape": "carpet"
  },
  {
    "name": "Brown Carpet",
    "color": 7754042,
    "shape": "carpet"
  },
  {
    "name": "Green Carpet",
    "color": 5470770,
    "shape": "carpet"
  },
  {
    "name": "Red Carpet",
    "color": 12074044,
    "shape": "carpet"
  },
  {
    "name": "Black Carpet",
    "color": 2434347,
    "shape": "carpet"
  },
  {
    "name": "Cobblestone Wall",
    "color": 7829888,
    "shape": "wall"
  },
  {
    "name": "Stone Brick Wall",
    "color": 9606810,
    "shape": "wall"
  },
  {
    "name": "Brick Wall",
    "color": 11096899,
    "shape": "wall"
  },
  {
    "name": "Sandstone Wall",
    "color": 14139787,
    "shape": "wall"
  },
  {
    "name": "Blackstone Wall",
    "color": 3683389,
    "shape": "wall"
  },
  {
    "name": "Deepslate Brick Wall",
    "color": 4475217,
    "shape": "wall"
  },
  {
    "name": "Mossy Cobblestone Wall",
    "color": 6912346,
    "shape": "wall"
  },
  {
    "name": "Mud Brick Wall",
    "color": 9598813,
    "shape": "wall"
  },
  {
    "name": "Dandelion",
    "color": 15255612,
    "shape": "plant"
  },
  {
    "name": "Poppy",
    "color": 12859448,
    "shape": "plant"
  },
  {
    "name": "Blue Orchid",
    "color": 5482961,
    "shape": "plant"
  },
  {
    "name": "Allium",
    "color": 11828173,
    "shape": "plant"
  },
  {
    "name": "Azure Bluet",
    "color": 14935515,
    "shape": "plant"
  },
  {
    "name": "Red Tulip",
    "color": 13057084,
    "shape": "plant"
  },
  {
    "name": "Orange Tulip",
    "color": 14781240,
    "shape": "plant"
  },
  {
    "name": "White Tulip",
    "color": 15263965,
    "shape": "plant"
  },
  {
    "name": "Pink Tulip",
    "color": 15114946,
    "shape": "plant"
  },
  {
    "name": "Oxeye Daisy",
    "color": 15788497,
    "shape": "plant"
  },
  {
    "name": "Cornflower",
    "color": 5142987,
    "shape": "plant"
  },
  {
    "name": "Lily of the Valley",
    "color": 15329753,
    "shape": "plant"
  },
  {
    "name": "Torchflower",
    "color": 14719805,
    "shape": "plant"
  },
  {
    "name": "Wither Rose",
    "color": 3748925,
    "shape": "plant"
  },
  {
    "name": "Short Grass",
    "color": 7052098,
    "shape": "plant"
  },
  {
    "name": "Fern",
    "color": 4423748,
    "shape": "plant"
  },
  {
    "name": "Dead Bush",
    "color": 9069890,
    "shape": "plant"
  },
  {
    "name": "Brown Mushroom",
    "color": 10254426,
    "shape": "plant"
  },
  {
    "name": "Red Mushroom",
    "color": 12074296,
    "shape": "plant"
  },
  {
    "name": "Wheat Crop",
    "color": 12824146,
    "shape": "plant"
  },
  {
    "name": "Carrot Crop",
    "color": 6066492,
    "shape": "plant"
  },
  {
    "name": "Potato Crop",
    "color": 7771209,
    "shape": "plant"
  },
  {
    "name": "Beetroot Crop",
    "color": 8141125,
    "shape": "plant"
  },
  {
    "name": "Nether Wart Crop",
    "color": 10235960,
    "shape": "plant"
  },
  {
    "name": "Sweet Berry Bush",
    "color": 4684345,
    "shape": "plant"
  },
  {
    "name": "Oak Sapling",
    "color": 5606716,
    "shape": "plant"
  },
  {
    "name": "Birch Sapling",
    "color": 8758350,
    "shape": "plant"
  },
  {
    "name": "Spruce Sapling",
    "color": 3697480,
    "shape": "plant"
  },
  {
    "name": "Cherry Sapling",
    "color": 14852285,
    "shape": "plant"
  },
  {
    "name": "Mangrove Propagule",
    "color": 7443533,
    "shape": "plant"
  },
  {
    "name": "Pale Oak Sapling",
    "color": 10134926,
    "shape": "plant"
  },
  {
    "name": "Torch",
    "color": 14984772,
    "shape": "torch"
  },
  {
    "name": "Soul Torch",
    "color": 6473177,
    "shape": "torch"
  },
  {
    "name": "Redstone Torch",
    "color": 13122866,
    "shape": "torch"
  },
  {
    "name": "Lantern",
    "color": 15183188,
    "shape": "lantern"
  },
  {
    "name": "Soul Lantern",
    "color": 6601168,
    "shape": "lantern"
  },
  {
    "name": "Chain",
    "color": 7830403,
    "shape": "thin"
  },
  {
    "name": "Iron Bars",
    "color": 10330792,
    "shape": "thin"
  },
  {
    "name": "Ladder",
    "color": 10976328,
    "shape": "thin"
  },
  {
    "name": "Scaffolding",
    "color": 12957788,
    "shape": "thin"
  },
  {
    "name": "Flower Pot",
    "color": 11099718,
    "shape": "pot"
  }
];

extraBlocks.push({name:'Farmland',color:0x60402b});

extraBlocks.push({name:'Red Bed',color:0xb43b40,shape:'bed'});
for(const b of [...extraBlocks])if(['door','gate','trapdoor'].includes(b.shape))extraBlocks.push({...b,name:b.name+' (Open)',shape:b.shape+'Open',open:true});

extraBlocks.push(...frontierBlocks);

extraBlocks.push({name:'Birch Stripped Log',color:0xdcc99a},{name:'Spruce Stripped Log',color:0x886749});

extraBlocks.push({name:'Switch',color:0xc3814c,shape:'button'},
 {name:'Switch On',color:0x71f5dd,shape:'button',light:0x71f5dd,internal:true},
 {name:'Signal Lamp',color:0x525377},{name:'Signal Lamp (Lit)',color:0xffda82,light:0xffda82,temporary:true},
 {name:'Lava',color:0xff5423,light:0xff5423,fluid:true},
 {name:'Flowing Water',color:0x428fcb,fluid:true,temporary:true},
 {name:'Flowing Lava',color:0xff7025,fluid:true,light:0xff5423,temporary:true},
 {name:'Cooled Basalt',color:0x403b58,temporary:true});
for(const b of [...extraBlocks]){
 if(b.open)b.temporary=true;
 if(/ Button$| Pressure Plate$/.test(b.name))extraBlocks.push({...b,name:b.name+' (Active)',color:0x71f5dd,light:0x71f5dd,temporary:true});
}

extraBlocks.push(...wildBlocks);
extraBlocks.push({name:'Vault Cache',color:0xd5a049,texture:'inlay',internal:true});

// Local directional construction uses appended hidden state variants.
extraBlocks.push(...directionalVariants(extraBlocks));
extraBlocks.push(...slabVariants(extraBlocks));
