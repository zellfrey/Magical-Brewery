import {world, system, BlockPermutation, ItemStack} from "@minecraft/server";
import { MathUtils } from "./utils/MathUtils";
import {setMainHand, getItemAmount, removeItemAmount} from './utils/containerUtils.js';


//Will look into checking edges of explosions so crackling ore can be a chain reaction
// world.afterEvents.explosion.subscribe((event) => {
// 	console.log("explosion")
// 	event.getImpactedBlocks().forEach(block => console.log(block.typeId))
// });


system.beforeEvents.startup.subscribe(eventData => {
	eventData.blockComponentRegistry.registerCustomComponent('magical_brewery:ob_crackling_ore', {
		onBreak(event) {
			const {entity, brokenBlockPermutation, block} = event;
			
			//if(entity === undefined) return;
			const oreStateStability = brokenBlockPermutation.getState("magical_brewery:ore_stability");
			
			if(oreStateStability === "unstable" || oreStateStability === "exploding"){
			 	block.dimension.createExplosion(block.location, 1);
			}
		},
		onPlayerBreak(event){
			
		}
	});
});


system.beforeEvents.startup.subscribe(eventData => {
	eventData.blockComponentRegistry.registerCustomComponent('magical_brewery:ot_crackling_ore_stabilise', {
		onTick(e) {
			try{
				const oreStateStability = e.block.permutation.getState("magical_brewery:ore_stability");
				//sound play for 1.5 seconds
				switch(oreStateStability){
					case "stabilising":
						e.block.setPermutation(e.block.permutation.withState("magical_brewery:ore_stability", "stable"));
					break;
					case "unstable":
						e.block.setPermutation(e.block.permutation.withState("magical_brewery:ore_stability", "stabilising"));
					break;
					case "exploding":
						e.block.dimension.createExplosion(e.block.location, 1);
					break;
				}
			}
			catch{}
		},
	});
});



world.afterEvents.playerStartBreakingBlock.subscribe((event) => {
	cracklingOreStartBreaking(event)
});

function cracklingOreStartBreaking(event){
	if(event.block.typeId !== "magical_brewery:crackling_ore") return;
	
	const {block, heldItemStack, player} = event;

	const oreStateStability = block.permutation.getState("magical_brewery:ore_stability");

	if(oreStateStability === "unstable" || oreStateStability === "exploding") return;
	
	if(shouldCracklingOreBeUnstable(player, heldItemStack)){
		block.setPermutation(block.permutation.withState("magical_brewery:ore_stability", "unstable"));
		block.dimension.playSound('random.fuse', block.location);
	}
}
function shouldCracklingOreBeUnstable(player, heldItemStack){
	
	if(player.getGameMode() === "Creative" || heldItemStack == undefined){
		return false;
	}
	else if(heldItemStack.hasTag("minecraft:is_pickaxe") && !heldItemStack.hasTag("minecraft:wooden_tier")){
		return true;
	}
}


system.beforeEvents.startup.subscribe(eventData => {
	eventData.blockComponentRegistry.registerCustomComponent('magical_brewery:on_entity_fall_on_crackling_ore', {
		onEntityFallOn(e) {
			const {entity, block, fallDistance} = e;

			//if(entity === undefined) return;
			const oreStateStability = block.permutation.getState("magical_brewery:ore_stability");
			switch(oreStateStability){
				case "stable":
					onEntityFallCracklingOre(block, fallDistance);
				break;
				case "stabilising":
					onEntityFallCracklingOre(block, fallDistance);
				break;
				case "unstable":
					block.setPermutation(block.permutation.withState("magical_brewery:ore_stability", "exploding")); 
				break;
			}
		},
	});
});

function onEntityFallCracklingOre(block, fallDistance){

	let oreStateStability;

	if(fallDistance < 8 && fallDistance >= 5){
		oreStateStability = "unstable";
	}
	else if(fallDistance >= 8){
		oreStateStability = "exploding"
	}
	//sound play for 1.5 seconds
	block.dimension.playSound('random.fuse', block.location);
	block.setPermutation(block.permutation.withState("magical_brewery:ore_stability", oreStateStability));
}



function spawnOilDripParticle(block){
	if(!block.dimension.isChunkLoaded(block.location) || !block.below().isAir) return;

	block.dimension.spawnParticle("magical_brewery:crackling_oil_drip_particle", block.center());
	
	return;
}



