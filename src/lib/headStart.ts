import { FRAME_VERSION, OPENING } from "./frameEngine";

/** Runs before the page's own code: starts the opening frames, which the character then finds in
 *  the browser's cache. Same choice of frame size as stageFor(). A visit that opens further down
 *  (a section link or a refresh) needs other frames, so it is left to the engine. */
export const headStart = `(function(){try{
var n=performance.getEntriesByType("navigation")[0];
if(location.hash||(n&&n.type!=="navigate"))return;
var w=innerWidth,h=innerHeight,r=w/h<1.05?w:h*16/9,s=r*Math.min(devicePixelRatio||1,3)>1340?1920:1280;
fetch("/frames/motion.png?v=${FRAME_VERSION}").catch(function(){});
for(var i=0;i<=${OPENING};i++)fetch("/frames/"+s+"/"+String(i).padStart(4,"0")+".webp?v=${FRAME_VERSION}",{priority:"low"}).catch(function(){});
}catch(e){}})()`;
