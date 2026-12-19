import {Chess} from 'chess.js';
const start='e4 e5 Nf3 Nc6 Bc4 ';
const quiet='Bc5 d3 Nf6 O-O d6 c3 O-O';
export const lessons=[
 ['Selamatkan raja','Bc5 d3 Nf6','Bagaimana nak lindungi raja dan sambungkan rook nanti?',
 'Castle pendek','Bawa queen keluar','Gerakkan bishop c4 sekali lagi','O-O',
 'Laluan ke g1 kosong. Castle bawa rook ke f1. Selepas itu sediakan c3 dan lihat bila d4 sesuai.',
 'Queen boleh jadi sasaran dan bishop c4 sudah aktif. Semak keselamatan raja dahulu.'],
 ['Bentuk pusat','Bc5 d3 Nf6 O-O d6','Pawn mana boleh menyokong d4 sambil mengekalkan pawn e4?',
 'Pawn c2 ke c3','Pawn h2 ke h3','Pawn b2 ke b4','c3',
 'Pawn c3 mengawal d4. Jika pusat dibuka, pawn ini boleh mengambil balik di d4. Kuda b1 masih boleh keluar melalui d2.',
 'Lihat dua petak diagonal dari tempat pawn itu akan mendarat. Adakah d4 salah satunya?'],
 ['Cabar pusat','Bc5 c3 Nf6','Kuda f6 menyerang e4. Bagaimana mencabar e5 sambil menyerang bishop c5?',
 'Tolak pawn d dua petak','Castle segera','Undur bishop ke b3','d4',
 'd4 menyerang dua sasaran. Selepas …exd4, pertimbangkan cxd4. Bersedia untuk …Bb4+ dan semak cara menutup check.',
 'Cari petak yang menyerang c5 dan e5 serentak. Pawn c3 sudah menyokongnya.'],
 ['Laluan kuda',quiet+' Re1 a6 Bb3 Ba7','Rook sudah di e1. Bagaimana membawa kuda b1 menuju g3 tanpa menggerakkan pawn?',
 'Laluan d2, f1, g3','Laluan c3, e4, g3','Laluan a3, b5, g3','Nbd2',
 'Nbd2 membangunkan kuda. Jika lawan beri masa, teruskan Nf1 dan Ng3. Jika …d5, nilai semula pusat dahulu.',
 'c3 diduduki pawn sendiri dan kuda di b5 tidak boleh terus ke g3. Cari laluan melalui f1.'],
 ['Serangan yang jadi','Bc5 d3 d6 Ng5 h6 Qh5 Nf6','Kuda f6 menyerang queen. Apa yang perlu dikira dahulu?',
 'Check di f7','Undur queen ke d1','Selamatkan kuda di g5','Qxf7#',
 'Queen di f7 dilindungi bishop c4 dan kuda g5. Raja hitam tiada petak lari. Ini posisi khas, jangan paksa serangan ini dari awal.',
 'Sebelum berundur, semak semua check. Cari titik pertemuan bishop c4 dan kuda g5.'],
 ['Jawab serangan lawan',quiet+' Re1 Na5','Kuda a5 menyerang bishop c4. Sebelum undur, ada langkah yang menyerang dua buah lawan serentak?',
 'Tolak pawn b ke b4','Alih bishop ke b3','Teruskan Nbd2','b4',
 'b4 menyerang kuda a5 dan bishop c5 serentak. Jika …Nxc4, ambil bxc5. Kuda di c4 pula diserang pawn d3, jadi bishop bertukar dengan bishop.',
 'Bb3 membenarkan …Nxb3 dan Nbd2 membenarkan …Nxc4. Kira semua ancaman kau dahulu. Pawn mana boleh menyerang a5 dan c5 serentak?'],
 ['Pilih rancangan',quiet+' Re1 a6 Bb3 Ba7 Nbd2 h6','Kuda d2 menghalang bishop c1. Bagaimana buka laluan bishop dan sediakan Ng3?',
 'Alih kuda d2 ke f1','Tolak a4','Tukar bishop dengan pawn f7','Nf1',
 'Nf1 membuka diagonal c1. Selepas balasan Hitam, semak sama ada Ng3 masih sesuai. Dari g3 kuda mengawal f5 dan h5.',
 'Cari buah yang menghalang diagonal c1–h6. Jangan korbankan bishop tanpa susulan konkrit.']
].map(([title,line,question,good,b,c,example,why,retry])=>({title,prefix:(start+line).split(' '),question,good,options:[good,b,c],example,why,retry}));
export function position(prefix){
 const g=new Chess();for(const san of prefix)g.move(san);return g;
}
export function personal(games){
 const out=[];
 for(const g of games){
  if(g.user!=='w'||!g.an?.gr||!g.moves?.startsWith(start))continue;
  const moves=g.moves.split(' ');
  for(let i=6;i<Math.min(60,moves.length);i+=2){
   if(!['X','M'].includes(g.an.gr[i]))continue;
   out.push({prefix:moves.slice(0,i),played:moves[i],reply:moves[i+1],title:'Silap Italian aku',id:g.id,ply:i});break;
  }
 }
 return out;
}
