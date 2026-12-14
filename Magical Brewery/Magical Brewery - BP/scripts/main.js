import "./crystal/BuddingCrystal.js"
import "./crystal/growingCrystal.js"
import "./crystal/SiftedDust.js"
import "./tools/glassmithHammer.js"
import "./tools/agelessPocketWatch.js"
import "./potion/potionEvents.js"
import "./slabStained.js"
import "./cask/caskEvents.js"
import "./cask/Seal.js"
import "./potion/potionEffects.js"
import "./potion/amethystBottle.js"
import "./tome/tomeEvents.js"
import "./tome/Tome.js"
import "./tome/TomeResearch.js"
import "./tome/pages.js"
import "./utils/lootUtils.js"
import "./utils/commandUtils.js"
import "./brewersDesk.js"
import "./cracklingOre.js"
import "./cracklingOil.js"

import {world, system, BlockPermutation} from "@minecraft/server";

system.runInterval(
    () => {
        const players = world.getAllPlayers();
        for (let i = 0; i < players.length; i++) {
            const player = players[i];
            try {
                const { block, face } = player.getBlockFromViewDirection();
                if (!block) {
                    player.onScreenDisplay.setActionBar( "Not looking at a Block." );
                    return;
                };
                
                player.onScreenDisplay.setActionBar(
                    `§rblock: §7${block.typeId}§r, face: §7${face}§r, xyz: §6${block.location.x} §r/ §6${block.location.y} §r/ §6${block.location.z}§r,\n`
                    + `data: §7${JSON.stringify(block.permutation.getAllStates(), null, 4)}`
                    + `\nblock tags: §7${JSON.stringify(block.permutation.getTags())}`
                );
            } catch {
                player.onScreenDisplay.setActionBar( "Not looking at a Block." );
            };
        };
    },
);