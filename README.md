# Masta Chess

Platform belajar chess peribadi: dari budak yang belum reti main sampai rating 1500, lepas tu 1800. Dulu nama dia Perangkap.

Dua cara guna:

- **Satu fail**: buka `masta-chess.html` dalam browser (double-click). Takde install, takde server, jalan offline.
- **Laman web + PWA**: upload folder `dist/web/` ke hosting (contoh Cloudflare Pages). Kat phone, buka link tu dan tekan **Install** (Android/Chrome) atau **Share, Add to Home Screen** (iPhone, Safari). App keluar kat home screen dan jalan tanpa internet.

Kat phone ada tab bar kat bawah, kat laptop ada sidebar kat kiri dengan logo dan Elo kau.

## Page

| Page | Hash | Isi |
| --- | --- | --- |
| Utama | `#utama` | Kali pertama (onboarding): skrin mula (Mula belajar / Log masuk), nama dan tahap, lepas tu ajak simpan progress dalam akaun (Daftar percuma / Nanti dulu). Tetamu yang dah ada progress dapat kad *Simpan progress* (boleh sorok 7 hari). Lepas tu: target harian, langkah seterusnya, line terakhir, repertoire. Pemain yang masih belajar asas dapat skrin ringkas dengan satu butang besar |
| Laluan | `#laluan` | 8 tahap dari kenal piece sampai 1500. Satu butang **Mula** untuk langkah seterusnya |
| Pelajaran asas | `#b-<id>` | 15 pelajaran untuk budak: nama petak, kumpul bintang dengan setiap piece, makan, nilai piece, check, lari dari check, checkmate, stalemate, castling, promote, en passant |
| Opening | `#opening`, `#opening-trap`, `#opening-elak`, `#opening-asas`, `#opening-gm` | Semua line ikut kumpulan, dengan carian dan thumbnail posisi. **Mod fokus** (bawah 1200, `src/core/level.js`): Putih dan Hitam tunjuk opening disyorkan (Italian, London; Caro-Kann, QGD) dan yang pemain dah mula, dengan semua opening lain dalam bahagian *Semua opening* yang boleh dibuka. Mod auto ikut rating puzzle lepas 15 puzzle (sebelum tu ikut jawapan masa mula), atau pemain pilih sendiri (`store.oplv`). Utama pun ringkaskan *Repertoire kau* jadi satu opening Putih, dan satu lawan 1.e4 dan satu lawan 1.d4 untuk Hitam |
| Line | `#l-<id>` | Tiga fasa: **Belajar** (anak panah tunjuk move, kau gerak sendiri, lawan jalan auto), **Cuba** (tanpa anak panah, ada Hint, tak dikira), **Practice** (dari ingatan, dikira). Dua kali bersih = hafal. Fasa ikut turutan: Cuba terbuka lepas Belajar habis, Practice terbuka lepas Cuba sekali (kecuali ujian dan ulangan berjadual). Lepas Practice, butang seterusnya bawa ke line course yang belum dibelajar, dalam fasa yang betul |
| Puzzle | `#puzzle`, `#puzzle-stage`, `#ps-<tema>`, `#pz-<tema>-<level>`, `#rush`, `#puzzle-silap` | 21,316 puzzle dari game sebenar (Lichess, CC0). Enam mod: **Rating** (ikut rating kau), **Stage** (24 tema x 10 level x 10 puzzle, bintang, buka level satu-satu), **Rush** (3 minit, makin susah, 3 nyawa), **Semak** (`#semak`, lihat bawah), **Kira** (`#kira`, lihat bawah), **Silap aku** (posisi dari game kau sendiri di mana kau buat silap, ulang ikut jadual). Matlamat ditunjuk dari awal (contoh: Cari mate dalam 2) |
| Main | `#main` | Lawan 8 bot yang main macam manusia: Adik Danish (400), Kak Mira (700), Pak Mat (900), Cikgu Lim (1100), Abang Rizal (1300), Puan Siti (1500), Coach Arif (1800), Masta Bot (2400). Setiap bot ada gaya, opening dan ayat sendiri. Jam 10 min, 5 min, 3+2. Masta tegur silap. **Hint** tunjuk move terbaik dengan sebab: tujuan move, jawapan lawan yang dijangka, dan threat lawan sekarang |
| 2 pemain | `#duo` | Dua orang main dalam satu phone atau tablet, gilir-gilir. Nama lawan, pilih warna, jam pilihan, papan pusing ikut giliran (boleh tutup), Undo (tanpa jam), ajak seri, menyerah. Takde engine masa main. Game disimpan dalam Game aku dan boleh di-review; "Main lagi" tukar warna |
| Game aku | `#game` | Semua game: lawan bot dan 2 pemain (disimpan sendiri bila habis) dan import 20 game terbaru dari chess.com atau Lichess (username je, API awam). Ketepatan dan bilangan silap setiap game |
| Analisis | `#analisis`, `#g-<id>` | Papan bebas (gerak piece, tampal FEN atau PGN) atau satu game penuh: Masta analisis setiap move (gred, ketepatan ala Lichess), senarai silap kau, 3 move terbaik engine, dan butang **Kenapa?** untuk setiap cadangan. Silap kau automatik jadi puzzle dalam **Silap aku**. Setiap game ada **PGN**: salin atau muat turun fail .pgn untuk dibuka kat chess.com atau Lichess |
| Endgame | `#endgame`, `#e-<id>` | Course 28 posisi dalam 5 level (Mate asas, Pawn, Rook, Piece kecil, Teknik lanjut). Setiap posisi: **Tengok contoh** (line Stockfish penuh, main sendiri atau satu-satu) lepas tu **Cuba sendiri** lawan engine. 3 bintang ikut berapa move berbanding contoh, tolak satu untuk setiap Hint atau Undo. Level terbuka bila separuh level sebelum dah lulus |
| Tetapan | `#profil`, `#tetapan` | Siapa main dalam device ni, nama, catatan Elo, tema, bunyi on/off, backup dan pulih. Dah log masuk: pemain diurus dalam Akaun, pemain lama dalam device yang belum masuk akaun disorok dalam butiran |
| Juara | `#juara`, `#juara-<id>`, `#juara-<id>-teka` | 19 game: Morphy dan semua 18 juara dunia rasmi, satu game setiap juara (Steinitz, Lasker, Capablanca, Alekhine, Euwe, Botvinnik, Smyslov, Tal, Petrosian, Spassky, Fischer, Karpov, Kasparov, Kramnik, Anand, Carlsen, Ding, Gukesh). Percuma: Morphy je. **Tengok**: move demi move, nota BM untuk move penting, Masta terangkan move lain (engine). **Teka move**: kau main sebagai juara dan teka setiap move dia, dapat peratus. Data dalam `src/champions.js` (move disemak python-chess, nota taktik disemak Stockfish) |
| Buku (ditutup buat masa ni) | `#buku` | Tak ada dalam menu dan link `#buku` pergi ke Utama. 5 e-book Masta Chess ikut tahap (Jom Main Catur!, Catur: Dari Kosong ke 1200, Juara Catur di Sekolah, Sistem 3×3 Catur, Think Like a Grandmaster) dan pakej 3 buku. Setiap buku ada link ke bahagian app yang sepadan. Butang Tengok buku, Log masuk dan Buku saya buka laman buku (bukucatur.asyrafdev.workers.dev). Senarai dan harga dalam `src/pages/books.js` |
| Log masuk, Daftar | `#masuk`, `#daftar` | Log masuk atau daftar guna no phone. Masa daftar pilih siapa yang akan main: *Saya sendiri* (dewasa, remaja, budak sekolah yang ada phone sendiri), *Anak saya*, atau *Saya dan anak*. Kalau main sendiri, isi nama dan username dan profil pemain dibuat terus. Daftar perlu tanda setuju dengan Privasi dan terma. No belum daftar: tawar daftar dengan no tu, dan sebaliknya |
| Privasi dan terma | `#privasi` | Data apa disimpan, untuk apa, di mana, keselamatan log masuk, anak-anak, padam data, terma guna, email hubungi |
| Akaun | `#akaun` | Akaun dalam cloud (Supabase). Setiap pemain (diri sendiri atau anak) ada username unik. Tengok progress setiap pemain (rating puzzle, puzzle betul, line hafal, endgame, aktif bila), dan pilih siapa main dalam device ni. Progress setiap pemain disimpan sendiri ke cloud dan boleh sambung kat device lain. Lihat bahagian **Akaun dan cloud** |
| Streak dan lencana | `#lencana` | Streak sekarang dan terbaik, freeze, kalendar 5 minggu (aktif, freeze, dipulihkan, cuti), dan 25 lencana. Kad streak juga keluar kat Utama. Lihat bahagian **Streak, lencana dan ranking kawan** |
| Ranking kawan | `#kawan` | XP minggu ni untuk pemain dan kawan dia je (Isnin hingga Ahad, waktu Malaysia). Kod kawan 8 aksara, jemputan perlu diterima. Tekan username kawan untuk cabar VS. Perlu log masuk |
| VS kawan | `#vs`, `#vs-<id>` | Game live dengan kawan, jam 5, 10 atau 15 minit. Lihat bahagian **VS kawan** |
| Panduan | `#panduan` | Install app, plan ke 1500, checklist, corak, kredit |
| Ranking | `#ranking` | Ranking puzzle: Tertinggi (top 50 ikut rating puzzle) dan Naik minggu ni (top 20, minggu mula Isnin). Semua mula 1000. Masuk lepas 20 puzzle Rating, perlu akaun. Tunjuk username, rating, bilangan puzzle dan tanda Pro je. Sorok diri dalam Tetapan (`store.hideRank`). Rating awal minggu dalam `store.pz.wk`, dihantar dalam summary (`wk`, `up`, `hide`). Fungsi: `supabase/ranking.sql` (`leaderboard`) |
| Masta Pro | `#pro` | Harga launch RM19 (RM39 dicoret, countdown sampai 31 Dis 2026), lepas tu RM39. Sekali bayar, seumur hidup, untuk satu akaun (semua pemain). Kelebihan, banding Percuma dan Pro, scan QR, upload resit, status semakan. Lihat bahagian **Masta Pro** |

**Repertoire**: 297 line, 45 opening. Senarai opening ikut senarai course Openings di chess.com (Dis 2026), tapi semua line dan penerangan ditulis sendiri. Page Opening Putih dan Hitam dipecah ikut bahagian (`SECTIONS` dalam `src/repertoire/index.js`).

- **Putih**: London System (10), Italian Game (8), Ruy Lopez (8), Queen's Gambit (7), Scotch Game (9), Vienna Game (8), English Opening (6), King's Gambit (6), King's Indian Attack (5), Four Knights Game (7), Fried Liver Attack (6), Bishop's Opening (5), Réti Opening (6), Alapin Sicilian (7), Open Sicilian (7), Lawan Caro-Kann (4), Lawan French (6), Lawan Scandinavian (6), Lawan Petrov (5), Lawan Philidor (5), Lawan Alekhine (6), Lawan Pirc (6), Lawan Englund Gambit (6), Lawan Nimzo-Indian (5), Lawan King's Indian (6)
- **Hitam**: Caro-Kann (13), Queen's Gambit Declined (9), Sicilian Defense (10), French Defense (8), King's Indian Defense (7), Scandinavian (7), 1...e5 Open Game (8), Slav Defense (6), Pirc Defense (6), Dutch Defense (5), Petrov Defense (6), Alekhine's Defense (7), Philidor Defense (5), Queen's Gambit Accepted (7), Nimzo-Indian (6), Lawan English dan Réti (6), Ruy Lopez: Steinitz (5), Sideline 1.e4 e5 (5), Anti-Nimzo (5), Sideline 1.d4 d5 (6)

Setiap line repertoire disemak: move sah (validate.mjs), dan setiap move pihak kau disemak dengan Stockfish supaya tiada silap besar (2.f4 dalam King's Gambit dan 1...Nf6 dalam Alekhine memang pilihan opening). Eval dalam nota ikut Stockfish pada depth 20. Setiap opening ada 10 puzzle dari game sebenar (Lichess, ikut OpeningTags).

**Mana satu nak pilih?** Di atas page Opening Putih dan Hitam ada cadangan ikut gaya pemain (contoh Hitam: Caro-Kann + QGD untuk solid, Sicilian + King's Indian untuk agresif) dan jadual banding cepat (gaya, susah, banyak mana nak hafal). Buka mana-mana opening untuk tengok move awal, idea, kelebihan, kelemahan dan sesuai untuk siapa.

**Course 5 level** (macam chess.com): klik opening untuk buka page course `#op-<opening>`. Setiap level ada 3 bintang (jumlah 15) dan level seterusnya terbuka bila level sebelum dapat sekurang-kurangnya 1 bintang:

1. **Kenal**: satu line pendek, idea opening dan rumah setiap piece.
2. **Line utama**: jawapan untuk move lawan yang paling biasa.
3. **Lawan buat lain**: variasi tepi, trap untuk pasang, trap untuk elak.
4. **Lepas opening**: 3 plan middlegame dan 10 puzzle dari game sebenar Lichess yang mula dengan opening tu (`#opz-<opening>`, `src/opening-puzzles.js`, dijana oleh `tools/opening-puzzles.py`).
5. **Ujian**: 5 line rawak dari ingatan, silap dan hint dikira. Lepas lulus, main lawan bot dari opening tu.

Level 1 hingga 3: 1 bintang bila semua line dah dibelajar, 2 bila semua bersih sekali, 3 bila semua hafal. Level ditetapkan dalam `cat.levels` dan plan dalam `cat.plan` dalam setiap fail `src/repertoire/*.js`; logik bintang dalam `src/core/course.js`.

**Baca lawan**: setiap kali lawan jalan (fasa Belajar dan lawan bot), Masta terangkan tujuan move tu dan apa yang dia ugut sekarang, termasuk pawn yang belum dijaga. Boleh tutup dalam Tetapan game. Tak keluar dalam game berjam.

Butang **Practice** drill line dalam opening yang sama ikut giliran rawak sampai semua hafal. Ada juga 57 line lain: trap Putih dan Hitam, cara elak trap, opening asas, game GM. Semua penerangan ditulis sendiri dan disemak dengan Stockfish.

**Engine**: Stockfish 19 lite (WASM, satu thread, NNUE kecil) dari pakej npm `stockfish`. Tak perlu header khas di server. Versi web muat `stockfish-<hash>.js` dan `.wasm` sebelah dia; versi satu fail benam dua-dua sebagai base64 (fail .wasm diberi kepada worker terus, sebab page tanpa origin tak boleh fetch blob). Kekuatan bot ditala dengan Stockfish 19: purata rugi peluang menang setiap move lebih kurang 22% (400), 17% (700), 12% (900), 7% (1100), 4% (1300), 2 hingga 3% (1500), 1% (1800), dinilai dengan Stockfish penuh pada depth 14.

**Masta** (dulu dipanggil cikgu engine): Stockfish nilai setiap move dan beri gred *Terbaik*, *Bagus*, *Kurang tepat*, *Silap* atau *Blunder*, dengan sebab (contoh: "Lawan boleh jawab Qxg4 dan kau hilang bishop", atau "Bagus, tapi Nf3 sedikit lebih kuat").

- Belajar: setiap move dalam line dinilai, termasuk move lawan, dengan eval posisi.
- Drill: kalau move kau bukan line buku, Masta beritahu sama ada ia bagus (tak dikira salah) atau silap, dan tunjuk anak panah.
- Puzzle: move lain yang sama bagus tak dikira salah.
- Main: Masta tegur juga move yang kurang tepat, bukan blunder je, dan tunjuk eval.
- Boleh tutup dengan checkbox "Masta" kalau nak laju.

**Semak bahaya** (`#semak`, tab Semak dalam Puzzle): 10 posisi dari game sebenar setiap pusingan. Tekan piece kau yang dalam bahaya (lawan boleh makan percuma atau dengan piece lebih murah), atau piece lawan yang kau boleh makan untung, atau Takde. Rugi dikira satu langkah dengan move sah sahaja (jadi pin dikira). 400 posisi dalam `src/scan.js`, dijana oleh `tools/scan.py`. Tujuan: bina tabiat semak papan sebelum jalan, sebab bawah 1500 kebanyakan game kalah sebab piece tergantung.

**Kira dalam kepala** (`#kira`, `#kira-<level>`, tab Kira dalam Puzzle): selesaikan puzzle tanpa papan bergerak. Papan kekal pada posisi awal; tekan petak asal lalu petak tuju untuk setiap move, move lawan ditulis je. 4 level: Bayang 1 move (move lawan pertama tak ditunjuk), Kira 2 move, Bayang + kira 2, Kira 3 move. 10 puzzle satu pusingan; dapat 6 untuk buka level seterusnya. Intip tunjuk posisi sebenar sekejap (soalan tu tak dikira betul). Lepas setiap soalan papan main semula seluruh line.

**Laluan belajar** (9 tahap): Kenal papan dan piece, Peraturan main, Mata taktik (puzzle ikut tema), Buka game dengan betul, Main lawan bot, Middlegame dan strategi (semak threat lawan, kawal tengah, castle, baiki piece paling teruk, outpost, open file, rook di rank 7, awas back rank, good bishop dan bad bishop, isolated pawn, passed pawn, tukar piece bila menang material, plan London, plan Caro-Kann), Endgame wajib, Repertoire sendiri, Ke 1500.

**Ulangan berjadual**: Practice bersih = line keluar balik lepas 1, 3, 7, 14, 30, 60 hari. Silap = ulang esok. Puzzle yang salah pun keluar balik ikut jadual. Utama tunjuk kad **Ulang hari ni**.

**Bunyi**: gerak, makan, castle, check, promote, betul, salah, menang, kalah. Dijana dengan Web Audio (takde fail audio). Tutup dalam Profil.

**Backup**: page Profil: Simpan backup (fail JSON) dan Pulihkan backup (untuk profil yang aktif). Guna sebelum tukar phone atau clear data browser. Setiap langkah tanda siap sendiri bila progress cukup (contoh 10 puzzle mate dalam 1, menang lawan bot level 2).

Progress disimpan dalam browser (localStorage). Profil pertama guna key `perangkap.v1` (nama lama dikekalkan supaya progress tak hilang), profil lain `masta.<id>`, senarai profil dalam `masta.profiles`. Clear data browser = progress hilang.

**Animasi**: `data-fx` pada elemen (contoh belon Masta, butang seterusnya, tab fasa) beranimasi sekali bila dia muncul, bukan setiap render (`fx()` dalam `src/core/app.js`). Kalau page render semula masa animasi tengah jalan, animasi sambung guna `--fxd`. `data-once` untuk animasi sekali dalam sesi (bintang baru). Semua animasi mati bila sistem minta kurangkan animasi.

**Versi web dipecah supaya laju**: `index.html` + `app-*.js` (lebih kurang 0.5 MB) dimuat dulu. Data puzzle (`c-*.js`, 2 MB) dimuat bila page Puzzle dibuka, dan Stockfish (`stockfish-*.js` + `stockfish-*.wasm`, lebih kurang 1.9 MB) bila engine mula. Service worker simpan semua fail untuk offline. Versi satu fail (`masta-chess.html`) masih ada semua dalam satu fail.

## Struktur code

    src/
      main.js            titik mula: daftar page, menu, event
      core/
        app.js           router (hash) dan render. Bentuk page diterangkan kat atas fail ni
        pwa.js           service worker dan butang Install
        profile.js       nama pemain dan catatan Elo
        pz.js            data puzzle (dimuat bila perlu), stage, matlamat puzzle
        games.js         game disimpan, analisis penuh, gred dan ketepatan, import chess.com/Lichess, puzzle dari silap sendiri
        explain.js       terangkan move: tujuan, jawapan lawan, line, threat. readMove: baca move lawan
        course.js        course opening 5 level: bintang, kunci, senarai ujian
        sfx.js           bunyi (Web Audio)
        bots.js          bot persona: rating, gaya, plan opening, cara pilih move macam manusia
        board.js         satu papan chessground yang dikongsi semua page
        data.js          line, endgame, kumpulan page Opening (GROUPS)
        store.js         progress dalam localStorage, profil, target harian
        streak.js        peraturan streak, freeze, pemulihan, XP minggu (tiada DOM, diuji dengan check-streak.mjs)
        badges.js        senarai lencana dan syarat
        reward.js        sambung streak dan lencana dengan app: act() bila aktiviti siap, toast
        cloud.js         akaun (Supabase): login no phone, pemain, sync progress ke cloud
        acct.js          butang Log masuk/Daftar dan menu akaun (sidebar, bar atas Utama)
        engine.js        Stockfish 19 lite (WASM dalam Web Worker) dan analisis
        coach.js         Masta: gred move (Terbaik → Blunder) dan sebab dalam BM
        voice.js         suara Masta
        pro.js           Masta Pro: apa yang percuma (FREE), kunci (lockFor), status Pro, hantar resit
        ui.js            icon, papan mini, senarai move, kad Masta
        util.js          helper kecil
      pages/             satu fail satu page: home, path, basics, openings, course, lesson, puzzle, pstages, scan (Semak bahaya), calc (Kira dalam kepala), play, duo (2 pemain), analysis, games, endgame, champs (Belajar dari juara), books (Buku Masta Chess), akaun (Akaun), auth (Log masuk, Daftar, Privasi), guide, profil
      basics.js          pelajaran asas untuk budak (kumpul bintang, peraturan)
      strategy.js        pelajaran middlegame dan strategi (posisi disemak Stockfish)
      scan.js            posisi latihan Semak bahaya (dijana oleh tools/scan.py)
      path.js            laluan belajar: tahap dan langkah
      lessons.js         line trap, GM, elak trap, asas, endgame, panduan
      repertoire/        satu fail satu opening (london.js, caro.js, sicilian.js, ...) + index.js
      puzzles.js         data puzzle (dijana oleh tools/puzzles.py, jangan edit tangan; tak masuk source.zip sebab data yang sama ada dalam chunk c-*.js)
      champions.js       game juara dunia dan nota BM
      puzzle-stages.js   stage puzzle: tema, level, id (dijana oleh tools/puzzles.py)
      opening-puzzles.js 10 puzzle setiap opening untuk Level 4 (dijana oleh tools/opening-puzzles.py)
      app.css            semua style. Warna dan font kat bahagian token paling atas
      index.tpl.html     template HTML
      assets/            logo Masta Chess dan gambar hero (dibenam dalam HTML masa build)
      pwa/               ikon app, service worker, teks lesen
    supabase/schema.sql  table anak, Row Level Security, trigger dan admin_stats untuk Supabase
    supabase/pro.sql     Masta Pro: permintaan, akaun Pro, bucket resit dan QR, fungsi approve
    supabase/funnel.sql  corong ke Pro untuk admin (admin_funnel)
    supabase/ranking.sql harga Pro RM19 dan ranking puzzle (leaderboard)
    supabase/promo.sql   harga launch: RM19 sampai pro_end, lepas tu RM39 (pro_price_now)
    supabase/streak.sql  kod kawan, senarai kawan, ranking mingguan (fungsi friend_*)
    supabase/chess-engine.sql  peraturan chess dalam database (move sah, mate, seri), untuk VS
    supabase/vs.sql      VS kawan: table vs_games, giliran, jam, Realtime (fungsi vs_*)
    supabase/test/       ujian SQL dalam Postgres tempatan (run.sh)

## Akaun dan cloud

**Istilah dalam app** (pengguna cuma nampak tiga ni):

- **Akaun**: log masuk guna no phone, dalam cloud. Satu akaun untuk satu orang atau satu keluarga. Masta Pro ikut akaun.
- **Pemain**: orang yang main. Dalam akaun, setiap pemain ada username (sampai 10). Tanpa akaun, pemain cuma wujud dalam browser tu.
- **Tetapan**: page `#profil` (nama, Elo, tema, bunyi, backup).

Dalam code, simpanan progress dalam browser masih dipanggil *profil* (`PROF` dalam `src/core/store.js`), dan pemain dalam cloud ialah row dalam table `kids`. Profil yang dipautkan ada `{ kid, user, owner }`.

**Aliran log masuk**: akaun ada seorang pemain je, app terus main sebagai dia dan buka Utama. Ramai pemain: pilih dalam Akaun. Daftar untuk diri sendiri: progress dalam browser dibawa masuk ke akaun, terus ke Utama. Daftar untuk anak: ke Akaun untuk tambah anak.

Tanpa login, app jalan macam biasa: progress dalam browser je. Bila log masuk kat `#akaun`, progress setiap pemain juga disimpan ke Supabase.

- **Butang akaun**: kat sidebar (desktop) dan bar atas Utama (phone dan desktop). Belum masuk: **Log masuk** dan **Daftar**. Dah masuk: butang akaun dengan menu (tukar anak, Akaun, Profil, Privasi, **Log keluar**). Kod dalam `src/core/acct.js`, page dalam `src/pages/auth.js`.
- **Log keluar**: simpan progress dulu, lepas tu buang profil anak akaun tu dari device (progress selamat dalam cloud). Takde internet dan ada progress belum disimpan: tanya dulu.
- **Padam akaun**: dalam `#akaun`, panggil fungsi `delete_my_account()` (padam akaun dan semua pemain dalam cloud). Progress dalam device kekal sebagai profil biasa.
- **Login**: no phone je (tanpa PIN atau SMS). No phone ditukar jadi email dalaman `60123456789@masta-chess.pages.dev` dan password dijana dari no tu, dalam `src/core/cloud.js`. Sesiapa yang tahu no phone boleh masuk akaun tu, jadi untuk lebih selamat nanti tambah PIN atau SMS OTP.
- **Pemain**: table `kids` (lihat `supabase/schema.sql`): username unik (huruf kecil, nombor, `_`, 3 hingga 20), `summary` (ringkasan untuk pemilik akaun), `is_self` (pemain ni pemilik akaun sendiri, bukan anak; `supabase/players.sql`), `data` (semua progress), `data_at` (masa server bila progress berubah). Row Level Security: akaun cuma nampak pemain sendiri. Had 10 pemain satu akaun.
- **Sync**: setiap `save()` dalam `store.js` tandakan ada perubahan; progress dihantar 5 saat lepas tu (paling lambat 30 saat), dan terus bila app ditutup. Bila app dibuka, kalau device lain dah hantar progress lebih baru, app ambil dan muat semula. Kalau dua-dua device ada perubahan, yang lebih banyak latihan menang.
- **Setup project Supabase baru**: run `supabase/schema.sql` dalam SQL Editor, tutup **Confirm email** (Authentication → Sign In / Providers), lepas tu tukar `SB_URL` dan `SB_KEY` (publishable key) dalam `src/core/cloud.js`.
- **Hubungi** (page Privasi dan Log masuk): `CONTACT` dalam `src/pages/auth.js`.
- **Admin**: buka `#admin` (tak ada dalam menu) dan log masuk dengan akaun admin. Tab *Ringkasan*: jumlah akaun, pemain, pemain aktif, carta 30 hari, ciri yang diguna, rating, dan link group komuniti. Tab *Pengguna*: senarai akaun (no phone, nama, bila daftar, log masuk terakhir, butang WhatsApp) dengan pemain masing-masing (nama, username, sendiri atau anak, rating, puzzle, line, aktif terakhir), carian dan muat turun CSV. Tiada cara jadi admin dari app: tambah admin dalam SQL Editor, `insert into public.admins(uid) select id from auth.users where email = '<emel>';` (`supabase/admin.sql`, `supabase/admin-users.sql`, `supabase/players.sql`).
- **Pelawat**: Cloudflare Web Analytics (tanpa cookie) untuk masta-chess.pages.dev, dihidupkan dalam setting Pages project.
- **Free plan**: project Supabase percuma akan pause kalau tak ada langsung aktiviti seminggu. Kalau jadi, buka dashboard dan tekan Restore.

## Masta Pro

Asas Masta Chess percuma. **Masta Pro** (sekali bayar, seumur hidup). Harga launch RM19 sampai 31 Dis 2026, 11:59 malam, lepas tu naik sendiri ke RM39. Setting dalam Supabase `settings`: `pro_price` (harga launch), `pro_full` (harga biasa), `pro_end` (bila tamat); harga semasa dari `pro_price_now()` (`supabase/promo.sql`). App tunjuk RM39 dicoret dan countdown (`promo`, `priceHtml`, `promoBar` dalam `src/core/pro.js`). Akaun yang bayar harga lama kekal Pro buka semua latihan untuk semua pemain dalam satu akaun.

- **Apa yang percuma**: `FREE` dalam `src/core/pro.js`. Sekarang: 20 puzzle sehari, 4 opening disyorkan (Italian, London, Caro-Kann, QGD) dengan opening asas, trap dan elak trap, bot sampai 1100, endgame level 1, stage puzzle level 1 hingga 3, Kira level 1, 2 pelajaran strategi, 1 game juara. Pelajaran asas untuk budak, Semak bahaya, 2 pemain, papan analisis dan akaun cloud semua percuma.
- **Kunci**: `lockFor(hash)` dalam `src/core/pro.js`. Router (`setGate` dalam `src/core/app.js`) tunjuk page kunci (`lockPage`, `src/pages/pro.js`) bila pemain buka benda Pro tanpa Pro. Senarai (opening, bot, endgame, stage, juara, Kira, tab puzzle) tunjuk tanda **PRO**.
- **Bayar**: page `#pro`. Pengguna kena log masuk, scan QR, bayar, upload resit (gambar dikecilkan dulu dalam browser). Resit masuk bucket private `receipts/<uid>/`, dan `pro_request()` daftar permintaan.
- **Approve**: `#admin`, tab **Pro**. Tengok resit, Approve atau Tolak (dengan sebab yang pengguna nampak). Upload QR bayaran dan nota bayaran (contoh nama penerima). Bagi Pro terus atau tarik balik guna no phone.
- **Corong**: `#admin`, Ringkasan, panel *Corong ke Pro* (30 hari, 7 hari atau semua): daftar, ada pemain, berlatih, datang balik, jumpa ciri Pro, buka page Pro, hantar resit, jadi Pro. Kira ikut akaun, terkumpul, langkah paling ramai tercicir ditanda. App rekod tarikh pertama jumpa kunci dan buka page Pro dalam `store.funnel` (`markFunnel` dalam `src/core/pro.js`), ikut sync ke Supabase. Fungsi: `supabase/funnel.sql` (`admin_funnel`).
- **Status dalam app**: `my_pro()` disemak bila app dibuka (sekali sehari kalau dah Pro) dan disimpan dalam `masta.pro`, jadi Pro jalan tanpa internet.
- **Setup Supabase**: run `supabase/pro.sql` dalam SQL Editor (lepas `schema.sql` dan `admin.sql`). Ia buat table `pro_requests` dan `pro_users`, bucket `receipts` (private) dan `masta-public` (QR), policy storage, dan kemas kini `public_settings()`.
- **Kunci dalam app boleh dielak oleh orang yang pandai ubah code** (app ni GPL dan jalan offline). Yang betul-betul dikawal server ialah status Pro dan resit.

## Supabase jangan pause

Project Supabase percuma pause kalau seminggu takde aktiviti. Dua benda jaga dia:

- App panggil `public_settings()` setiap kali dibuka (paling kerap sekali setiap 6 jam), dan semua progress pemain yang log masuk (rating puzzle, game, line, endgame) dihantar ke table `kids` beberapa saat lepas setiap latihan.
- `keepalive/`: Cloudflare Worker yang panggil Supabase sekali sehari (cron). Deploy: `cd keepalive && npx wrangler deploy`. Buka URL worker tu untuk semak: `ok 200` bermaksud Supabase jalan.

## Istilah catur

Istilah catur yang pemain Malaysia biasa guna dalam English kekal English: good bishop, bad bishop, isolated pawn, doubled pawn, open file, semi-open, rank 7, back rank, bishop pair, pawn chain, pawn majority, sacrifice, fork, pin, skewer, discovered attack, hanging piece, trapped piece, deflection, attraction, intermezzo, quiet move, key square, opposition, square of the pawn, rook pawn, outside passed pawn, Lucena bridge, opposite-colour bishop. Ayat dan penerangan dalam BM. Nama piece dalam English (king, queen, rook, bishop, knight, pawn); nama BM (Raja, Menteri, Tir, Gajah, Kuda, Bidak) cuma sebagai subtajuk dalam pelajaran asas untuk budak. Jangan terjemah literal (contoh "bishop jahat", "fail terbuka", "korban").

## Streak, lencana dan ranking kawan

Spec penuh: dokumen *Spec streak dan ganjaran Masta Chess*. Ringkasan apa yang app buat:

- **Hari** ikut waktu Malaysia (UTC+8), walaupun phone diset ke zon lain. Masa phone digunakan (app jalan offline), tapi kalau jam diundur ke belakang, streak tak berubah.
- **Misi harian** = 1 unit: 1 line drill, 1 pelajaran asas, 1 endgame lulus, 1 game lawan bot (16 ply ke atas), atau setiap 3 puzzle baru yang betul tanpa silap (puzzle yang pernah betul tak dikira). Streak naik 1 sehari.
- **Freeze**: maksimum 2, mula dengan 1, dapat 1 setiap kali streak melepasi 7, 14, 21... Dipakai sendiri untuk hari yang terlepas.
- **Pemulihan**: terlepas tepat satu hari tanpa freeze, esoknya siapkan 2 unit dan streak sambung (streak lama + 1). Sekali dalam 30 hari.
- **Cuti** (`sk.pause`): enjin dah sokong julat tarikh cuti yang tak guna freeze, tapi belum ada skrin untuk parent set.
- **XP minggu**: line/pelajaran/endgame 20 (ulang 5), puzzle baru betul 6 (baru tapi silap 2), game 10 + menang 5, bonus misi 10 sehari. Had 300 XP sehari.
- **Lencana**: `src/core/badges.js`. Diberi sekali je, tak ditarik balik. Masa mula guna versi ni, streak lama (dari `store.days`) disambung dan lencana yang dah layak diberi senyap-senyap.
- **Data**: `store.sk` (streak) dan `store.badges`, ikut sync cloud macam progress lain. `summary.sk` (streak, `until`, XP minggu ni dan minggu lepas) dibaca server untuk ranking.
- **Ranking kawan**: `supabase/streak.sql`. Jadi kawan guna kod (tiada carian nama, tiada chat), dua-dua pihak mesti setuju. Ranking tunjuk username (bukan nama), XP minggu dan streak. Parent boleh sorok pemain dari ranking dalam `#akaun`. Susunan: XP, lepas tu siapa capai dulu, lepas tu username. XP dari app dihadkan 2100 seminggu di server.
- **Had**: semua kiraan dalam app (macam progress lain), jadi orang yang pandai ubah localStorage boleh tipu XP sendiri. Kalau dua device main hari yang sama tanpa internet, sync ambil satu je (yang lebih banyak latihan), sama macam progress lain.
- **Setup**: run `supabase/streak.sql` dalam SQL Editor (lepas `schema.sql` dan `players.sql`) **sebelum** deploy app versi ni. Kalau belum, Utama dan lencana tetap jalan, page Akaun tetap keluar (tanpa butang ranking), cuma `#kawan` tunjuk ralat.

## VS kawan

- **Siapa boleh main**: cuma kawan (status accepted dalam `friendships`, dua-dua setuju guna kod). Cabar dari `#vs` atau tekan username kawan dalam `#kawan`. Tiada carian nama, tiada chat: emoji siap ada je (`up` 👍, `wow` 😮, `gg` GG). Parent tutup VS dalam `#akaun` (`kids.vs_on`): cabaran dan game yang belum habis dibatalkan. Buang kawan pun batalkan game dengan dia.
- **Server yang kawal**: `supabase/vs.sql`. App cuma hantar move UCI (`vs_move`); server semak giliran, ply, dan move sah guna `supabase/chess-engine.sql` (peraturan sama dengan chess.js: castling, en passant, promote, mate, stalemate, piece tak cukup, ulang 3 kali, 50 move). Jam dikira dengan masa server.
- **Jam dan santai**: jam 5, 10 atau 15 minit seorang, tanpa tambahan masa. Page game hantar ping setiap 10 saat (`vs_get` dengan `here`). Kalau pihak yang giliran takde ping 30 saat, game jadi santai: jam berhenti (masa dia dikira sampai ping terakhir). Dua-dua buka game semula: live balik. Masa habis = kalah, seri kalau lawan tinggal king je. Santai tanpa move 7 hari: pihak yang giliran kalah. Cabaran luput lepas 3 hari. Batal tanpa keputusan sebelum dua-dua jalan.
- **Realtime**: `src/core/live.js` (WebSocket Phoenix, tanpa library) dengar perubahan `vs_games` (RLS: parent baca game anak sendiri). Kalau Realtime tak bersambung, page game tanya server setiap 3 saat (biasa 10 saat). Luar page VS, app semak `vs_list` setiap minit untuk notis "cabar kau" dan "giliran kau", nombor kat menu, dan kad kat Utama.
- **Lepas game**: game disimpan dalam Game aku (`src: 'vs'`), dan kira untuk streak macam game lawan bot (16 ply ke atas). Butang Analisis: Pro buka review penuh, percuma buka papan analisis Stockfish.
- **Ujian**: `sh supabase/test/run.sh` (termasuk `vs-test.sql`), lepas tu `PGDATABASE=masta_test node supabase/test/engine-test.mjs 1500` (banding enjin dengan chess.js).
- **Setup**: run `supabase/chess-engine.sql` lepas tu `supabase/vs.sql` dalam SQL Editor (lepas `streak.sql`) **sebelum** deploy app versi ni. Realtime: `vs.sql` tambah `vs_games` ke publication `supabase_realtime`.

## Cara tambah benda

- **Line baru**: tambah dalam fail opening dalam `src/repertoire/` atau dalam `src/lessons.js` (format PGN ringkas, `{komen}` lepas move). Line terus muncul dalam page Opening.
- **Opening baru**: salin mana-mana fail dalam `src/repertoire/`, tukar `cat` dan line, lepas tu import dalam `src/repertoire/index.js` dan masukkan dalam `WHITE` atau `BLACK`. Isi juga `cat.info` (moves, vs, style, level 1-3, theory 1-3, pick, idea, pros, cons, fit, nick kalau nama panjang, dan extra: true untuk opening tambahan Hitam) supaya info dan jadual banding keluar. Bahagian dalam page ikut `vs`: Putih tanpa `vs` masuk 'Opening kau', dengan `vs` masuk 'Jawapan lawan pertahanan Hitam'. Tambah juga tag Lichess dalam `tools/opening-puzzles.py` untuk 10 puzzle opening tu. Cadangan "Mana satu nak pilih?" ada dalam `PICKS` dalam fail yang sama. Page Opening, Utama dan Practice terus kenal opening tu.
- **Pelajaran asas baru**: tambah dalam `BASICS` (`src/basics.js`). Jenis peringkat: `tap` (tekan petak), `stars` (kumpul bintang dengan satu piece), `goal` (posisi sebenar dengan matlamat: check, mate, castle, ...). Lepas tu letak id dia dalam `TAHAP` (`src/path.js`).
- **Langkah laluan baru**: tambah dalam `TAHAP` (`src/path.js`). Guna pembantu `pz()` (puzzle ikut tema), `bot()`, `eg()`, `ids()`, `rep()`, atau tulis `{ id, name, desc, total, count(), go() }` sendiri.
- **Bot baru**: tambah satu objek dalam `BOTS` (`src/core/bots.js`): rating, kedalaman, `temp` (makin tinggi makin rawak), `blunder` (peluang silap besar), `likes` (suka makan, check, main senyap), `plan` opening, dan ayat dia.
- **Puzzle lebih banyak atau tukar pilihan**: letak `data/lichess_db_puzzle.csv.zst` (dari database.lichess.org), `pip install zstandard`, lepas tu `python3 tools/puzzles-scan.py` dan `python3 tools/puzzles.py`. Puzzle lama kekal supaya progress tak hilang.
- **Endgame baru**: tambah posisi dalam `tools/endgames.json`, jalankan `python3 tools/endgames.py check` (Stockfish kata menang atau seri?) dan `python3 tools/endgames.py demo` (line contoh dan par), lepas tu tambah dalam `ENDGAMES` (`src/lessons.js`) dengan `lv`, `name`, `tips`, `demo` dan `par`.
- **Pelajaran strategi baru**: tambah dalam `src/strategy.js` (goal `move` dengan senarai `ok`, atau `tap` atas posisi). Semak move tema dengan Stockfish dulu.
- **Page baru**: buat fail dalam `src/pages/` ikut bentuk dalam `src/core/app.js`, import dan `register()` dalam `src/main.js`, dan tambah satu baris dalam `NAV` kalau nak ia ada dalam menu.
- **Tukar warna atau font**: edit token kat atas `src/app.css`. Ada dua set: `:root` (tema Malam, navy dan emas ikut logo) dan `html[data-theme="light"]` (tema Siang). Pemain tukar tema dalam Profil (disimpan dalam `masta.theme` untuk device tu).

Lepas edit:

    npm install
    node validate.mjs   # check semua move sah dan mate betul-betul mate
    node check-basics.mjs  # check pelajaran asas: bintang boleh dikutip, posisi sah, ada jawapan
    node check-streak.mjs  # check streak, freeze, pemulihan, XP dan lencana (npm test)
    sh supabase/test/run.sh  # check fail SQL dalam Postgres tempatan (perlu psql, createdb; set PGHOST dan lain-lain)
    node build.mjs      # hasil: dist/masta-chess.html (salin ke masta-chess.html) dan dist/web/ (PWA)

Upload versi web ke Cloudflare Pages:

    npx wrangler pages deploy dist/web --project-name masta-chess

## Kredit

chess.js (BSD), chessground (GPL-3.0), Stockfish 19 lite melalui stockfish.js (GPL-3.0), piece set cburnett (GPL-2.0+, king dan bishop diubah suai tanpa salib), font Poppins (SIL OFL 1.1), puzzle dari database.lichess.org (CC0).
