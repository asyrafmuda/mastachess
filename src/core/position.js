// Stockfish scores are relative to the side to move. Always display White's perspective.
export function whiteScore(turn,score){
 return Number.isFinite(score)?(turn==='w'?score:-score):null;
}
export function positionBar(cp,waiting=false){
 const valid=Number.isFinite(cp), mate=valid&&Math.abs(cp)>=9000;
 const pct=!valid?50:mate?(cp>0?100:0):Math.min(99,Math.max(1,100/(1+Math.exp(-cp/260))));
 const side=cp>0?'Putih':'Hitam';
 const label=!valid?(waiting?'Stockfish sedang menilai…':'Penilaian tak tersedia'):mate?side+' ada mate':Math.abs(cp)<30?'Hampir seimbang':side+' lebih baik';
 const score=!valid||mate?'':(cp>=5?'+':'')+(Math.abs(cp)<5?'0.0':(cp/100).toFixed(1));
 return `<div class="pos-meter ${valid?'':'unrated'}" title="Positif untuk Putih, negatif untuk Hitam. Anggaran posisi, bukan peratus kemenangan.">
 <div class="pos-caption"><span>Putih</span><strong>${label} ${score}</strong><span>Hitam</span></div>
 <div class="pos-track" aria-hidden="true"><i style="width:${pct}%"></i></div></div>`;
}
export function openingGuide(g,h,me){
 if(g.turn()!==me||g.isGameOver()||h.length>48)return null;
 const opp=me==='w'?'b':'w', home=me==='w'?'1':'8';
 const owns=(sq,type,color=me)=>g.get(sq)?.type===type&&g.get(sq).color===color;
 const start=h.join(' ');
 const italian=me==='w'&&start.startsWith('e4 e5 Nf3 Nc6 Bc4');
 const caro=me==='b'&&start.startsWith('e4 c6');
 const qgd=me==='b'&&start.startsWith('d4 d5 c4 e6');
 const title=italian?'Italian Game':caro?'Caro-Kann':qgd?'Queen’s Gambit Declined':h.length<20?'Opening':'Middlegame';
 const result=text=>({title,text});
 if(g.inCheck())return result('Raja kau kena check. Boleh makan penyerang, sekat serangan atau lari ke petak selamat?');
 const price={p:1,n:3,b:3,r:5,q:9},names={q:'queen',r:'rook',n:'kuda',b:'bishop'};
 for(const x of g.board().flat().filter(p=>p?.color===me&&names[p.type]).sort((a,b)=>price[b.type]-price[a.type])){
  const by=g.attackers(x.square,opp).find(sq=>price[g.get(sq).type]<price[x.type]||!g.isAttacked(x.square,me));
  if(by)return result('Buah di '+by+' menyerang '+names[x.type]+' kau di '+x.square+'. Boleh makan penyerang, lindungi buah atau pindah dengan selamat?');
 }
 if(italian&&owns('d5','p')&&owns('d2','n')&&owns('d1','b')&&g.moves().includes('Nf3'))return result('Tengah tertutup. Kuda d2 belum menekan e5. Kalau kuda ke f3, ia kawal e5 dan d4. Apa balasan paling kuat lawan?');
 if(g.moves().includes('O-O'))return result('Castle pendek sudah sah. Semak keselamatan di sebelah raja dan ancaman lawan sebelum pilih.');
 if(caro&&owns('c8','b')&&owns('e7','p')&&owns('d5','p')&&owns('e5','p','w'))return result('Dalam Advance, boleh bishop c8 keluar dengan selamat sebelum ...e6 menutup diagonalnya?');
 const idle=['b','g','c','f'].map(s=>s+home).filter(s=>owns(s,'cf'.includes(s[0])?'b':'n'));
 if(idle.length)return result('Buah di '+idle.join(', ')+' masih di petak asal. Pilih satu yang boleh aktifkan diri sambil kawal tengah. Semak balasan lawan.');
 if(italian&&owns('d3','p'))return result('Boleh kau buka tengah dengan d4? Kira siapa boleh ambil di d4 dan siapa boleh makan balik. Kalau belum cukup sokongan, cari buah yang boleh membantu.');
 if(italian&&owns('d5','p'))return result('Pawn d5 menutup tengah. Bandingkan serangan di sayap dengan keselamatan raja. Periksa pawn lawan yang paling hampir dengan raja kau.');
 if(caro||qgd)return result('Semak tekanan pada d5. Kalau pawn c boleh mencabar pusat di c5, kira pertukaran dahulu. Jika belum selamat, aktifkan buah paling pasif.');
 return result('Apa berubah selepas langkah lawan? Bandingkan dua calon. Pilih satu yang selamatkan raja atau aktifkan buah paling pasif selepas balasan terbaik lawan.');
}

export const starts={
 'rep-italian':['e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 O-O d6','e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 c3 d6 O-O O-O','e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O O-O c3 d6 d4 Bg4 d5 Nb8'],
 'rep-caro':['e4 c6 d4 d5 e5','e4 c6 d4 d5 exd5 cxd5 Bd3','e4 c6 d4 d5 Nc3 dxe4 Nxe4'],
 'rep-qgd':['d4 d5 c4 e6 Nc3 Nf6 Bg5','d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bf4','d4 d5 c4 e6 Nf3 Nf6 Nc3 Be7 Bf4']
};
