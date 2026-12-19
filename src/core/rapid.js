import {dateKey} from './focus.js';
const cycle=['italian','caro','italian','qgd','caro','italian','caro'];
// Silap aku is a Pro page, so a free profile gets the free safety drill as its second task.
export function planFor(s,profile,now=new Date(),pro=true){
 const plan=s.rapidPlan;
 if(!plan||!profile?.kid||plan.kid!==profile.kid||plan.owner!==profile.owner||!profile.owner)return null;
 const day=dateKey(now);
 const elapsed=Math.max(0,Math.round((Date.parse(day)-Date.parse(plan.start))/86400000));
 const cat='rep-'+cycle[elapsed%7];
 const a=s.focusTraining?.days?.[day];
 const games=s.games.filter(g=>!g.example&&g.tc==='15+10'&&dateKey(new Date(g.date))===day);
 const tasks=[
 ['ancaman','Cari ancaman tanpa hint',a?.correct||0,5],
 pro?['puzzle-silap','Silap aku',plan.mineDay===day?1:0,1]:['selamat','Selamat ke tak?',s.safetyPractice?.days?.[day]?.ok||0,5],
 ['fokus-ulang','Main semula kekalahan',plan.replayDay===day?1:0,1],
 ['main','Rapid 15+10',games.length,1],
 ['game','Catat satu kesilapan',plan.noteDay===day?1:0,1]
 ];
 return {day,cat,tasks,index:elapsed+1,done:tasks.filter(([, ,x,n])=>x>=n).length};
}
