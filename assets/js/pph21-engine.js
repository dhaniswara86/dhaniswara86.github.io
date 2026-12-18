/* KeKaSih Web — Mesin perhitungan PPh 21 (adaptasi KeKaSih 21 — Rahmatullah Barkat, atas izin).
   Fungsi murni, dapat diuji di Node. Bergantung pada PPH21_REFF. */
(function (root) {
  'use strict';
  var REFF = (typeof require!=='undefined') ? require('./pph21-reff.js') : root.PPH21_REFF;

  function r0(x){ return Math.round((+x||0)); }
  function floor1000(x){ return Math.floor((+x||0)/1000)*1000; }
  function normPtkp(code){ return String(code||'').toUpperCase().replace(/\s/g,''); }

  function terCat(ptkp){ return REFF.PTKP_TER[normPtkp(ptkp)] || ''; }

  // Tarif TER bulanan (%) dari kelas PTKP & bruto.
  function terRatePct(ptkp, bruto){
    var cat = terCat(ptkp); if(!cat) return null;
    var tbl = REFF.TER[cat], g = +bruto||0;
    for(var i=0;i<tbl.length;i++){ var up=tbl[i][0]; if(up===null || g<=up) return tbl[i][1]; }
    return 34;
  }
  // PPh TER bulanan.
  function calcTER(bruto, ptkp){
    var rate = terRatePct(ptkp, bruto);
    return { cat:terCat(ptkp), rate:rate, pph: rate==null?null:r0((+bruto||0)*rate/100) };
  }

  // TER Harian (upah sehari). Mengembalikan PPh per hari.
  function terHarianRate(upahSehari){
    var g=+upahSehari||0, t=REFF.TER_HARIAN;
    for(var i=0;i<t.length;i++){ if(g<=t[i][0]) return t[i][1]; }
    return null; // di atas batas: butuh pendekatan bulanan (fase harian)
  }

  // Biaya jabatan bulanan: jenis 'tetap' atau 'pensiun'.
  function biayaJabatanBulan(brutoBln, jenis){
    var c = REFF.BJ[jenis==='pensiun'?'pensiun':'tetap'];
    return Math.min(c.pct*(+brutoBln||0), c.maxBulan);
  }
  function biayaJabatanTahun(brutoThn, jenis){
    var c = REFF.BJ[jenis==='pensiun'?'pensiun':'tetap'];
    return Math.min(c.pct*(+brutoThn||0), c.maxTahun);
  }

  // PPh progresif Pasal 17 atas PKP.
  function progressive(pkp){
    var rem=Math.max(0,+pkp||0), tax=0;
    for(var i=0;i<REFF.PROG.length && rem>0;i++){ var w=REFF.PROG[i][0], rt=REFF.PROG[i][1], amt=Math.min(rem,w); tax+=amt*rt/100; rem-=amt; }
    return r0(tax);
  }

  function ptkpNilai(ptkp){ return REFF.PTKP[normPtkp(ptkp)] || 0; }

  // Masa Terakhir (Des): PPh setahun progresif - PPh yang sudah dipotong.
  // o: { brutoSetahun, iuranSetahun, zakatSetahun, ptkp, jenis, pphTerkumpul }
  function masaTerakhir(o){
    var bruto=+o.brutoSetahun||0;
    var bj=biayaJabatanTahun(bruto, o.jenis);
    var netto=bruto - bj - (+o.iuranSetahun||0) - (+o.zakatSetahun||0);
    var pkp=floor1000(Math.max(0, netto - ptkpNilai(o.ptkp)));
    var pphSetahun=progressive(pkp);
    return { biayaJabatan:r0(bj), netto:r0(netto), pkp:pkp, pphSetahun:pphSetahun, pph: pphSetahun-(+o.pphTerkumpul||0) };
  }

  // Disetahunkan (status 4): neto disetahunkan dari masa kerja.
  // o: { nettoKumulatif, masaKerja, ptkp }
  function disetahunkan(o){
    var masa=Math.max(1,+o.masaKerja||0);
    var nettoSetahun=(+o.nettoKumulatif||0)*12/masa;
    var pkp=floor1000(Math.max(0, nettoSetahun - ptkpNilai(o.ptkp)));
    var pphSetahun=progressive(pkp);
    return { nettoSetahun:r0(nettoSetahun), pkp:pkp, pphSetahun:pphSetahun, pph: r0(pphSetahun*masa/12) };
  }

  // Bukti Potong A1 (masa pajak akhir Des / berhenti). Progresif Pasal 17.
  // o: { gaji,tunjPph,tunjLain,honor,asuransi,natura,tantiem, iuran, zakat, ptkp,
  //      mulai, akhir, annualized(bool), pphSebelum, jenis('tetap'|'pensiun') }
  function calcA1(o){
    var comp=['gaji','tunjPph','tunjLain','honor','asuransi','natura','tantiem'];
    var bruto=0; for(var i=0;i<comp.length;i++) bruto+=(+o[comp[i]]||0);
    var months=Math.max(1,(+o.akhir||12)-(+o.mulai||1)+1);
    var perBulan = (o.jenis==='pensiun'?REFF.BJ.pensiun:REFF.BJ.tetap).maxBulan;
    var bj=Math.min(0.05*bruto, months*perBulan);
    var pengurang=bj+(+o.iuran||0)+(+o.zakat||0);
    var neto=bruto-pengurang;
    var netoFinal= o.annualized ? neto*12/months : neto;
    var pkp=floor1000(Math.max(0, netoFinal - ptkpNilai(o.ptkp)));
    var pphSetahun=progressive(pkp);
    var pphTerutang= o.annualized ? r0(pphSetahun*months/12) : pphSetahun;
    return {
      bruto:r0(bruto), months:months, biayaJabatan:r0(bj), neto:r0(neto),
      netoDisetahunkan:r0(netoFinal), pkp:pkp, pphSetahun:pphSetahun,
      pphTerutang:pphTerutang, pphMasaAkhir: pphTerutang-(+o.pphSebelum||0),
      statusBP: o.annualized?'Annualized':(months>=12?'FullYear':'PartialYear')
    };
  }

  // ---- FINAL (PP 68/2009, honor golongan) ----
  var PESANGON=[[50000000,0],[50000000,5],[400000000,15],[Infinity,25]]; // lapisan (lebar,%)
  var PENSIUN=[[50000000,0],[Infinity,5]];
  function layered(layers, x){ var rem=Math.max(0,+x||0),t=0; for(var i=0;i<layers.length&&rem>0;i++){var w=layers[i][0],rt=layers[i][1],a=Math.min(rem,w);t+=a*rt/100;rem-=a;} return t; }
  // Pesangon final kumulatif. cumBefore = kumulatif pembayaran sebelumnya.
  // pph pembayaran ini = layered(cumBefore + pembayaran) - layered(cumBefore).
  function calcFinalPesangon(thisPayment, cumBefore){
    var before=+cumBefore||0, tot=before+(+thisPayment||0);
    return { pph: r0(layered(PESANGON,tot)-layered(PESANGON,before)) };
  }
  function calcFinalPensiun(thisPayment, cumBefore){
    var before=+cumBefore||0, tot=before+(+thisPayment||0);
    return { pph: r0(layered(PENSIUN,tot)-layered(PENSIUN,before)) };
  }
  // Pesangon tahun ketiga dst (di luar 2 tahun): progresif Pasal 17 tanpa PTKP.
  function calcPesangonTahun3(amount){ return { pph: progressive(amount) }; }
  // Honor PNS golongan (final): II=0%, III=5%, IV=15%.
  function finalHonorGolongan(bruto, gol){
    var g=String(gol||'').toUpperCase();
    var rate = /IV|4/.test(g)?15:(/III|3/.test(g)?5:0);
    var obj = rate===15?'21-402-03':(rate===5?'21-402-02':'21-402-04');
    return { rate:rate, pph:r0((+bruto||0)*rate/100), obj:obj };
  }

  // ---- BP21 (selain pegawai tetap) ----
  // Bukan Pegawai / Tenaga Ahli: DPP = 50% x bruto, progresif atas DPP kumulatif.
  // cumDppBefore = akumulasi DPP bulan-bulan sebelumnya (0 bila tidak berkesinambungan / bulan pertama).
  function calcBukanPegawai(bruto, cumDppBefore){
    var dpp=0.5*(+bruto||0);
    var before=+cumDppBefore||0;
    return { dpp:r0(dpp), pph: progressive(before+dpp) - progressive(before) };
  }
  // Peserta Kegiatan: progresif atas bruto (per kegiatan / kumulatif bila berkesinambungan).
  function calcPesertaKegiatan(bruto, cumBefore){
    var before=+cumBefore||0, g=+bruto||0;
    return { pph: progressive(before+g) - progressive(before) };
  }
  // Pegawai Tidak Tetap. perHari = upah per hari (upahHarian, atau penghasilan/hari).
  // Bila dibayar bulanan (tanpa hari) gunakan TER A atas bruto bulanan.
  function calcTidakTetap(o){
    var hari=+o.hari||0, bruto=+o.bruto||0;
    if(hari>0){
      var perHari=bruto; // sheet KeKaSih: kolom bruto = upah per hari
      var rate = perHari<=450000 ? 0 : (perHari<=2500000 ? 0.5 : 2.5);
      return { perHari:perHari, rate:rate, pph: r0(perHari*rate/100) };
    }
    var t=calcTER(bruto,'TK/0'); // bulanan: TER A
    return { perHari:null, rate:t.rate, pph:t.pph };
  }

  var API = { r0:r0, floor1000:floor1000, terCat:terCat, terRatePct:terRatePct, calcTER:calcTER, calcA1:calcA1,
    calcBukanPegawai:calcBukanPegawai, calcPesertaKegiatan:calcPesertaKegiatan, calcTidakTetap:calcTidakTetap,
    calcFinalPesangon:calcFinalPesangon, calcFinalPensiun:calcFinalPensiun, calcPesangonTahun3:calcPesangonTahun3, finalHonorGolongan:finalHonorGolongan,
    terHarianRate:terHarianRate, biayaJabatanBulan:biayaJabatanBulan, biayaJabatanTahun:biayaJabatanTahun,
    progressive:progressive, ptkpNilai:ptkpNilai, masaTerakhir:masaTerakhir, disetahunkan:disetahunkan };
  if (typeof module!=='undefined' && module.exports) module.exports = API;
  root.PPH21_ENGINE = API;
})(typeof window!=='undefined'?window:globalThis);
