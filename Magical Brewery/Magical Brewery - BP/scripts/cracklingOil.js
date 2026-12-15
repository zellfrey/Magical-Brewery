import {world, system, BlockPermutation, ItemStack} from "@minecraft/server";
import { MathUtils } from "./utils/MathUtils";
import {setMainHand, getItemAmount, removeItemAmount} from './utils/containerUtils.js';


world.afterEvents.entityHurt.subscribe((e) => {

	if(!e.hurtEntity.isValid || !e.hurtEntity.dimension.isChunkLoaded(e.hurtEntity.location) || e.damageSource.cause !== "fall") return;
	cracklingOilOreDamageEntity(e.hurtEntity, e.damage)

});
function cracklingOilOreDamageEntity(entity, dmg){
	
	const entityInventory = entity.getComponent("inventory");
	
	if(entityInventory === undefined) return;
	
	const entityContainer = entity.getComponent("inventory").container;
	
	
	const cOilStack = new ItemStack("magical_brewery:crackling_oil", 1);
	const cOilInventorySlot = entityContainer.contains(cOilStack);
	
	if(!cOilInventorySlot) return;
	
	if(dmg < 5){
		console.log("playSound fizzing");
		return;
	}
	else{
		const cracklingOilCount = getItemAmount(entityContainer, "magical_brewery:crackling_oil");
		
		if(cracklingOilCount <= 5){
			removeItemAmount(entityContainer, "magical_brewery:crackling_oil", 1);
		}
		else{
			const itemRemoveAmount = Math.floor(cracklingOilCount * 0.2);
			console.log("cracklingOilCount: " + cracklingOilCount)
			console.log("itemRemoveAmount: " + itemRemoveAmount)
			removeItemAmount(entityContainer, "magical_brewery:crackling_oil", itemRemoveAmount);
		}
	}
	//doesInventoryContainItems(entityContainer)
	//const cOreStack = new ItemStack("magical_brewery:crackling_ore", 1);
	
	//const bundleStack = new ItemStack("minecraft:bundle", 1);
	//const cOreInventorySlot = entityContainer.find(cOreStack);
}
