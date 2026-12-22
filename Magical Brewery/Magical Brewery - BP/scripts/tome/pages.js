import {system} from '@minecraft/server';
import {ActionFormData} from "@minecraft/server-ui";
import {setMainHand} from '../utils/containerUtils.js';
import {TOME_CHAPTERS, PAGES_CHAPTERS} from "tome/tomeChapters.js"
import { Tome } from './Tome.js';

//Implement the use of pages to be opened but only have those chapters
//Create separate function for chapters only
system.beforeEvents.startup.subscribe(eventData => {
    eventData.itemComponentRegistry.registerCustomComponent('magical_brewery:ou_get_pages', {
        onUse(e,p) {
			
			let pagesData = getPagesChapters(p.params.tome_chapter)
			
			if(e.source.isSneaking){
				addPagesChaptersToPlayer(e.source, p.params, pagesData)
			} 
			else{
				createPagesFormData(p.params.tome_chapter, e.source, pagesData)
			}		
        }
    });
});

function addPagesChaptersToPlayer(player, pagesParameters, pagesChapters){

	let tomePlayerData = player.getDynamicProperty('magical_brewery:tome_data_v2');

	if(!tomePlayerData){
		player.sendMessage({ translate: "magical_brewery:message.tome.chapter_pages.add"})
		return false;
	}

	tomePlayerData = JSON.parse(tomePlayerData);

	if(!doesPlayerMeetChapterRequirements(player, tomePlayerData, pagesParameters)) return;
	
	//We set players last page as the obtained chapter to show whats been added
	tomePlayerData = addChaptersToPlayerTomeData(tomePlayerData, pagesChapters, player, pagesParameters.tome_chapter)
	
	tomePlayerData = Tome.addExtraChaptersFromToLearnData(tomePlayerData, pagesChapters, player);
	
	tomePlayerData.page_last_opened = pagesParameters.tome_parent_chapter;
	
	player.setDynamicProperty('magical_brewery:tome_data_v2', JSON.stringify(tomePlayerData))

	destroyItemChapterPages(player, pagesParameters.tome_chapter)
	
}

function doesPlayerMeetChapterRequirements(player, tomePlayerData, pagesParameters){

	
	//TODO Make check for multiple parent chapters
	//TODO don't check multiple parent chapters. Have a page give information for specific chapters only. Don't rock the boat
	//by adding chapters in various places.
	if(!Object.keys(tomePlayerData.unlocked_chapters).includes(pagesParameters.tome_parent_chapter)){	

		//TODO change object
		player.sendMessage({ translate: "magical_brewery:message.tome.chapter_pages.insufficient_knowledge"})
		return false;
	}
	else if(tomePlayerData.unlocked_chapters[pagesParameters.tome_parent_chapter].includes(pagesParameters.tome_chapter)){

		player.sendMessage({ translate: "magical_brewery:message.tome.chapter_pages.owned"})
		return false;
	}

	return true;
}

export function getPagesChapters(pagesChapters){
	return PAGES_CHAPTERS[pagesChapters];
}

function createPagesFormData(tomeChapter, player, pagesData){
	
	let form = new ActionFormData();

	form.title({translate: `magical_brewery:tome_chapter_${tomeChapter}.title`});
	form.body({translate: `magical_brewery:tome_chapter_${tomeChapter}.body`});
	
	let buttonLayout = Tome.getTomePageButtonLayout(pagesData[tomeChapter]);
	
	buttonLayout.forEach(el => form.button(`magical_brewery:tome_chapter_${el}.title`, TOME_CHAPTERS[el].icon))
	
	displayPagesFormData(form, player, pagesData[tomeChapter], pagesData)

	player.dimension.playSound("item.book.page_turn", player.location, {volume: 0.7, pitch: 1})
}

function displayPagesFormData(form, player, pagesChapters, pagesData){

	form.show(player)
	.then((response) => {
		
		if (response.canceled) {
			player.dimension.playSound("item.book.put", player.location, {volume: 0.7, pitch: 0.7})
			return;
		}
		else{
			createPagesFormData(pagesChapters[response.selection], player, pagesData);
		}
	})
	.catch((e) => {
		console.error(e, e.stack);
	});
}

export function addChaptersToPlayerTomeData(tomePlayerData, pagesChapters, player, pagesMainChapter){

	let tomeMainPage = tomePlayerData.unlocked_chapters["main"];

	for (const [key, values] of Object.entries(pagesChapters)) {
		
		if(tomePlayerData.unlocked_chapters[key] && tomePlayerData.unlocked_chapters[key].length != 0){
				
			values.forEach(el => tomePlayerData.unlocked_chapters[key].push(el));

		}else{
			tomePlayerData.unlocked_chapters[key] = values;
		}
	}

	//Sorting the main page so "About author" is at the bottom. Hence why, the iternal id is "zzz_about_the_author"
	//I do this because i don't want the socials page to be in the middle of everything
	if(tomeMainPage.length !== tomePlayerData.unlocked_chapters["main"]){
		tomePlayerData.unlocked_chapters["main"].sort();
	}

	sendMessagePageChaptersAdded(player, pagesMainChapter);
	
	return tomePlayerData;
}

function sendMessagePageChaptersAdded(player, pagesMainChapter){
	player.dimension.playSound("ui.cartography_table.take_result", player.location, {volume: 0.6, pitch: 1})

	const pagesAddedMessage = {
	translate: "magical_brewery:message.tome.chapter_pages.added",
	with: { rawtext: [{ translate: `magical_brewery:tome_chapter_${pagesMainChapter}.title` }] },
	};
	
	player.sendMessage(pagesAddedMessage);
}

function destroyItemChapterPages(player, pagesChapter){
	const equipment = player.getComponent('equippable');
	const selectedItem = equipment.getEquipment('Mainhand');
	
	setMainHand(player, equipment, selectedItem, undefined);
}

