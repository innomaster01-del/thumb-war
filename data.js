// ===== data: cosmetics, rivals, arenas =====
'use strict';
const ITEMS=[
  // skins
  {id:'skin_peach',cat:'skin',name:'Peach',c:'#f6c39a',p:0},
  {id:'skin_tan',cat:'skin',name:'Tan',c:'#eda673',p:0},
  {id:'skin_brown',cat:'skin',name:'Cocoa',c:'#b97b4f',p:0},
  {id:'skin_dark',cat:'skin',name:'Espresso',c:'#7d4c2f',p:0},
  {id:'skin_pink',cat:'skin',name:'Bubblegum',c:'#ff9cc6',p:120},
  {id:'skin_alien',cat:'skin',name:'Alien',c:'#8ee36a',p:180},
  {id:'skin_ice',cat:'skin',name:'Frost',c:'#a8e2ff',p:180},
  {id:'skin_zombie',cat:'skin',name:'Zombie',c:'#a4b98a',p:220},
  {id:'skin_devil',cat:'skin',name:'Devil',c:'#ff5f4f',p:260},
  {id:'skin_robot',cat:'skin',name:'Chrome',c:'#bfcadb',p:320,metal:1},
  {id:'skin_gold',cat:'skin',name:'Solid Gold',c:'#ffcd3c',p:0,metal:1,boss:'king'},
  // eyes
  {id:'eyes_round',cat:'eyes',name:'Classic',p:0},
  {id:'eyes_cute',cat:'eyes',name:'Sparkly',p:60},
  {id:'eyes_sleepy',cat:'eyes',name:'Sleepy',p:60},
  {id:'eyes_mean',cat:'eyes',name:'Mean',p:80},
  {id:'eyes_dots',cat:'eyes',name:'Beady',p:80},
  {id:'eyes_cyclops',cat:'eyes',name:'Cyclops',p:200},
  // face extras
  {id:'face_none',cat:'face',name:'Clean',p:0},
  {id:'face_stache',cat:'face',name:'Moustache',p:90},
  {id:'face_beard',cat:'face',name:'Beard',p:120},
  {id:'face_shades',cat:'face',name:'Shades',p:150},
  {id:'face_specs',cat:'face',name:'Specs',p:90},
  {id:'face_patch',cat:'face',name:'Eyepatch',p:110},
  {id:'face_clown',cat:'face',name:'Clown Nose',p:100},
  {id:'face_fangs',cat:'face',name:'Fangs',p:140},
  {id:'face_ninja',cat:'face',name:'Ninja Mask',p:220},
  {id:'face_band',cat:'face',name:'Band-Aid',p:70},
  {id:'face_lucha',cat:'face',name:'Lucha Mask',p:0,boss:'pulgar'},
  // hats
  {id:'hat_none',cat:'hat',name:'No Hat',p:0},
  {id:'hat_cap',cat:'hat',name:'Cap',p:60,c:'#ff4d4d'},
  {id:'hat_beanie',cat:'hat',name:'Beanie',p:70,c:'#4dc3ff'},
  {id:'hat_party',cat:'hat',name:'Party Hat',p:80},
  {id:'hat_cowboy',cat:'hat',name:'Cowboy',p:140},
  {id:'hat_chef',cat:'hat',name:'Chef',p:140},
  {id:'hat_pirate',cat:'hat',name:'Pirate',p:180},
  {id:'hat_viking',cat:'hat',name:'Viking',p:220},
  {id:'hat_wizard',cat:'hat',name:'Wizard',p:220},
  {id:'hat_prop',cat:'hat',name:'Propeller',p:160},
  {id:'hat_afro',cat:'hat',name:'Afro',p:150},
  {id:'hat_mohawk',cat:'hat',name:'Mohawk',p:150},
  {id:'hat_phones',cat:'hat',name:'Headphones',p:180},
  {id:'hat_halo',cat:'hat',name:'Halo',p:260},
  {id:'hat_top',cat:'hat',name:'Top Hat',p:0,boss:'tony'},
  {id:'hat_crown',cat:'hat',name:'Crown',p:0,boss:'king'},
  // sleeves
  {id:'sleeve_blue',cat:'sleeve',name:'Blue',c:'#3d7cff',p:0},
  {id:'sleeve_red',cat:'sleeve',name:'Red',c:'#ff4757',p:0},
  {id:'sleeve_green',cat:'sleeve',name:'Green',c:'#2ecc71',p:40},
  {id:'sleeve_yellow',cat:'sleeve',name:'Yellow',c:'#ffd23f',p:40},
  {id:'sleeve_purple',cat:'sleeve',name:'Purple',c:'#9b5cff',p:40},
  {id:'sleeve_black',cat:'sleeve',name:'Black',c:'#2b2b3a',p:60},
  {id:'sleeve_stripe',cat:'sleeve',name:'Referee',c:'#f4f4f4',c2:'#222',p:120},
  {id:'sleeve_tux',cat:'sleeve',name:'Tuxedo',c:'#1d1d2b',c2:'#ffffff',p:0,boss:'tony'}];
const ITEM=Object.fromEntries(ITEMS.map(i=>[i.id,i]));
const CATS=[['hat','Hats'],['face','Faces'],['eyes','Eyes'],['skin','Skins']];

// arenas: painted backdrops (sky gradient, far/near hills, ground, a landmark)
const ARENAS={
  harbor:{sky:['#3f8fe8','#c4e8ff'],far:'#86b7da',near:'#6bbf6b',ground:'#58a858',land:'lighthouse',sun:'#fff3b0'},
  desert:{sky:['#f39a46','#ffe3a8'],far:'#e8b56e',near:'#d99a4e',ground:'#c98a40',land:'pyramids',sun:'#fff6c8'},
  city:{sky:['#1d1b4f','#5b4ba8'],far:'#2a2766',near:'#24224f',ground:'#1e1c42',land:'skyline',cloud:'#4b45a0',stars:1},
  jungle:{sky:['#43bde6','#d6f6ff'],far:'#62b06c',near:'#3f9a4e',ground:'#2f8040',land:'volcano'},
  snow:{sky:['#7fb8ef','#eaf5ff'],far:'#cfe3f5',near:'#ffffff',ground:'#eef6ff',land:'pines'},
  dojo:{sky:['#ff9b8b','#ffe6cc'],far:'#d9a0a0',near:'#7fb06a',ground:'#6a9a5a',land:'pagoda',sun:'#fff3e0'},
  arena:{sky:['#4f9fff','#dcf0ff'],far:'#c9a77f',near:'#d9b48a',ground:'#c9a070',land:'arches',sun:'#fff3b0'},
  space:{sky:['#0d0b2a','#3a2a7a'],far:'#4a4a6a',near:'#a9a9bd',ground:'#c9c9d9',land:'planets',clouds:false,stars:1},
  castle:{sky:['#7a5cff','#ffc9ef'],far:'#a08ad9',near:'#7cc47c',ground:'#5aa85a',land:'castle',sun:'#fff3b0'}};

// AI: react (ms), aggr (slams/sec when in reach), dodge (chance to slip a slam), mash (taps/sec when pinned),
// punish (chance to pin a missed thumb), lean (how far it likes to lean in), feint/double/reach = boss tricks
const RIVALS=[
  {id:'tim',name:'Tiny Tim',bio:'Just happy to be here.',arena:'arena',look:{skin:'skin_peach',hat:'hat_cap',face:'face_none',eyes:'eyes_cute',sleeve:'sleeve_red'},
    ai:{react:520,aggr:.55,dodge:.05,mash:3.2,punish:.25,lean:.15},lines:['Hi! Wanna play?','Ow!','Yay!']},
  {id:'larry',name:'Lazy Larry',bio:'Sleeps through most fights.',arena:'jungle',look:{skin:'skin_tan',hat:'hat_beanie',face:'face_none',eyes:'eyes_sleepy',sleeve:'sleeve_green'},
    ai:{react:470,aggr:.7,dodge:.1,mash:3.8,punish:.35,lean:.2},lines:['*yawn*','Five more minutes…','Huh?']},
  {id:'hook',name:'Captain Hook',bio:'Lost a thumb war at sea. Once.',arena:'harbor',look:{skin:'skin_brown',hat:'hat_pirate',face:'face_patch',eyes:'eyes_mean',sleeve:'sleeve_stripe'},
    ai:{react:420,aggr:.9,dodge:.16,mash:4.5,punish:.45,lean:.3},lines:['Arr!','Walk the plank!','Shiver me thumbs!']},
  {id:'tony',name:'Big Tony',boss:true,bio:'BOSS · The Long Arm: reaches further than anyone.',arena:'city',look:{skin:'skin_dark',hat:'hat_top',face:'face_stache',eyes:'eyes_mean',sleeve:'sleeve_tux'},
    ai:{react:380,aggr:1,dodge:.2,mash:5,punish:.55,lean:.35,reach:1.07},sig:'reach',lines:['You come to my table?','Fuhgeddaboudit.','Capisce?']},
  {id:'disco',name:'Disco Dan',bio:'Never stops moving.',arena:'space',look:{skin:'skin_tan',hat:'hat_afro',face:'face_shades',eyes:'eyes_round',sleeve:'sleeve_purple'},
    ai:{react:360,aggr:1.05,dodge:.25,mash:5.2,punish:.55,lean:.4,wiggle:1.6},lines:['Groovy!','Stayin\' alive!','Can you dig it?']},
  {id:'pierre',name:'Chef Pierre',bio:'Kneads dough. Kneads you.',arena:'desert',look:{skin:'skin_peach',hat:'hat_chef',face:'face_stache',eyes:'eyes_round',sleeve:'sleeve_black'},
    ai:{react:340,aggr:1.15,dodge:.3,mash:5.6,punish:.6,lean:.35},lines:['Magnifique!','Sacré bleu!','Bon appétit!']},
  {id:'nori',name:'Ninja Nori',bio:'You will not see it coming.',arena:'dojo',look:{skin:'skin_tan',hat:'hat_none',face:'face_ninja',eyes:'eyes_mean',sleeve:'sleeve_black'},
    ai:{react:280,aggr:1.2,dodge:.5,mash:6,punish:.7,lean:.3},lines:['…','Too slow.','Hai!']},
  {id:'pulgar',name:'El Pulgar',boss:true,bio:'BOSS · Doble Golpe: slams twice in a row.',arena:'arena',look:{skin:'skin_brown',hat:'hat_none',face:'face_lucha',eyes:'eyes_mean',sleeve:'sleeve_yellow'},
    ai:{react:290,aggr:1.3,dodge:.38,mash:6.4,punish:.75,lean:.45},sig:'double',lines:['¡Vamos!','¡Ay, caramba!','¡Olé!']},
  {id:'vig',name:'Viking Vig',bio:'Raised by bears. Thumb wrestled them.',arena:'snow',look:{skin:'skin_peach',hat:'hat_viking',face:'face_beard',eyes:'eyes_mean',sleeve:'sleeve_red'},
    ai:{react:260,aggr:1.4,dodge:.42,mash:6.8,punish:.78,lean:.5},lines:['SKÅL!','For Valhalla!','HRAAA!']},
  {id:'count',name:'Count Thumbula',bio:'Fights only after dark.',arena:'city',look:{skin:'skin_zombie',hat:'hat_none',face:'face_fangs',eyes:'eyes_mean',sleeve:'sleeve_black'},
    ai:{react:240,aggr:1.45,dodge:.5,mash:7,punish:.82,lean:.35},lines:['Bleh!','I vant your thumb!','Ah ha ha!']},
  {id:'robo',name:'Robo-Thumb',bio:'Calculated 14,000,605 outcomes.',arena:'space',look:{skin:'skin_robot',hat:'hat_phones',face:'face_none',eyes:'eyes_cyclops',sleeve:'sleeve_black'},
    ai:{react:210,aggr:1.55,dodge:.56,mash:7.4,punish:.86,lean:.45},lines:['BEEP.','ERROR: OUCH.','TARGET ACQUIRED.']},
  {id:'king',name:'King Thumb',boss:true,bio:'BOSS · Royal Feint: fakes the slam, then strikes.',arena:'castle',look:{skin:'skin_gold',hat:'hat_crown',face:'face_beard',eyes:'eyes_mean',sleeve:'sleeve_purple'},
    ai:{react:185,aggr:1.8,dodge:.66,mash:8.5,punish:.92,lean:.45,feint:.18},sig:'feint',lines:['Kneel.','Off with your thumb!','I am the thumb.']}];
const RIVAL=Object.fromEntries(RIVALS.map(r=>[r.id,r]));
const QUICK_AI={easy:RIVALS[1].ai,normal:RIVALS[5].ai,hard:RIVALS[10].ai};

function owns(id){const it=ITEM[id];if(!it)return false;if(it.boss)return !!(PROF.career.stars[it.boss]);return it.p===0||PROF.owned.includes(id);}
