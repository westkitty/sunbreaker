
/* ===== Campaign archive (P19). Entries unlock from real campaign clears (restored safely from
   backups because they derive from save.clears). Opening the archive never interrupts play. */
const HISTORY=[
 "The foundry that lit the first night shift. When the channel died, Foreman Null kept the furnaces burning for no one, and the decks began to crack.",
 "A cathedral built to bounce broadcast light down to the streets. The Glass Bishop now preaches to its own reflections.",
 "Assembly lines that once built relay masts. Overclock Ox runs them at redline so nothing can stand still long enough to stop him.",
 "A dry dock at the edge of the hull where gravity was always negotiable. Capstan moors whatever drifts past and never lets go.",
 "The scrap reef walks on piston legs. Pile-Driver Rex beats the rivets flat in time with a heartbeat nobody else can hear.",
 "Artists painted the city's last broadcast onto these walls. Prism Widow lives in the pigment and pulls passers-by under.",
 "Every undeliverable letter in the city ends up here. Postmaster Vex keeps sorting them, and returns every one to its sender, hard.",
 "Organ pipes taller than towers once carried the morning anthem. The Pipe Major still conducts, but only in warnings.",
 "Glass fruit grew from furnace seeds here, warm all winter. The Kiln Stag guards the orchard and sets it alight when threatened.",
 "Memorial towers on a moon-weighted shore. Gravemass keeps the dead company and makes every jump a long fall.",
 "The ninety-ninth seawall held back the tide for a century. Flood Ram broke the sluice from the inside and rides the surge.",
 "A vault of abandoned armour where workers left their old shells. The Shell Baron wears all of them at once.",
 "Cranes that once lifted entire city blocks into place. The Iron Marionette dances them on their own cables.",
 "An arcade that never closed. Attract Mode plays every cabinet at once and repeats every shot it sees.",
 "The observatory that predicted weather for the whole channel. Sleet Scab keeps a permanent storm in its lens.",
 "The junction where the city's power bus split. Breaker Badger chews through insulation and rides the sparks.",
 "Under the streets, a second city of lifts and thin floors. The Manhole King rules from below and strikes from beneath your feet.",
 "Spires that collected lightning for the night trains. The Livewire Jackal runs the storm in circles.",
 "A carnival that collided with the city and kept going. The Ringmaster still sells tickets to the crash.",
 "The last relay before the Final Relay, where the dead channel is loudest. The Relay Warden splices every pattern it has heard.",
 "The Dawn Engine was meant to restart every broadcast at once. The Black Sun sat in its iris and swallowed the morning."
];
const DOSSIER=[
 "FOREMAN NULL. Splits the deck with warning cracks, then melts the arena floor in a second shift. Weak to Bank Shot rebounds from above.",
 "GLASS BISHOP. Raises a refracting shield on the downbeat; in the shatter phase it hovers and flickers the arena. Weak to Hardlight.",
 "OVERCLOCK OX. Charges along belts; at redline the arena drive reverses and pursuit units join. Weak to Hardlight footing.",
 "CAPSTAN. Hurls hooks on long arcs; in the undertow phase gravity fails across the arena. Weak to Bass Kick.",
 "PILE-DRIVER REX. Every landing sends a shockwave; the hammer bed phase arms ceiling presses and hardens his plating. Weak to Rebound Drill.",
 "PRISM WIDOW. Arcing ink first, then she floods the court with pigment and calls ambushers. Weak to Ink Burst grips over the flood.",
 "POSTMASTER VEX. Seekers and return tags; in phase two docks deploy and borrowed bank shots arrive. Weak to Return Address.",
 "PIPE MAJOR. Wide cone blasts on the tempo; the crescendo flickers platforms on the beat. Weak to Momentum Battery.",
 "KILN STAG. Ember bursts around your feet, then burning bus lanes split the arena. Weak to Undertow Blade.",
 "GRAVEMASS. Huge leaps under lunar weight; in tidal lock it hovers while gravity drops. Weak to Weight Dial slams.",
 "FLOOD RAM. Surge waves on two levels; the breach floods the arena and sends interceptors. Weak to Weight Dial.",
 "SHELL BARON. Armoured until his attacks leave him open; when he molts he speeds up but stays exposed longer. Weak to Ember Stamp.",
 "IRON MARIONETTE. Drops debris on marked lanes, then cuts the strings and rains rigging. Weak to Aftershot.",
 "ATTRACT MODE. Its ghost shot repeats from the origin; on the continue screen, platforms blink and columns fire. Weak to Snag Line.",
 "SLEET SCAB. Ice shots on long arcs; whiteout turns the floor to ice under a hail front. Weak to Flash Freeze footholds.",
 "BREAKER BADGER. Leaps along live rails; the live bus phase electrifies the floor beneath the spans. Weak to Rail Bite.",
 "MANHOLE KING. Floor bursts from below; in the under-city phase the floor drops onto a safety net and ambushers rise. Weak to Phase Drop.",
 "LIVEWIRE JACKAL. Arcs and dashes; the storm front sends gusts across the arena. Weak to Borrowed Beat.",
 "THE RINGMASTER. Bouncing balls and shields; the grand finale reverses the ride drum. Weak to Catch Mitt.",
 "RELAY WARDEN. Splices other bosses' kits in three phases ending in armed presses. Weak to Anchor Shot.",
 "THE BLACK SUN. Borrows the city's stolen patterns, becomes a storm, then shines with its own flare, crown and gravity well. Every recovered power resonates against it."
];
const TRANSMISSIONS=[
 "\u201cShift change in ten. Shift change in ten. Shift change in—\u201d (looped since the blackout)",
 "\u201cThis is the noon service. If you can hear the glass ring, you are not alone.\u201d",
 "\u201cLine twelve is running hot. Somebody kill the redline before it kills us.\u201d",
 "\u201cDock control to drifting craft: hook on, we'll reel you in. We always reel you in.\u201d",
 "\u201cThe reef is walking east tonight. Stay off the rivet beds.\u201d",
 "\u201cWe painted the broadcast so the city could read it without power. Then the paint started reading us.\u201d",
 "\u201cReturn to sender. Return to sender. Return to sender.\u201d",
 "\u201cMorning anthem, take it from the top. One. Two. Breathe.\u201d",
 "\u201cHarvest is late. The fruit is still warm. Don't touch the seeds.\u201d",
 "\u201cVisiting hours are endless now. Bring flowers. Mind the gravity.\u201d",
 "\u201cSeawall ninety-nine holding. Seawall ninety-nine holding. Seawall ninety-nine—\u201d",
 "\u201cLeave your old armour at the vault door. Someone will need it.\u201d",
 "\u201cCrane four, lift. Crane four, lift. Who is pulling crane four?\u201d",
 "\u201cINSERT COIN TO CONTINUE. INSERT COIN TO CONTINUE.\u201d",
 "\u201cForecast: snow, then more snow, then the sky forgets how to stop.\u201d",
 "\u201cBus bar seven tripped. Something is eating the insulation.\u201d",
 "\u201cIf you are reading this from the lift, you are already under the city.\u201d",
 "\u201cNight trains cancelled. Lightning collectors at capacity. Run.\u201d",
 "\u201cStep right up! Every ride ends in a collision! Every ticket is a winner!\u201d",
 "\u201cThis channel is dead. This channel is dead. This channel is—\u201d (static)",
 "\u201cGood morning, city. This is the dawn transmission. Every station, every street: you are back on the air.\u201d"
];
const POWER_NOTES=[
 "Hardlight builds a short-lived step under or ahead of you. Stack it with a jump for high ledges; Bass Kick shatters it into a launch.",
 "Bank Shot rebounds off walls, ceilings and floors. Aftershot primes an echo that repeats it with an extra bounce.",
 "Momentum Battery stores your dash speed and spends it as a piercing bolt. A rail charges it fully.",
 "Anchor Shot latches visible hooks; jump to release with momentum. Weight Dial mid-swing turns the release into a slam.",
 "Rebound Drill dives and bounces off enemies or surfaces. Drill into Flash Freeze ice to shatter it.",
 "Ink Burst paints two grips above and ahead. Phase Drop through them for an Ink Surge.",
 "Return Address tags a target; a hit elsewhere sends a second shot to it. Flash Freeze freezes the tag.",
 "Bass Kick blasts close targets and launches you backwards. On a Hardlight step it becomes a Resonant Step.",
 "Ember Stamp plants a timed burst that launches you. A caught shot thrown near it ignites.",
 "Weight Dial lowers your gravity, then slams on the second press.",
 "Undertow Blade dashes through waves and sends a wave back.",
 "Decoy Husk sheds armour that pulls fire while you move faster but take more damage. Snag Line can throw the husk as a bomb.",
 "Snag Line grabs debris or an enemy, then throws it.",
 "Aftershot repeats a charged shot from its origin.",
 "Flash Freeze turns nearby hostile shots into ice you can bounce on.",
 "Rail Bite rides marked rails and fires when you jump off.",
 "Phase Drop slips through thin floors, then bursts upward with a wave.",
 "Borrowed Beat refills energy when you dash close to a shot, and arcs it back.",
 "Catch Mitt catches a hostile shot; activate again to throw it.",
 "Hot Swap: a power hit primes a different power for a free follow-up. Activate it to prime from a Pulse hit."
];
let archiveTab="districts",archiveSel=0;
function archiveUnlocked(id){return !!save.clears[id]}
function openArchive(tab,sel){if(mode==="play")togglePause();archiveTab=tab||archiveTab;if(Number.isInteger(sel))archiveSel=sel;$("archive").hidden=false;renderArchive(true);}
function closeArchive(){stopTheme();$("archive").hidden=true;($("archivemode")&&!$("ops").hidden?$("archivemode"):$("pause"))?.focus?.();}
function renderArchive(focus){
 const box=$("archive");box.replaceChildren();const h=document.createElement("h2");h.textContent="CAMPAIGN ARCHIVE";box.append(h);
 const tabs=document.createElement("div");tabs.className="wheel-tabs";tabs.setAttribute("role","tablist");
 const TABS=[["districts","Districts"],["bosses","Bosses"],["powers","Powers"],["transmissions","Transmissions"],["restoration","Restoration"],["music","Music"],["records","Records"]];
 for(const [k,t] of TABS){const b=document.createElement("button");b.setAttribute("role","tab");b.setAttribute("aria-selected",String(k===archiveTab));b.textContent=t;b.onclick=()=>{archiveTab=k;renderArchive(false);box.querySelector('[aria-selected="true"]')?.focus();};tabs.append(b);}
 box.append(tabs);const body=document.createElement("div");body.className="archive-body";box.append(body);
 const n=Object.keys(save.clears).filter(k=>save.clears[k]).length;const prog=document.createElement("p");prog.className="set-note";prog.textContent=n+" of 21 signals recovered. Entries unlock as districts are restored in the campaign.";body.append(prog);
 const entry=(title,text,locked,extra)=>{const art=document.createElement("article");art.className="arch"+(locked?" locked":"");const t=document.createElement("h3");t.textContent=title;const p0=document.createElement("p");p0.textContent=locked?"Signal not yet recovered. "+locked:text;art.append(t,p0);if(extra&&!locked)art.append(extra);body.append(art);return art};
 const lockText=i=>"Clear "+D[i].name+" to unlock.";
 if(archiveTab==="districts")D.forEach((s,i)=>entry(String(i+1).padStart(2,"0")+" · "+s.name+" — "+ARENA[i][0],HISTORY[i]+(i<20?" Signature: "+DISTRICTS[i].sig:""),archiveUnlocked(i)?null:lockText(i)));
 if(archiveTab==="bosses")D.forEach((s,i)=>{const ph=i<20?BOSSES[i].map(q=>q.name).join(" → "):"Eclipse → Corona Storm → The Black Sun → Last Light";entry(s.boss,DOSSIER[i]+" Phases: "+ph+".",archiveUnlocked(i)?null:lockText(i));});
 if(archiveTab==="powers")for(let i=0;i<20;i++){const b=document.createElement("button");b.textContent="Train in the laboratory";b.onclick=()=>{closeArchive();if(mode==="pause"){mode="map";}labEnter(i);};entry(D[i].power+" · from "+D[i].boss,POWER_NOTES[i],archiveUnlocked(i)?null:lockText(i),b);}
 if(archiveTab==="powers"){const syn=save.seen.syn||{};entry("Synergy log",SYNERGIES.map(s=>(syn[s.id]?"✓ ":"○ ")+s.name+": "+s.recipe).join("  "),null);}
 if(archiveTab==="transmissions")TRANSMISSIONS.forEach((t,i)=>entry("Recovered transmission "+String(i+1).padStart(2,"0")+" · "+D[i].name,t,archiveUnlocked(i)?null:lockText(i)));
 if(archiveTab==="restoration")RESTORE.forEach(e=>entry(D[e.from].name+" → "+e.to.filter(t=>t!==e.from).map(t=>D[t].name).join(", ")||D[e.from].name,e.text,archiveUnlocked(e.from)?null:lockText(e.from)));
 if(archiveTab==="music")THEMES.forEach((t,i)=>{const b=document.createElement("button");b.textContent=jukebox.on&&jukebox.id===i?"Stop":"Play";b.onclick=()=>{if(jukebox.on&&jukebox.id===i)stopTheme();else{if(!save.audio){announce("Sound is off. Turn it on in Settings to listen.");}playTheme(i);}renderArchive(false);};
  entry(t[0]+" · "+D[i].name,t[1]+" bpm · "+t[3]+" mode · "+t[7]+" lead over "+t[8]+" bass"+(t[9]?" · swung":""),archiveUnlocked(i)||i===0?null:lockText(i),b);});
 if(archiveTab==="records"){
  for(let i=0;i<21;i++){const b=bestFor(i);const leg=save.best[i];entry(D[i].name,(b?"Best "+seconds(b.ticks)+" · "+rankBadges(b.ranks)+" · "+b.cls+" · "+b.retries+" retries":"No Dead Channel record yet.")+(leg?" · Corona legacy "+leg+"s":""),archiveUnlocked(i)?null:lockText(i));}
  const bc=Object.keys(blackoutSave.clears).length;entry("Blackout",bc?bc+" Blackout districts cleared.":"Finish the Final Relay to unlock Blackout.",null);
  const rr=Object.entries(rushSave.records);entry("Boss Rush",rr.length?rr.map(([k,v])=>v.rounds+" bosses in "+seconds(v.ticks)).join(" · "):"No Boss Rush records yet.",null);
  entry("Endings",save.endings?"Dawn restored "+save.endings+" time"+(save.endings===1?"":"s")+".":"The dawn has not returned yet.",null);
 }
 const close=document.createElement("button");close.textContent="Close archive";close.className="wheel-close";close.onclick=closeArchive;box.append(close);
 if(focus)box.querySelector('[aria-selected="true"]')?.focus();
}
