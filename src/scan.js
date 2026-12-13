// Latihan Semak bahaya: posisi dari puzzle Lichess (CC0), dijana oleh tools/scan.py. Jangan edit tangan.
// Format: mod|FEN|jawapan (petak sasaran + petak penyerang, contoh "e5f3")|id puzzle Lichess
//   mod d = piece kau yang dalam bahaya, mod c = piece lawan yang kau boleh makan untung.
export const SCAN = `c|r3k3/1b3p2/p2ppq1Q/2p2P2/Pp2P3/1B1PN3/1PP1n1PK/R4R2 b q -|b2f6|b1oiF
c|6rk/p7/8/4p1qp/5p2/1P3PrP/P1R1Q1P1/6RK b - -||rU62H
c|bn3rk1/7p/2q1p3/6B1/Np4Q1/1BP3P1/1P3P1P/4K2R b K -|h1c6|wf3kq
c|1k1r4/pp3p2/2p5/q2pPQR1/2nP4/6P1/PP1N1P2/3K4 b - -|a2a5 b2c4 d2c4|OXkn2
c|1r1q1r1k/4n1b1/1p2Q2p/1P4N1/1pP5/3P2P1/5Pb1/1R2K2R w K -|b4b1|7d0i4
c|r4rk1/pp2Bppp/2p1p3/1q1nN3/7P/3P3R/PPP1QPP1/1K1R4 b - -|e7d5|wLfQk
c|1r1r2k1/2R2pp1/p6p/1p6/1P6/PQRp4/4qP1P/6K1 w - -|f7c7|HoiAa
d|6k1/1p1R1ppp/2r1p3/8/1R2N3/7P/r4PP1/5K2 b - -|b7d7|0CL4I
d|r3r1k1/2q3pp/p1p2P2/1p1p4/5Q2/7P/PP2RPP1/4R1K1 b - -|c7f4|d8W91
c|2r1r2k/2q1R1p1/3b3p/p7/Pp1p2Q1/1B1P3P/1PP2PP1/6K1 w - -|c7e7 d4g4|gXXQK
d|6rk/p4p1p/5Rr1/1q6/8/P3PQ2/1P3PPP/5RK1 b - -|f7f6|64cgI
d|r5k1/5ppp/3qp3/P1Np4/1Q1Pn3/nP2PNP1/5PP1/R4K2 b - -|a3b4|V9xul
d|1rr1qk2/Q7/p4pp1/6Np/P6P/3P2P1/2P3PK/8 w - -|a4e8 c2c8 g5f6|zeHiG
d|5b1k/p2nr2p/P4p2/1Bppq2Q/Pp5N/2p3P1/6PP/5RK1 w - -|h5e5|unxuC
d|4r1k1/1p1b1p1p/p2p1qp1/2pP4/2P2r2/2PBQNK1/P5PP/4R3 w - -|c3f6 e3e8|gs7LN
d|r4rk1/p4ppp/2Q1p3/2b5/2P5/7n/PP1PB1PP/R1B3RK b - -|c5c6 h3g2|Wq2YT
d|5k1r/p2n4/1p1qp3/1Q1p2p1/P2P2Pr/2P2N2/1P3PK1/4R2R b - -|g5f3 h4f3|sn2El
c|rnb2rk1/4ppbp/p2p2p1/1PpP3n/RqN2B2/2N1P2P/1PP2PP1/3QKB1R b K -|b5a6|xG8Zt
d|6k1/pp4p1/2nr1qB1/n4P2/P1p5/2P1p2Q/2P4P/3R3K w - -|c3f6 d1d6|e3B3X
c|3qk3/3p4/2b1ppr1/1pB1n3/4P2Q/3B1P2/1PP3P1/R5K1 b - -|f3e5|NTU6K
c|2N5/1p3R2/p1k2p2/4bP2/K1P5/1P6/P5r1/8 b - -|a2g2|lkPYt
c|r3qrk1/1bpnb1p1/pp2NnQp/3pB3/3P3P/2PBP3/PP3PP1/R3K2R w KQ -|c7e6 f8e6 g7e6|hJzfn
c|5nk1/pp3p1p/2pp2pb/5b2/2PP1QnP/BPN3PK/P4PBN/8 b - -|f4h6|2yHPK
c|2r5/2r3k1/3Q2p1/4pq2/3p4/8/PPP2P2/1K4RR b - -|c2c7 f2f5|IsAkX
c|4k3/4P3/p2p1p2/5Np1/4r1P1/8/P5PP/6K1 w - -|d6f5|k1cqq
d|r1bq1rk1/5ppp/p2bpn2/3p2B1/8/2NB2Q1/PPP2PPP/R4RK1 w - -|g3d6|vKBBr
c|4r2k/pb4pp/3QB3/1p3pN1/8/7P/PPq3P1/3R3K b - -|b2c2 g2b7|1pHhF
c|r7/p4pkp/b5p1/p1NPq3/8/8/PPQ2PK1/3R4 w - -|a6c5|qGXc5
c|4r1k1/6p1/2Q2p1p/P1Pp2q1/1P6/2n2rP1/7P/5RK1 w - -|e8c6 f3f1|7ewMw
c|8/p6k/1p1P2p1/8/1P4qp/P4QN1/5PK1/8 b - -|g3h4|xD5Io
c|r6r/1p2nppp/pk1Np3/3p4/P7/5P1P/1P3P2/R1R3K1 w - -|f7d6|ngRL3
c|5rk1/p1p2pp1/1p1p3B/3P1P2/6Q1/5P2/PPP1r2P/R3qBK1 b - -|a1e1 c2e2|mfM4p
d|r4rk1/1p4pp/5q2/pp1P4/2P1NP2/P2nP1P1/3KQ3/R6R b - -|b5c4 d3e2 f6e4|hne3i
d|r2q1rk1/1b1p1pp1/p6p/1p1Pn3/1b2N3/3Q4/PPB2PPP/R1B2RK1 w - -|d3e5|RYYNH
d|r4qk1/pbppn2p/1p2prpQ/6N1/3P4/2P5/PP1N1PPP/R3K2R w KQ -|f2f6 g2b7 h6f8|KuDs5
c|4r1k1/p2Q1ppp/2p5/8/4q3/2P4P/P5P1/5R1K w - -|a7d7 f7d7|eeuhf
d|4rr2/2pb3k/p1np2pp/1p1B3N/5P2/2P1R2P/P5P1/4R1K1 w - -|h5g6|xvRyB
d|r4r2/ppn2k1p/2p1pp2/2b5/4P1N1/P2R2P1/1P3PB1/5RK1 w - -||szIyj
d|8/2p2ppk/pp2p1np/4P3/1q1rR3/1BN2Q2/P4PPP/6K1 b - -|f7f3|bHWpH
d|8/4npkp/p4qp1/1ppBp2P/2P1P3/5Q2/PP3PP1/6K1 w - -||Wz2zI
c|4r1k1/1R4p1/p4p1p/5P2/8/Pb2r1PP/6BK/5R2 w - -||zoXEF
c|r1bqk2r/ppppnpp1/7p/3P4/1n1QP3/5N2/P1P2PPP/R1B1KB1R b KQkq -|c2b4|3a5N5
c|5k2/2p2p2/8/pp3pKB/b2B4/r1P4P/5PP1/8 w - -|f5g5|72FeN
d|6R1/kp3p2/1b2p1p1/7p/2Q1P3/5R2/P5KP/q7 b - -|f7f3|TFdtq
c|5r1k/6pp/3p1q2/2p5/r7/3Q3P/3N1PP1/2R1R1K1 b - -|f2f6|baXUa
d|8/pppr2bk/2n1N1p1/2P1P2p/2KP4/5r2/PP6/4R1R1 w - -||3YE1S
c|2kr1b1r/ppp3pp/8/4RpB1/PPbq4/2N5/5PPP/R2Q2K1 w - -|d8g5 f5e5|zJXQP
d|k4r2/1pQ4p/2R2q2/1N2p3/4P3/1B4p1/PP3PPP/3R2K1 b - -|f6c6 g3h2 h7c7|sYnym
c|rnb3k1/ppp2pp1/5q2/3p2NQ/3P1b1P/2N1r3/PPP2KP1/R6R w - -|d5c3|3DADE
c|4r1k1/5p2/2R1b1pp/Q2B4/1P6/pr4P1/q3PP1P/2R3K1 b - -|e2a2|yXjDA
c|8/1k3p2/5P1p/1p4p1/3n4/R1Pr2BP/3r2PK/R7 b - -||eMe18
c|r1b1qr1k/6R1/3p3P/2np1p2/p1PPpP2/7P/1P4Q1/qNKR1B2 w - -|c5d4 d5c4|a4SVi
d|5rk1/2p2ppp/2pp4/p7/3P1Pr1/P3Q2q/1PN2P1P/R3R2K b - -|h3e3|PPAI7
d|r4rk1/2pn1pp1/b6p/p2P1q2/1b2NN2/3Q2P1/1P3P1P/1B2RRK1 w - -|d3a6 e1b4|UrNdW
c|7r/p3Q3/1p3np1/2p3k1/3q4/5PK1/PP4P1/4R3 w - -|a7e7|td4gF
d|4r1k1/2r3pN/2p3Bp/1p6/3n4/1P5P/2P3P1/4R1K1 w - -|e1e8|950hH
d|r2q1rk1/p1p2pp1/b1p1P2p/3p4/1bP2p2/1P1P1N1P/P3QPP1/RN2R1K1 w - -|e1b4|84L92
d|r2qkb1r/pp2pppp/3p4/2p1N3/2BnP3/2NP4/PPP2P2/R1Bb1RK1 w kq -|c2d4 e5d6|ohLO2
c|r3k2r/2qb1ppp/p3p2n/3pP1B1/PQpP2P1/2P2N2/5P1P/1R3RK1 w kq -||16Wih
d|8/2P1n3/p3pk1P/2r2p2/7p/2P5/P7/6RK w - -|c3c5 c7c5|r7K2z
d|1k4r1/2qbp3/3p3R/p2P4/1p6/3BQ3/PP1r3P/1K3R2 b - -|d2e3 e7e3|IM2Tu
d|2krr3/ppp2Qpp/2n5/8/3P2n1/2P1B3/P4P1P/3R1K2 b - -|g7f7|51Erm
c|2r1r1k1/pR3ppp/1p6/1Pb5/2B5/2P1P2P/6P1/5RK1 b - -|e3e8|0Q1bE
c|4rqk1/p5p1/2p4p/4R2P/1n1PN3/nP1Q1B2/PK6/8 w - -|a3b2|pFFWn
c|r2qkb1r/ppp2pp1/5nnp/4P3/3N2b1/1B6/PPP3PP/RNB1QRK1 b kq -|d4d8|BzQ7e
c|1Q2q3/3k4/3pr1pN/3p3p/8/2P2p1P/PP3PPK/8 w - -|f3g2|seipp
c|6k1/p4pp1/5b2/1p1pP2p/1P6/P3PPKP/4r1P1/1N1R4 b - -|e3e2 e5f6|xYB1S
c|4r1k1/2R2p2/2R2Q1p/p7/3Pb1PP/1P2P1K1/P4P2/4q3 b - -|c6e4|yicgl
d|8/8/p1pB4/P2p3p/1PbkpP1P/8/3K4/8 w - -||96rn0
d|5k2/p4Pp1/7p/3p4/4q3/1P4BP/P1rp2PK/b4R2 w - -|a2c2|2J4Lm
d|2kr2nr/p1p2ppp/1p2p3/2b5/1P6/P2B1b1P/2P2PP1/R1BR2K1 w - -|d1f3|0I8cH
d|5r1k/1p3p2/1p2nN1p/pP2N3/P5R1/7P/4rPP1/6K1 w - -|e5e2|2skKG
d|r4r2/pp1Q1N1k/n1p3pp/2bp4/8/2P5/P2KN1PP/7q w - -|g2h1 h2h1|BzOR4
c|5r1k/pp1Q2pp/2p5/2b4B/2P1p3/1PB2R2/P3q1PP/5R1K b - -|a2e2 f3e4|rO4Io
c|r1b2rk1/p6p/3p1b2/1Pp5/P3pPq1/1P2B3/3QNK2/3R1R2 w - -|d6d2|w99dc
d|7r/1pk1nQ2/p1p2p2/4pP2/1P1qP3/3B2K1/P2R2P1/3R4 b - -|e7f7 f6f7|yR8O6
c|r3k2r/pp1b1ppp/2n5/1B1p4/3Nn3/PP2P3/1B2KPPP/R6R b kq -||ufuTT
d|2r2nk1/6p1/1pb1p2p/p3PB2/P4q2/1Q3P2/6PP/5R1K w - -|e5f4 f5f4|18YCB
d|8/kp1r2p1/pq2ppp1/P1Pr4/5P2/6P1/2R4P/2R3K1 w - -|a5b6|4s3E7
c|2b2rk1/1p4p1/p3n3/3N2Q1/P3P3/1P3P2/2P2K2/7R b - -|g5e6|6a7sI
d|1r6/p3Rp2/3p1kp1/2p4p/6b1/1B3N2/P4K2/8 w - -|e7f6|ZMvCa
c|2rr2k1/5ppp/2P5/1p1Pp1q1/1N3n2/4QPP1/P6P/2RR2K1 b - -||07wpy
c|6k1/7p/1Qb3p1/Pp6/1PpN4/2P1q2P/2B3P1/5R1K b - -|c3e3 h3e3|ufYig
c|2b2rk1/6b1/p1Bp4/3Pp1Qp/2P1P3/6N1/1r3qPK/R3R3 w - -|h5g5|xeJRc
c|4Rbk1/1pq2pp1/p6p/1b1p1N2/8/P1P2N1P/1PQn1PP1/6K1 b - -|e8b5|vRB11
c|r3k2r/2qp1pp1/p1b1p3/1p1nP1p1/3bNP1Q/3B4/PPP3PP/R3R2K w kq -|g5h4 h8h4|YZVki
d|4kr2/pp2q3/2p4p/3pQ3/8/8/PP4PP/5R1K w - -|e5e7|3tJuS
d|r1b4r/1p2bk1p/1q1p1np1/p3p1B1/4P2Q/P1NP1P2/1PP2P1P/R2K1R2 w - -|b2b6|uMPaj
d|4b1k1/pp3ppp/2pK4/8/5P2/P5P1/6BP/8 w - -||8DPx6
d|r2qr1k1/pp3p2/2n1p2Q/3p2N1/3P1bnP/2P4R/PP3PP1/RN2K3 w Q -|h6g4|i8ynq
d|3k3r/2r3pp/p2Bp3/1q1pp3/8/8/2Q2PPP/6K1 w - -|c2c7|dAnfO
d|1N6/4p3/4k1p1/p6p/P2R4/1PPr4/2K2P2/8 b - -|d3d4|1Norv
c|k7/pp2Qp1p/2p1b1p1/8/q5P1/P2r3P/1PP3B1/1RK1R3 b - -||azzEI
d|2rqkb1r/1Q3ppp/1Nb5/p3p3/3pn3/P7/1P1PBPPP/R1B1K2R w KQk -|b7c6|ys6F3
c|5rk1/6p1/8/2pp2Q1/6P1/pP2P1K1/P4r1P/8 b - -|a2f2|kwobf
c|r1bqr1k1/ppp3p1/4p1P1/3pn2Q/3n1P2/2N5/PPP2P1P/R3K2R w KQ -|e5h5|yOAXp
d|3rr1k1/1p2q1p1/p1p3p1/2Pp1p2/1Q5n/4P2P/PP2BPP1/2R1R1K1 w - -||yNppt
c|4r3/2QR1pk1/5bp1/8/4n1P1/8/1P4PK/8 b - -|b2f6|ykcOo
c|rnb1k2r/1p1p1pp1/pq3b1p/4P3/3NP3/2N5/PPPQ2PP/2KR1B1R b kq -|e5f6|1YTgh
c|8/1q1p1pbk/3Qp2p/1pPb4/8/6RP/1R3P2/6K1 b - -|b2g7|pvohZ
d|4q2r/k4pp1/p2r3p/8/3Pp3/1Q6/PP3PPP/2R3K1 w - -|d4d6|OTiU1
d|5rk1/pb5p/6q1/8/3Q4/1P2p3/P1P3P1/4RBK1 b - -|a7d4 e3d4|qqTCu
d|2r3k1/p1qb1ppp/2nr4/4N3/BPQ5/P3P3/5PPP/R4RK1 b - -|f7e5|LWUiI
d|1rkqR3/5Q1N/p1pp4/3n4/5P2/2P5/P5PP/7K b - -|d8e8|7q60W
c|5rk1/pp3pp1/2p5/4PP2/2P1p1Q1/1P5P/P4qP1/3R3K b - -|a2f2|XqHv6
d|6k1/6p1/p4rpp/2pP4/1pq5/7P/P4PP1/3RQ1K1 w - -|a2c4|5iNgM
c|4r3/p1pk4/1p2Rp2/5P2/PPP1K3/8/8/8 w - -||gjESG
c|4r1k1/pp1n1ppp/2N5/3p4/3P4/6Pq/PPPQ1P1P/4R1K1 b - -|c6b7|akLS9
d|R7/2pk1p1r/3p1BnP/2nPp1P1/4r3/4R3/1K6/8 w - -|e3e4|Xe7gE
d|6k1/p1p2ppp/2b5/7q/Q1Pr4/P6P/5PP1/4R1K1 w - -|a4c6|1T8OZ
c|2kr3r/p1p4p/1pP1p3/4qp2/Q7/7P/PP2B1P1/4K2R w K -|a7a4|kIxyx
c|rnbqk2r/pp2Pp1p/6p1/8/2B5/2p2Q2/PP3PPP/2R1K1NR b Kkq -|b2c3 e7e8|zuwHz
c|2r2rk1/2q3pp/p3P3/2p1b3/P3Q3/2P5/3N1PP1/1R3R1K b - -|c3e5|pmtB5
d|3r4/pp2k1p1/1np1r3/7p/3P3P/1Q6/PPP2qP1/1K2R3 w - -|d4d8 g2f2 h4f2|tASQ8
c|3r2k1/p1pr1ppp/1p2p3/8/4N3/2P1K1P1/Pn3P1P/1R1R4 w - -|b2b1|NSp60
c|2r4k/pp4pp/3nQ3/3p4/3qp3/1P6/P5PP/5R1K w - -|d6e6|figir
c|rn2nrk1/pp2q2p/2pp2p1/5bP1/2P1BP2/2bP4/PP1BQ3/R3K1NR w KQ -|c3d2|04h4k
d|6rk/2p2p1p/p2p2r1/3Pb2Q/7q/6N1/PP3P1N/1R4RK b - -|h4h5|PICxE
c|r2B1rk1/pp4pp/2pp4/4n3/2P1n2R/2PP2Pb/P3N2P/R2Q2K1 b - -|d8f8|snYAH
c|r3r1k1/pp3p2/3p2p1/q1pP1b2/R7/2Q2N2/PP2BPP1/2K4R b - -|a4a5 e2e8|ypQeD
d|1k5r/5p2/4b3/5p2/8/2P1Q3/PP2qP1P/3R1R1K b - -|e2e3|aR1aS
d|8/8/1p2p1k1/1Kp3p1/2P1P1P1/3Ppn1P/1P2N3/8 b - -|b6b5|f4lwY
c|r1bq1rk1/4bppp/8/p3p3/1N2P3/3B4/1PPQ1PPP/R4RK1 b - -|b4a5|5Ri1r
d|2kr2r1/1pp1n2p/p1nqNp2/3p4/8/3P2PN/PPPQB1PK/R4R2 b - -|d8e6 f6f1|JG0GV
c|r4rk1/pp6/1n2p1pp/3p4/3P1q2/2P3R1/PPQN1P2/5RK1 w - -|g6g3|dojy1
d|r1b5/ppk2p2/7Q/8/2q2P2/8/P5PP/3R2K1 w - -|a2c4|lhbIY
c|4Q2r/1pN5/p1b2k2/5p2/P5p1/6K1/1P3B2/4R3 b - -|e8h8|xSf0u
c|r4rk1/5p1p/p2p2p1/3P3R/3pN3/4b2P/PPP3PK/5R2 w - -|d6e4|vxxg3
c|8/8/1p6/2q2p2/5Qn1/P1N5/1Pk3PP/7K b - -|b2c2|pI5bB
d|6k1/R7/6pp/P3r3/4N1P1/7P/2r2PK1/8 w - -|e4e5|eG559
d|2Qnk2r/p4pp1/2N1pn2/2p1q3/8/2PP2P1/PP3PK1/3R1R2 b k -|a7c6 d8c6 e5c6|QB5MP
c|rn3rk1/4bppp/1pp1p3/3q4/3P4/1Q3B2/PP3PPP/R1B2RK1 b - -|d4d5|pyY0j
c|1rbq2r1/4bpk1/p2p4/1ppB4/4P3/2N2Q2/PPP2PPP/4R1K1 w - -|f7d5|z2dh7
c|r3k1nr/ppp3p1/1bnp4/3Ppp2/2B1P1pq/2P5/PP1N1PP1/RNBQRK2 b kq -|f2b6|nFVcy
d|2k5/p1pn1p1Q/1p1p1p2/8/2PPbp2/2KBq3/PP5P/R3B1r1 w - -|d3e3 h7e4|x16hK
c|3rbrk1/1p2qpp1/p1p1p2p/8/2PPQ1N1/5R1R/PP3PPP/6K1 b - -||x60pu
c|8/pp4kp/8/3p1pr1/6P1/2P2R1K/PP5P/8 b - -|g4g5|GJkaI
d|4r2k/p5p1/1q5p/8/8/2Pn1N2/PPQ3PP/3R3K b - -|d3c2|5DOkC
d|2r3k1/pp3ppp/8/8/8/N6P/PP1p2P1/2rR1RK1 b - -|d2d1|2QRLz
d|r1b5/pp1q3Q/4kb1p/2P5/4P3/6PP/PP5K/5R2 w - -|b2f6 h7d7|n6wND
c|3r2r1/1p2qpk1/p1n2b2/2p1p1P1/2PpPp1Q/PP1P1N2/3B1KB1/R7 w - -|f6g5|Q4HFE
d|r5k1/p3qppp/2Q3b1/1p2p3/2p1P1P1/1B5P/PPPr1P2/3R2K1 w - -|b3c4 d1d2|49amM
c|2r1r1k1/pb3ppp/1p6/3p2q1/3Nn2Q/1B3P2/P5PP/3RR1K1 w - -|e4f3|aMdz5
c|r1b1k2r/2q2pbp/p3p1p1/1P3n2/4NP2/1BP1B3/PP4PP/R2Q1R1K b kq -|b5a6 e3f5|p7wxv
d|r2q1rk1/ppp2ppp/2nb4/3Q1b2/4n3/PP2PN2/2P1BPPP/RNB2RK1 b - -|f5d5|zyW7F
c|3R1r1k/2p3p1/p1p1Q2p/2q1P3/8/2P5/P4PPP/4R1K1 b - -|c3c5 d8f8 f2c5|3XRzJ
d|4Rrk1/1Qp2q2/p6p/3p2p1/2pP4/P1P3n1/2N2PPP/R5K1 b - -|a6b7 g3h2|Gbu6Z
d|r5r1/pp2qpkp/2p3p1/4p3/4Pn2/3BQPNn/PPP2P1P/R5RK w - -|g1h3|nywkF
c|8/5pp1/8/p2QPk2/P1p1n2R/8/4K2P/2r5 b - -||yHDOg
d|2r3k1/bq3pp1/R3pn1p/8/2Q4P/3N1PP1/4BPK1/8 w - -|c4c8|zyFOu
d|4r1k1/pp3ppp/8/2p5/P2p2b1/2q5/2P3PP/RQN2B1K b - -|b7b1|thwKs
d|5bk1/3N1p2/4p3/3rP1pp/2R5/6P1/5P1P/6K1 w - -|d7d5|07nGX
c|2r5/pp4kp/3q2p1/3Nbp2/3p4/1Q6/PP3PP1/4R2K w - -|b7b3|tzOLj
d|5k2/6b1/p3B1p1/1p2P1N1/5q1P/8/1P6/1KR5 w - -|e5g7 h4f4|4asca
d|r2qk2r/p1p3p1/2p5/5bBp/4p1B1/2N5/PPP2PPK/R2Q1R2 b kq -|d8g5 f5g4|yDkAd
c|2k5/pp6/2pP1p1R/8/4b3/1B4P1/P6K/1r6 w - -|f6h6|x7MwU
d|6k1/4pr1p/3pQppB/3P4/8/5NKP/5PP1/5q1q w - -|g2h1|5QSnR
c|8/1p4pp/3rkp2/1QPr3P/6P1/8/7K/8 w - -|b7b5 d6c5|1lRO4
d|3k4/2p3pp/1p1p4/5R2/8/1NP5/Rr3PPP/6K1 b - -|b2a2|D1b1o
d|r5k1/pp3p2/5q2/3BB1pp/3PQ1n1/6K1/PPPN2PP/R7 b - -|b7d5 f6e5|ocr9Y
c|r2qk2r/1b1n1pp1/p3P1p1/1p2P3/3N4/2N5/PP4PP/R1B2RK1 w kq -|d7e6 f7f1|1kqLf
d|8/pp3pk1/4p1p1/5n2/3rR3/1P2N2P/5PPK/8 w - -|e4d4|zHn94
c|3r2k1/pp3pbp/2n1b1p1/2p5/4P3/2P3P1/PP3PBP/R1B1NK2 b - -||0UaWP
d|5rk1/p1pq2pp/bp1p4/3PpN2/2P1P3/2P3QP/P5P1/5RK1 w - -|c4a6|fRM7W
c|6k1/5pp1/3bn3/p6B/1pQB3P/6P1/PP3PK1/4q3 b - -||uNSGl
d|2r3r1/1p2bk2/7p/3qP2P/p2N1PQ1/4P3/6P1/K6R w - -|g4g8|yNJHI
d|2b2k2/1r3p2/p4Q2/q2N1p2/3n4/7P/PP3PP1/6K1 w - -|a2a5 b2b7 d5a5|2Y22s
d|r1bqk2r/p4p1p/3bp1p1/3Q4/8/8/PPP2PPP/RNB1R1K1 b kq -|a8d5|a9pim
d|2kr4/pb1R1p1p/8/2p2N2/P3p3/8/2P2PPP/q2Q2K1 b - -|a1d1 d8d7 f7d7|DaeIk
c|3r2k1/pp1r2pp/2p1p3/3n4/8/1B3RPQ/PqP2P1P/6K1 w - -|e6h3|7qoEb
c|6rk/5p2/p3pPp1/1p1bB1qp/1P3R1P/P3Q3/5PPK/8 b - -|g2d5|p1VTz
c|r1b2r2/1pq2k2/p3pbpp/3p1B1N/3P1PQ1/2P5/PP1N2P1/R4RK1 b - -|f5g6 h5g6|AlL7Z
c|1krb4/p7/1p3q2/3R2p1/P2PP1P1/BPN1K2Q/8/8 b - -|c3c8|Vtx2x
c|3qr1kr/1p4p1/p1pp4/3P1Q2/2P1n1N1/1P6/P5PP/4RR1K b - -||jQjPU
d|rnb4k/pppp1Qpp/5q2/8/2B1r3/8/PPP2PPP/R4RK1 w - -|b2f6|m8wEg
d|6Q1/7p/kp6/1p2N3/3P4/4q2P/P1P2r2/1R5K b - -|h7g8|jJaKJ
c|4Q3/6k1/3p1q2/pp2ppn1/6p1/2P3N1/PP6/3K4 w - -|b5e8|QeJ5l
d|1k1r3r/p1p2ppp/1p3n2/1N1Pq3/4PRb1/3BQ2P/PP4P1/5RK1 b - -|g4h3|t42hw
d|r5k1/5pp1/7p/7n/p1Bq4/3Q3P/PP2R1P1/7K b - -|d4d3|yAJ2y
c|6k1/1p3pp1/p6p/2P5/P1N1n3/1P2R2P/4r1P1/6K1 b - -|c5e4|0ihEJ
c|6k1/p3rpp1/2p4p/q1Np4/3r1PP1/3pPR2/6BP/3Q2K1 w - -|d4e3|sJhlZ
d|7r/3k1ppp/p1npN3/4p3/1p2n2q/6P1/PPP1Bb1P/RN1Q1K1R b - -|a6e2 g7e6 h4g3|kJ1uT
d|3r2k1/7p/5r2/4Qpq1/4pR2/3p3P/PP4P1/3R2K1 w - -||0j8bi
d|5k2/R6R/6p1/1P1b4/8/7P/3rrPPK/8 w - -|f2e2|x0fXd
d|6k1/1r3p1p/5p2/2P5/8/5P2/rpR3PP/1R4K1 b - -||IzOem
d|r4rk1/1p2bppp/p7/5p2/3pP1N1/6Q1/PPq3PP/R4RK1 w - -|b2c2 e4c2 g4f5|mdihI
d|1r2r1k1/p4p2/b1Q2npp/8/3p4/1P4qP/P3PNB1/BRR3K1 b - -|a6c6 d4a1 f6c6|1lxbO
c|r3kb1r/1b1qpppp/p1n2n2/1B1P4/Q3P3/2N2N2/1P3PPP/R1B1K2R b KQkq -|b5a6|2lKJX
c|4rrn1/1q3Npk/4Q2p/2bpPP2/1p6/1R2B3/6PP/3R2K1 w - -|c5e3|uaNt0
c|1r3rk1/p2p1ppp/1p6/3R4/3Q1n2/2P2Nq1/PP4P1/R6K w - -|d7d5|l83GF
d|3Qr1k1/pp3ppp/6q1/2B5/8/2P1nN1P/PP3PPK/RN2R3 b - -|a7c5 e3c5|4Swk4
c|3r2k1/pp3p2/2p4p/6p1/P1P1nQ2/1P1N1KP1/4rP1P/8 w - -|e2f3|oTrRu
c|2n2r2/pp2b1pk/2p1Q1p1/2P5/1P2P1R1/P1N1q1nP/3r2BK/R7 w - -|g6e6|sqAT2
d|B5k1/p4pp1/1p2p2p/4n3/8/8/P1r2PPP/3R2K1 w - -|a2c2|Lwjg6
c|1k1r3r/ppp1bpp1/2n4p/3p1q2/1P1P1B1P/P3PQPN/3n1P2/R3K2R w KQ -|d2e1|vEwZb
d|r4rk1/pp3pp1/2p1n2p/4nNqP/1P1p4/2bQ2BP/P1B2P2/1R3RK1 w - -|d3e5 h5g5|t0dw2
c|r7/pp3r1k/3Q1qpp/4N3/P4P2/8/1P4PP/4R2K w - -|f7e5|vBSbT
d|r5k1/ppp1q2p/5ppB/5b2/2P1r3/2Q3P1/PP3P1P/3RR1K1 w - -||xaWWL
d|6k1/4R2p/p1b2p2/4pB2/8/1r4PK/1P3P1P/8 w - -|b2b3|yqhXs
d|2kr4/5Q1p/2b3p1/4P3/5Pq1/4B3/PPP2RP1/6K1 b - -|h7f7|fcKQ2
d|r4rk1/pppq1ppp/8/2bP4/4p3/2N4P/PPPP2P1/R1BQRK2 b - -|e4c3|Hg4lS
d|rq3k2/1b4r1/pp4BQ/3pn3/3P2P1/1PP5/7P/R5K1 w - -|g4e5|vGsU5
c|2rk1b1r/pQn1ppp1/4q3/2p5/8/3P1BPP/PP2P2K/RNB2R2 b - -|h3h8|qJTdW
c|r6r/ppq2p1k/2pp1R1p/8/4P1Pp/2PP4/P1PQnKP1/8 w - -|e2f2 h6f6|83pGW
c|8/5n1k/5Bp1/8/2b1P3/2P4P/7r/3RKN2 b - -|h3h2|9CmXu
d|2k5/pp6/5n2/6RP/8/1P1R2PK/P3r3/5r2 w - -|a2e2|rvvbR
d|1Q6/B4p1p/kpp5/2n5/P1K1P3/2P2R2/2q2P2/6r1 w - -|a4c5 e4c5|dO9v6
d|1k6/pp6/2nr4/3N4/4PrB1/P6p/8/3R3K w - -|e4f4 g4f4|FDnoM
d|r2q1bnr/ppp1kBpp/3p4/4N3/4Pp2/2N5/PPP2PPP/R1BbK2R w KQ -|c2d1 e5d6|vgyrJ
c|2rq1rk1/1b2b1pp/pp6/2n5/P1p2pQ1/1P3N2/2PB1PPP/2KR3R w - -|c4b3|gC8ML
d|r1k4r/pR2Bppp/4b3/8/Q1P5/4q3/P2Nn1PP/4K2R w K -|b7c8|mD254
c|6k1/2R3pp/2p1p3/2P3q1/1r1P4/4P3/6PP/5RK1 w - -|c6c7|YAH34
c|8/1pn4R/2k5/3p1R2/2p4p/p1P4P/3K2P1/r7 w - -|h4h7|kqjY9
c|r2q3k/1b1nbr1p/p3p2B/1p1pN3/3np3/P5Q1/1PB2PPP/RN3RK1 w - -||rMqPW
c|6k1/5p1p/8/1pqp1QpN/2nR4/2P1PPKP/r5P1/8 b - -|e3c4|vvMw1
d|rn2k2r/pb2q1b1/1p1p4/4pp1p/3PNp2/2PB1Q1P/PP3PPN/R4RK1 w kq -|e4f5|omuN9
d|1k1n4/p5p1/Ppp5/8/3P2Pp/4r2P/4NQ2/4n2K b - -|e1f2 e3f2 h4f2|tzEn6
c|rn3rk1/pp4pp/2p5/2Ppb2b/1P1N4/P5P1/1BQNPqBK/R4R2 b - -|g3e5|gVDPb
d|r2qkbnr/1pp4p/p1b3p1/4p2Q/4P3/8/PPP2PPP/RNB2RK1 w kq -|e4c6 h5g6|5u7qH
d|3r3r/4nqk1/1R4p1/p2p4/6b1/P1PQ4/1P3P1P/4R1K1 w - -||vCP5h
d|8/Qp3ppk/2q4p/8/8/P1P1r3/2P3PP/3R2K1 b - -|e3a7|ldyCe
d|8/p1p3pk/3p3p/1pb5/7r/2P2Qq1/PP3PB1/R4RK1 b - -|g3f3|358o2
c|rq2kb1r/pbpnp1p1/1p1pN2p/5p1n/3P1B2/4P3/PPPN1PPP/R2QK2R w KQkq -|h5d1|Gnekk
c|b2r2k1/p4p2/P4q2/1p1P2P1/2PR4/8/3QK3/7R b - -|a6f6|abuPH
c|5rk1/1r4p1/6Pp/p3Q3/2q4P/PPNR4/5P1R/2K5 b - -|b3b7 d3c4|kgW1T
c|1k1r2r1/1ppq4/5R2/p6p/1n1pPQ1P/1P1P2P1/P3N3/1KR5 b - -|d3b4|oUxgi
c|4R3/3r3k/p5pB/2Qp3p/1p2b2q/1P5P/PP4P1/5R1K b - -|h3h4 h6h7|zI7Id
c|5r1k/P4r1p/5q2/2Q5/8/6Pb/5P1P/R4RK1 b - -|f1h3|vYaid
c|1r3r1k/pQ3Bpp/3p4/q3p3/1P2P3/3N4/P2b1PPP/3R3K w - -|a5b4 d2d1|wEfJS
d|1br2rk1/ppq2ppp/2n1p3/2P5/4Q1N1/1P5P/PB3PP1/2R2RK1 w - -||TRrXE
c|8/1p2k3/p3bR2/3p3P/PP1r2p1/2P5/6K1/8 w - -|d4c3|z9Sq9
c|5r2/4R2p/3PQ1pk/p7/1p3q2/1P6/PP5P/1K6 b - -|h2f4|0Hzfu
c|1r3r2/4p1k1/pq1pP1n1/7p/2p4P/1P1P2Q1/PP3R2/1K1R4 w - -|c4d3|uxkJ7
d|r3r1k1/2P3p1/1b3ppp/pp6/3qP3/PN1n1PP1/1P4BP/2RQ1R1K b - -|d4b3|dnfnO
d|rn1qk2r/ppp1n1pp/3bN3/8/8/2NQ4/PP3PPP/R1B2RK1 b kq -|d8e6 g7e6|BixVV
d|r4rk1/pb3ppp/1q2p3/3pP3/8/P1N1bN2/1P4PP/R2QR2K w - -|b2b6|TcANK
d|r1b2rk1/pp5p/4Pqp1/2p1Q3/2P5/8/P1PP1PPP/RN2R1K1 b - -|c5e5|XNNnJ
c|8/1p3kp1/p2p1p1p/3Pp3/P4q2/7P/1P3rR1/6RK w - -|g7g2|zbYEV
d|3rr3/1p1qkB2/p2p1p1Q/4p3/P2n4/6R1/1PP2PPP/R5K1 b - -|e8f7|upzhd
c|3r2k1/ppQNppbp/6p1/8/3q2P1/P6P/4rP2/5RK1 w - -|b7c7 d8c7|jsXj0
c|5r1k/1Qp3q1/3p2Pp/p2Pp2R/2P5/6P1/PP3P2/1K6 b - -|f2f8 g6g7|meVCw
c|2r2r2/p6k/4p3/1ppbQ1p1/2p1q3/6RP/PP2NP1K/2R5 w - -|g5e5|qgCv5
d|3r3k/1R4R1/3r1p2/3P1K1p/p4P2/Pb3B2/6P1/8 b - -|h5f3|yTApe
d|1k3r2/p1R3p1/bp4N1/4Q3/2q1p3/P7/1P2PPB1/4K2R b K -|c4c7 f8g6 g7c7|wWCwb
c|8/k1p5/7r/PP1p1pr1/3P4/4PRP1/3Q1RKP/1q6 b - -|b5b1|ySikW
c|3r4/p7/2r5/1p1pp1Pk/1P3p2/2PPbP2/1P2K1R1/R7 w - -||yt57n
d|8/pp3kpB/2p1r2p/3n4/3P1q2/7P/PP1Q2P1/4R1K1 w - -|d2f4|vF9Ee
d|6k1/1pp1n1p1/p6p/8/1P1q1r2/P4N1Q/2B2rP1/2R1R2K b - -|d4f3 e7e1|ye2zB
d|3r3q/ppp3p1/5nk1/2Q1pRB1/4P3/6K1/PPP3P1/RN6 b - -|a7c5 c7c5 e5f5|rx65o
d|N1b2rk1/pp3ppp/3p1bq1/8/6n1/1B2B2Q/PPP2PP1/4RR1K b - -|a7e3|lEbM1
c|r1bqr1k1/pp4pp/1npBp3/6PQ/3Pp3/1B2P2P/PP3P2/R3K2R b KQ -|d6d8|I9XQ2
c|7R/6k1/p2r2p1/1p3b2/8/P7/1PPR3P/2K5 b - -|h8g7|pNfno
d|r3k2r/pp3pp1/1q2B2p/4Q3/1b2n3/2N5/PPPB2PP/R3K2R b KQkq -|e4e5 g7e5|8c3SU
c|2r1bk2/1p5p/p1p1qPp1/P7/3P3Q/2P4P/1P4P1/6K1 w - -|h7h4|iNGlQ
d|5q2/4r1kp/3pPrp1/2pB4/1p1nRPQ1/R6P/1P5K/8 w - -|a3b4|uNgyN
c|r4rk1/ppbn2pp/2p3b1/5N2/3P3q/P2B4/1PQ1NBPP/4RRK1 b - -|h2c7|yM0Uu
c|8/p5Bk/1p5p/2p2bp1/2P1p3/1P3N1P/P3KPP1/8 b - -|f3e4 g7h7|1BADx
d|r1b1rbk1/ppq2ppp/4pn2/1B1pN3/3Q1P2/2P2R2/PP4PP/RNB3K1 b - -|e8b5|3YkUl
c|2k4r/ppN5/2p2q2/3n4/3P4/1B4P1/PP4Q1/4R1K1 b - -|c7c8 d4f6|yqlWg
c|6k1/4pp1p/p2p2pB/1Pn5/Pb2PP2/1P3RK1/r4rPP/3R1B2 b - -|e4c5|0YXIJ
d|2b5/7k/pRp5/2Pp4/3Pp2q/5pN1/3Q1N2/6K1 b - -|c6b6|w43AQ
c|5r2/4R2p/1Pk3p1/2P2p2/2P4P/8/r5P1/6K1 w - -|h7e7|zNUFG
c|1n3rk1/1p3ppp/1bp5/7r/P3B3/B1Pq2P1/3PN2P/R2Q1R1K b - -|e4d3|bJwBb
d|r1b1k2r/pp4pp/8/2b1pp2/3n2nq/2NPB1P1/PPP1NP1P/R2QKB1R b KQkq -|h4g3|pexHX
d|5r1k/4Nppp/8/p2R4/Pp2Q3/4P1P1/1qr2PKP/8 w - -|f2c2|ynXxU
c|6rk/1p1R2pp/2n4N/5p2/p7/2P3PP/5P1K/1q6 w - -|g8h6|9405p
d|r1bq2kr/ppp1n1p1/1b1p3p/4B3/3PP3/5Q2/PPP3PP/RN3RK1 w - -|e5d6|yylBu
c|6k1/Rp3p2/5q2/2b5/2Pnr1pN/3Q2P1/5P2/6K1 w - -|b7a7 e4d3|3vOL9
d|3r1rk1/1p1R1pp1/p4b2/6p1/6Q1/P6P/Bq3PP1/3R2K1 w - -|a2b2 a3b2|pmbuP
c|4r1k1/4b3/2p1q1p1/1p3pB1/p2p3Q/P2P4/1PP3PP/5RK1 w - -|d4h4|r8tdI
d|6k1/q4p2/3p2pp/3B4/3b1Q2/1P5P/5PP1/6K1 b - -|d6f4 h6f4|spRAS
c|1r4k1/5pp1/p2p1Q1p/8/8/5P2/Pq3P1P/6RK w - -|d6f6 g7g1 h6f6|zRjIJ
c|4r1k1/3b1pbp/P3p1p1/3R2B1/8/P7/2P2PPP/4R1K1 b - -|d5e6|4SYAP
c|r5k1/pp2q1p1/2p4p/3P4/4n3/1P4P1/PQ4BP/4R1K1 b - -|d5c6|sK6fh
d|r3kb1r/pppnqppp/3p1n2/3N2B1/6b1/3P1N2/PPP1QPPP/R3KB1R b KQkq -|c7d5 e7d5|qS3C0
c|r7/bpp1Q2p/p4ppk/8/P1P1R3/2P3NP/1P1q1PP1/6K1 b - -|b2d2 f2a7|xlwq4
d|2r2r1k/p3Nppp/b7/3pK3/3N2q1/8/P1Q2P2/R1R5 w - -|c2c8|h4UsU
d|r7/8/2n2kpp/ppnR4/6BP/2p1pP2/PP4P1/1K2R3 b - -|c3b2 c5d5 e3e1|p1pfS
c|8/8/3Rp1k1/1p2n2p/4P1p1/1P4P1/r6P/5BK1 w - -|b5f1 e6d6|CKYuO
d|r7/2p3pk/2pq2p1/pp4B1/8/PQ6/1PP2rP1/2K1R3 w - -|g2f2|2xO1T
d|4r1k1/p4p2/1p4pp/3P4/2q5/7P/1P4P1/4RR1K w - -|d5c4|fvsVp
d|r7/PR6/1Pkp2p1/7p/3b4/7P/6P1/4K3 w - -|b7c6|xSI46
d|4B3/8/1p6/2pK2p1/2P5/1kbP2P1/2q5/3Q4 w - -|d1c2|6spCu
c|r3r1k1/ppbn1pp1/2p4p/8/1P2P3/P1N3PP/2P1b1B1/2KR3R w - -|d7d1 e2c3|jb17n
d|8/pp6/3p4/3Pp2k/2P2p1r/8/PP1K3R/8 w - -|h2h4|z1Rxj
c|3r3r/1Qpk1pp1/4q3/3nP1P1/pR6/P2R4/1P3pn1/2K5 w - -|a4b4|wmGFS
c|8/7k/2p4p/p1b5/2P3p1/3b1rP1/PB1R1P2/2R3K1 b - -|g3f3|2Yukk
d|2Rr3k/p4npp/1p6/8/1P6/P3q1P1/6BP/5R1K w - -|a3e3 c8d8|xh0jo
c|r3k2r/1p3ppp/p2qN3/2ppn3/6n1/2N1P3/PP2BPPP/R2Q1RK1 b kq -|e6d6|yGrua
c|1r4k1/1N2rppp/q7/3Q4/P2p4/3P2Pb/4PP1P/1R2R1K1 b - -|a4a6|iNjjC
c|rnbq1Bk1/p1p1bp1p/1p1p2p1/8/3PP1n1/2NB1NP1/PPP3K1/R2Q3R b - -|f8g8|ieRVH
d|r4r1k/p1pnNqp1/1p1Pp3/7p/1PP5/P1B3P1/3Q1nKP/R4R2 b - -|c7d6|zxA9f
d|4r1k1/p1p1rpbp/3p1qp1/1PpP2B1/P1P5/5P2/3Q2PP/1R2R1K1 b - -|f6g5|YsIUO
d|5r1k/pp4p1/3p3p/4r3/3qN3/3B1R1P/PP4P1/R6K w - -|b2d4|A3TsZ
c|2r1kb1r/4np2/8/1N1qpQpp/3p4/4B3/PPP2P1P/3R1RK1 w k -|g5f5|o6iZJ
d|7k/3b2p1/P6p/1P2p3/P2bpp2/1R3PqP/4Q3/3R1B1K b - -|e4e2|qLZyK
c|r1bq1rk1/pp1p1pbp/4p1p1/2p1B1N1/2P3n1/2N5/PPP2PPP/R2QK2R w KQ -|g4d1|7PIan
d|5r2/p5pk/1p1R4/4p3/1P2Pp2/PBR5/5q1p/1K6 w - -||0JCi1
c|r1bqkbnr/3pnppp/p7/1p1P4/4N3/1p3N2/PPP2PPP/R1BQK2R w KQkq -|b3c2|EgrR7
d|rBQ2R1r/pp5p/k1p5/3p4/3Pq1PK/2P5/PP5P/RN6 b - -|h8f8|kGIOY
c|2kr3r/pp6/2b3p1/1P3p1p/P2P1P2/3Bq2P/6P1/R2Q1R1K b - -|d4d8 h3e3|jhyBJ
c|rnb2Bk1/pp3ppp/1q6/2p5/3p4/2PP1N2/P1P1QPPP/2KR1B1R b - -|c3d4 f8g8|yOhja
d|r1b2r2/pp2p2k/3p4/2pPb1pP/2P1P1q1/2N5/PP2Q3/1K3R1R w - -||hryGf
d|rn1qk2r/ppp2ppp/3b4/3Q4/8/2P1PN2/P4PPP/R1B2RK1 b kq -|b7d5|EsEgW
c|5R2/5p2/4p1p1/3kP2p/5P1P/5PK1/8/2r5 w - -|f7f8|yosKU
d|4r1k1/1p4p1/p1p3qp/3pNr2/3P4/5QB1/PP4K1/2R5 w - -|f3f5|r6CNB
d|2r4k/1b2qprp/2p2Np1/1p1pP3/p2P1n2/P1Q2R2/1PB2PPP/3R2K1 b - -|f4f3|nb0Hh
d|2r3k1/5pp1/p3p2p/1p1n4/8/PN2P3/1PqQ1PPP/3R2K1 w - -|b3c2|vbWbd
c|3q1rk1/1p3p2/p3pP1p/3p4/Pb1P3N/3Q4/P5PP/2r2RK1 w - -|c1f1|pWqhW
c|4r1k1/pp3pb1/1q1p2p1/3P3p/1PQ1np2/P4N1P/5PPN/2R1R1K1 b - -|f2b6|0o5Zf
c|rbb1k3/pp1p1p2/4p3/2p5/3NP3/1P1P1Rqr/P1PQB1P1/RN4K1 b q -|d4c5|r5M2E
d|1n1q1rk1/5ppp/1p2pn2/1b1p4/rp6/3PPN2/4BPPP/RN1QK2R w KQ -|a1a4|BBrzg
d|2kr3r/2p2pBp/p3p1b1/3nN3/p2P4/Q6P/PPP1qPP1/1K1R3R b - -|a4a3 h8g7|MyoLQ
d|4Nk2/5pq1/8/1ppP4/4P2Q/1P5P/r5P1/1R5K b - -|g7e8|NzC8a
d|4rrk1/pp1q1ppp/2p3n1/3p1NP1/3PnP2/2P4Q/PP5P/2R1BRK1 w - -||6sne2
d|2r4r/pp1nppkp/3pb1P1/8/4P3/1Pq2P2/P1PQB1P1/1K1R3R w - -|g6g7|tUzsi
c|r5rk/2p2B1n/b6q/p1N2p2/1p1nPP2/8/PP4QP/6RK w - -|g8f7|kMDKK
c|8/p2r2Nk/4Q1pp/1pp5/8/P6P/1PP5/1K3b2 b - -|g7h7|6FYlS
c|r1b1q1k1/1p2p3/p1n2r1b/3p2Np/3P3P/2PQ4/PP1N1PP1/R3K2R w KQ -||hPePv
c|rnb1k2r/pp1p1ppp/1qp2B2/2bPp3/4P3/2N5/PPP2PPP/R2QKBNR b KQkq -|b2b6 f2c5 f6g7|b66X5
d|r2q1rk1/pp2bppp/5n2/3Np1B1/2P5/8/PPP2PPP/R2Q1RK1 b - -||tRXmU
c|r5k1/p2p4/1p4p1/2pbqr2/2P5/PP2P3/8/1R1QKB1R w K -|d5c4|z6REY
d|2Q2q1k/1B4p1/7p/1P6/8/p1Q3PP/3r1r2/5RK1 b - -|a3c3|5k4Hi
d|5rk1/pp3ppp/4p3/1Bq1n3/4N3/5b2/PPP1QP2/3R2K1 w - -|e2f3|e9C7B
d|3r4/8/8/p5R1/8/P4B1P/1PP1RrPk/2K5 b - -|a5g5 f2e2|SkUjV
d|2k2n2/ppp1bp1p/8/3rQ3/3P1Bbq/8/PPP3PP/RN5K w - -|e5d5|G6vOe
c|r4r2/pb3pp1/1p2p2k/q2nn3/3P1PP1/3QP2P/P7/R4RK1 w - -|e5f4|ZhVOn
d|r4rnk/3b2pp/pQ1p1q2/3P1p2/2PNpP2/1P6/P3B1PP/R4RK1 b - -||s7Paw
d|8/4Q3/7p/7k/3b4/P2Bn3/5qPP/rN5K w - -|g2e3|xnhW6
c|4r3/ppR5/2bp2kp/5r2/3B1P2/8/PP4PK/8 w - -|a7d4|zwNWJ
d|8/7p/4pk2/2P5/PP1q4/5prP/5P1K/1R3Q2 b - -|g3h2|AcemV
d|1r3rk1/pppq1ppp/2n1p3/2Pp4/Q2Pn3/2P1PP2/P5PP/1RB1KB1R b K -|e4f3|FfiIk
c|2r4k/4R2p/4N3/3p4/4b3/1P3pP1/P1r2P1P/3R2K1 b - -|a2c2|5HEHz
c|4Rrk1/1p3rpp/6b1/p2Q4/P6R/3p3P/1P3qPK/8 w - -|a5d5|1ucuW
d|5k1r/2r3pp/p4n2/2qp1P1B/1p2pQ2/8/PPP3RP/6RK w - -|h5f6|roV4a
d|8/pppR4/1b1p1k2/3Bp2K/4P3/1P1P2P1/P1r5/8 w - -|a2c2|Y3VY7
d|1k6/p5p1/1p2p2p/2Qpn1pP/r3q1P1/1N6/PP6/K4R2 w - -|c5b6 g4e5|tkgIy
c|3q4/Q4R2/p2pP1pk/1pp4p/4P1nP/P3n3/1PP1B1P1/6K1 b - -|c2e3 h4d8|zzROJ
d|5r2/p5pp/6k1/3Q4/3b3q/4P3/PPP3PP/R4NK1 b - -|d4e3|38Ma4
c|4r1k1/p2R2pp/1p2p3/4QqP1/4p3/1P6/P5PP/6K1 w - -|a7d7 g7d7|s0CE5
c|k6r/3qr2p/1p2bpp1/3p1p2/N2P3P/8/PPP1R1P1/2K1R3 w - -|b6a4|0IQWZ
c|1r3rk1/p3p3/n2pN1pp/3P1p1P/2p5/P2R4/2K2Pq1/Q6R w - -|f8e6|u6uI1
c|r2nr2k/1p1q1p1n/p2p1b1B/3P4/1PP5/6PP/3Q2BK/1R3R2 w - -||qmUld
c|4k3/1p2n2R/2p2P2/p1P4p/8/PK6/3R4/2r1r3 w - -|e7f6 h5h7|c1JeD
d|r4r2/6k1/p4q1p/2QP1p2/p4N2/8/1P4PP/R4b1K w - -|b2f6|vxJW5
d|5R2/ppkn2rp/2p3q1/4P1R1/4N3/7Q/PP4PP/7K b - -|g6g5|5Yh0m
c|r1b2rk1/pp4pp/1q1p4/3pN3/8/1P6/1P1Q1PPP/R4RK1 w - -|d5d2|xezsg
c|r4Bk1/nb1p1ppp/p7/1p1qp3/P7/1P2P3/4BPPP/R2Q1RK1 b - -|f8g8|TajRT
d|N1bk3r/pp1p1ppp/8/4p3/1b1nP3/8/PPq1NQPP/R1B2K1R b - -|f7f2|x9MmX
d|6k1/2R2rpp/5p2/1p2pP2/3p4/P2q3P/1P4Q1/6K1 w - -|c7f7 f5d3|K1ywc
c|6k1/p1p3pp/1p1q4/8/6P1/4RbP1/2Q2P1K/8 b - -|g4f3|7h7B4
c|rr6/pR4p1/5p2/4p3/4PnPp/k6P/3K1P2/7R w - -|g7b7|WSnS7
d|rkr5/1p2R2p/p4p2/3Pn3/5pP1/1Q6/PP3PP1/6K1 b - -|h7e7|gfkE8
c|5rk1/8/5Ppp/pp5Q/8/7P/P2q2PK/8 w - -|b5h5 g6h5|UbLCk
d|r3k2r/pp3ppb/1q2p3/3pP1Pp/7P/1PNN1PnR/P1PQ4/R3K3 b Qkq -|g3h3|Gbwhf
c|r2q1rk1/2p2ppn/p2p3p/1p2pN2/1P2P1Q1/2PP3P/1P3PP1/R1b2RK1 w - -|c1f1 g7f5|Cy8Fk
d|7k/p6p/1p2pp2/2rb1p2/2pq1P1N/P4PP1/1P3nBP/2R1Q1K1 w - -|b2d4|7i3g9
d|2r3r1/1p6/p1p1nkp1/3PN2p/1b3P1P/1PNRK3/1P6/6R1 b - -|e6d5|WUVpG
c|3R1rk1/p1p3pp/8/4p1Q1/5q2/1rp4P/6P1/3R3K w - -||tR9o8
c|5Q2/6rk/qB4pp/P1N1p3/1b6/7P/5PP1/6K1 w - -|a6c5|xQLzW
d|Q7/p5pk/3p1R1p/7P/1p3b2/nP6/PKP1n3/3B3R b - -|a7a8 e2d1|qVq0l
d|3r1rk1/5q1R/4N3/1p6/pPp1pPb1/P1b1P3/1B6/1K5R w - -|e6f7|xjKzF
c|7k/5pp1/1bN2q1p/pp6/1P4B1/P1P3P1/5P1P/3RR1K1 b - -|c3f6 c6f6 f2f6|taS8B
c|2Q5/6pk/1P3p2/p3p1n1/4P3/7P/5qPK/8 w - -||VkI4l
c|8/R1Qbq1k1/3p3p/8/3P2n1/5K2/1P4PP/8 b - -|h2g4|YXb61
c|8/3q1k1p/2rP1pp1/1p5b/1Q6/1P5P/5PP1/4R1K1 w - -|b5b4|1MDiV
d|r3r1k1/pp3ppp/8/4n2P/3qBQ2/3p1P2/PP3PP1/3R1K1R w - -|b2d4|4oZyo
c|r3k2r/3p1p1p/b4p2/1q3N2/4p3/PP2PP2/3P2PP/b2QK2R w Kkq -|a1d1 e4f3|jKHaL
c|2bq1rk1/2p2ppp/p4r2/1p4Q1/4P3/1B1P2P1/PPP4P/R4RK1 b - -||6zI1n
d|3q1rk1/p3ppbp/n4np1/1pp1B3/8/1P1P2Pb/P1P1PPBP/RN1Q1RK1 b - -|h3g2|spWTd
d|4r3/2p2qk1/1p1p4/pP1Pr3/2P1p1p1/P3Q1PR/5PK1/R7 w - -|h3g4|riDhU
d|r1b3r1/pp3p1p/2nk3b/3Npp2/2BpP1q1/5Q2/PPP2PPP/R4RK1 w - -|f3g4|oiBOU
d|2r1kb1r/p3qppp/1pnp1n2/1N1Qp1N1/4P3/8/PPP2PPP/R1B1K2R w KQk -|d5f6|dlOYy
c|r5k1/pp1q2pp/1npPr2B/8/3P2Q1/2P5/P5PP/R4RK1 b - -|d6d7 h6e6|pBXKn
d|6r1/3k4/4p3/r2p1pp1/1p1P4/1P3PK1/2R3P1/2R5 w - -||xBhOV
c|rn2k3/pbpp1p2/1p2p3/4Q3/4N2p/1P3q1P/P3N3/3RK2R b Kq -|h1f3|2WvTC
c|4r1k1/ppp3b1/6Qp/4p2P/1P6/2BPnq2/8/4R1K1 w - -|e8g6|XXATf
d|r1b1k2r/3p1ppp/5b2/1B3N2/1n2p3/1PN1P1B1/1K3PPP/3R3R b kq -||payzi
c|r4rk1/1p3pp1/p3bqNp/3p3Q/P1pP4/2P3P1/1P2NP1P/R3R1K1 b - -|g6f7|qwSmh
d|7k/6b1/6Rp/3pP2N/BQpP3q/2P2Pp1/P7/6K1 b - -|g7g6|g2rko
d|r2qr1k1/2p3pp/p2bbp2/1p1pR3/3P1B2/1QP2N2/PP3PPP/R5K1 w - -|e5d6|jVUgW
d|3k1r2/1pp3p1/1pn1B3/3pP2p/PP1P3q/7P/3Q1P2/R3K2R b KQ -|d5e6|trZI1
c|6k1/pNR5/4p2p/4B3/3Pn3/4n2P/5rPK/8 b - -|g2e3|r3TTt
c|8/6p1/1p5k/3Bp3/4q2p/2r4P/P5P1/3R1Q1K b - -|h3c3|KqjDI
c|1Q1rr1k1/B4p1p/6p1/8/5Q2/3q4/P4PPP/b4RK1 b - -|b8d8|oO99I
c|k2r4/pp6/2p3b1/q1R4p/7P/6QB/PPP5/2K2R2 b - -|a2a5 c5a5|rF7fp
d|r4rk1/1p1n2pp/4p3/pQ1pP3/P3qp2/5N2/3b1PPP/R1R4K w - -|c1d2|R9Vxo
d|r3k2r/p1p2pp1/2p2np1/4q1B1/6P1/P1pP3P/2P2P2/R2Q1RK1 w kq -|g5e5 h3h8|uSrJB
d|r1b1r3/ppq1k1pQ/2nbpn2/3p4/3P4/2PB2B1/PP1N1PPP/R3K2R w KQ -|h7f6|tPKyz
c|2r5/1Rp1rpbk/p2B2pp/8/4P3/5P1P/P5PK/2R5 b - -|d6c7|liQuG
c|8/2BP4/1p2k1p1/p6p/P1Pb1p1P/5P2/5PK1/8 b - -|d7e6|kfCCf
d|4r3/pR6/2p2p1k/3pbPRN/7P/8/P3r1P1/7K w - -|a2e2 g5f6|pWyZc
c|r5k1/p1pp1pp1/1p4q1/4n3/8/6NQ/P4PPP/4R1K1 w - -|e5e1|WpPUf
d|8/7p/p1Q1p1pk/2PpPn2/p2P1Nq1/4P1P1/5R1P/7K b - -|a4c6 a6c6 e6c6|xyYJh
d|4r2k/pR2P2p/6p1/2b2p2/5P2/2rp1P1P/1R4K1/3B4 w - -||nAxcY
c|6k1/5rp1/1q5p/3Q4/8/2N5/PP3PPP/4R1K1 b - -|b2b6 f2b6|L2KlL
d|Q4rk1/p1p3pp/3p4/1Bn1p3/4P2b/2P1q3/PP1N3P/2K3R1 w - -|a8f8 g1e3|yykCQ
d|r2qkb1r/pp1bn1pp/2n1p3/1Nppp3/3P4/2P2N2/PP2BPPP/R1BQK2R w KQkq -||NRFf6
d|3qr1k1/5ppp/8/3P4/1np3Q1/3n2NP/5PPK/2BR4 b - -|c4g4|zLsi4
c|2r2r1k/5Pb1/p3N1pp/1p1p4/2nP2P1/P1P3NR/1P5P/n1B3K1 w - -|f8e6|fOpRN`;
