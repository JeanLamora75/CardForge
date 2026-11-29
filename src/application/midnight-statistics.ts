import type { GameResult, GameStatistics } from "../ports/local-storage.ts";
import { statisticsOverview } from "./statistics-overview.ts";
const editorial = [["Un nouvel inspecteur entre en scène !","A new detective takes the stage!","Votre première enquête vous attend.","Your first investigation awaits."],["Les enquêtes se poursuivent !","Investigations continue!","Des dossiers ont été classés, aucune enquête conclue.","Files have been closed; no investigation has reached an outcome."],["Le Syndicat demeure insaisissable !","The Syndicate remains elusive!","Aucune affaire résolue pour le moment.","No case has been solved yet."],["Le Syndicat résiste aux enquêteurs !","The Syndicate resists investigators!","Les affaires résolues restent minoritaires.","Solved cases remain a minority."],["La lutte contre le crime s'intensifie !","The fight against crime intensifies!","Les enquêteurs progressent malgré les revers.","Investigators make progress despite setbacks."],["Le Syndicat recule !","The Syndicate is losing ground!","Au moins la moitié des enquêtes conclues sont résolues.","At least half of concluded investigations are solved."],["Le crime organisé tremble !","Organized crime is shaking!","Au moins trois quarts des enquêtes conclues sont résolues.","At least three quarters of concluded investigations are solved."]] as const;
export function midnightChronicle(statistics: GameStatistics | null, results: readonly GameResult[] | null) {
 const s=statisticsOverview(statistics);
 const edition=s.total===0?0:s.completed===0?1:s.won===0?2:s.rate!<.25?3:s.rate!<.5?4:s.rate!<.75?5:6;
 const [titleFr,titleEn,briefFr,briefEn]=editorial[edition];
 const wins=results?.filter(r=>r.gameId==="loot-the-loop"&&r.outcome==="win")??[];
 const scores=wins.flatMap(r=>typeof r.score==="number"&&Number.isInteger(r.score)&&r.score>=4&&r.score<=40?[r.score]:[]);
 const best=s.won>0&&scores.length?Math.max(...scores):null;
 return {...s,edition,fr:{title:titleFr,brief:briefFr},en:{title:titleEn,brief:briefEn},best,partial:scores.length!==s.won,historyUnavailable:results===null};
}
