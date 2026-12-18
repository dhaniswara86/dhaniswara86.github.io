/* KeKaSih Web — Impor data dari workbook KeKaSih 21 (.xlsm/.xlsx).
   Menerima objek workbook SheetJS (XLSX.read) agar bisa dipakai di browser & Node.
   Mesin diadaptasi dari KeKaSih 21 — Rahmatullah Barkat (atas izin). */
(function (root) {
  'use strict';
  var XLSXlib = (typeof require!=='undefined') ? require('xlsx') : (root.XLSX);

  function aoaOf(wb, sheetName){
    var ws = wb.Sheets[sheetName];
    if(!ws) return null;
    return XLSXlib.utils.sheet_to_json(ws, {header:1, defval:'', raw:true});
  }
  function txt(v){ return v==null?'':String(v).trim(); }
  function num(v){
    if(typeof v==='number') return isFinite(v)?v:0;
    var s=txt(v).replace(/\s/g,'').replace(/rp/ig,'');
    if(!s||s==='-') return 0;
    if(/^[-+]?\d{1,3}([.,]\d{3})+$/.test(s)) s=s.replace(/[.,]/g,'');
    else if(s.indexOf(',')>=0 && s.indexOf('.')<0) s=s.replace(',','.');
    var n=Number(s); return isFinite(n)?n:0;
  }
  function digits(v){ return txt(v).replace(/\D/g,''); }

  // Kolom sheet bulanan KeKaSih (0-indexed), data mulai baris ke-13 (indeks 12).
  // idx: nama=2, NIK=3, ID TKU penerima=4, jabatan=7, resident=8, PTKP=9, status=10, bruto=29, pph_excel=31
  var MONTH_START_ROW = 12;
  var COL = { nama:2, nik:3, idtku:4, jabatan:7, resident:8, ptkp:9, status:10, bruto:29, pph:31 };

  // Ambil baris Pegawai Tetap & Penerima Pensiun Berkala (berbasis TER) dari satu sheet bulanan.
  function parseMonthPegawaiTetap(wb, sheetName){
    var aoa = aoaOf(wb, sheetName);
    if(!aoa) throw new Error('Sheet "'+sheetName+'" tidak ditemukan.');
    var out=[];
    for(var i=MONTH_START_ROW; i<aoa.length; i++){
      var row=aoa[i]||[];
      var nama=txt(row[COL.nama]);
      if(!nama) continue;
      var status=txt(row[COL.status]);
      var isTetap = /pegawai tetap/i.test(status);
      var isPensiun = /pensiun berkala/i.test(status);
      if(!isTetap && !isPensiun) continue;      // Fase 1: hanya berbasis TER
      var bruto=num(row[COL.bruto]);
      if(!(bruto>0)) continue;                   // tak menerima penghasilan bulan ini
      out.push({
        nama: nama,
        nik: digits(row[COL.nik]),
        idTkuPenerima: txt(row[COL.idtku]),
        jabatan: txt(row[COL.jabatan]),
        resident: /foreign|expat/i.test(txt(row[COL.resident])) ? 'Foreign' : 'Resident',
        ptkp: txt(row[COL.ptkp]).toUpperCase().replace(/\s/g,''),
        status: status,
        objek: isPensiun ? '21-100-02' : '21-100-01',
        bruto: bruto,
        pphExcel: num(row[COL.pph])      // nilai dari Excel (untuk pembanding/verifikasi)
      });
    }
    return out;
  }

  // Identitas pemotong dari sheet "Data Pemotong".
  function parseDataPemotong(wb){
    var aoa = aoaOf(wb, 'Data Pemotong'); if(!aoa) return {};
    var get=function(labelRe){
      for(var i=0;i<Math.min(40,aoa.length);i++){
        var a=txt((aoa[i]||[])[0]);
        if(labelRe.test(a)){
          for(var c=1;c<8;c++){ var v=txt((aoa[i]||[])[c]); if(v) return v; }
        }
      }
      return '';
    };
    var tku='';
    for(var i=0;i<Math.min(45,aoa.length);i++){ var a=txt((aoa[i]||[])[0]); if(/^\d{22}$/.test(a.replace(/\D/g,'')) && a.replace(/\D/g,'').length===22){ tku=a.replace(/\D/g,''); break; } }
    return {
      nama: get(/Nama Pemotong/i),
      npwp: digits(get(/NPWP/i)),
      idTkuPemotong: tku
    };
  }

  // Kolom A1 di sheet DES (0-indexed) — kertas kerja masa pajak akhir.
  var A1COL = { nama:2, nik:3, idtku:4, jabatan:7, resident:8, ptkp:9, status:10, mulai:11, akhir:12,
    gaji:35, tunjPph:36, tunjLain:37, honor:38, asuransi:39, natura:40, tantiem:41,
    iuran:44, zakat:45, neto:49, netoDiset:51, pphSebelum:56, grossUpFlag:18,
    ora_pphTerutang:55, ora_pphMasaAkhir:60 };

  // Impor data A1 (Pegawai Tetap & Pensiun) dari sheet DES.
  function parseA1(wb){
    var aoa = aoaOf(wb,'DES'); if(!aoa) throw new Error('Sheet "DES" tidak ditemukan.');
    var C=A1COL, out=[];
    for(var i=12;i<aoa.length;i++){
      var r=aoa[i]||[]; var nama=txt(r[C.nama]); if(!nama) continue;
      var status=txt(r[C.status]);
      var isTetap=/pegawai tetap/i.test(status), isPensiun=/pensiun berkala/i.test(status);
      if(!isTetap && !isPensiun) continue;
      var gaji=num(r[C.gaji]);
      var brutoAda = gaji||num(r[C.tunjLain])||num(r[C.honor])||num(r[C.tantiem]);
      if(!brutoAda) continue;
      var netoD=num(r[C.netoDiset]), neto=num(r[C.neto]);
      out.push({
        nama:nama, nik:digits(r[C.nik]), idTkuPenerima:txt(r[C.idtku]), jabatan:txt(r[C.jabatan]),
        resident:/foreign|expat/i.test(txt(r[C.resident]))?'Foreign':'Resident',
        ptkp:txt(r[C.ptkp]).toUpperCase().replace(/\s/g,''), jenis:isPensiun?'pensiun':'tetap',
        objek:isPensiun?'21-100-02':'21-100-01',
        mulai:parseInt(num(r[C.mulai])||1,10), akhir:parseInt(num(r[C.akhir])||12,10),
        gaji:gaji, tunjPph:num(r[C.tunjPph]), tunjLain:num(r[C.tunjLain]), honor:num(r[C.honor]),
        asuransi:num(r[C.asuransi]), natura:num(r[C.natura]), tantiem:num(r[C.tantiem]),
        iuran:num(r[C.iuran]), zakat:num(r[C.zakat]),
        annualized: netoD>neto+1,
        pphSebelum:num(r[C.pphSebelum]),
        oraPphTerutang:num(r[C.ora_pphTerutang]), oraPphMasaAkhir:num(r[C.ora_pphMasaAkhir])
      });
    }
    return out;
  }

  // Klasifikasi jenis subjek BP21 + kode objek default.
  function classifyBP21(status){
    var s=status||'';
    // Final
    if(/Pesangon Tahun Ketiga/i.test(s)) return {grup:'pesangon3',objek:'21-100-25'};
    if(/Uang Pesangon/i.test(s)) return {grup:'final-pesangon',objek:'21-401-01'};
    if(/Uang Manfaat Pensiun|Tunjangan Hari Tua|Jaminan Hari Tua/i.test(s)) return {grup:'final-pensiun',objek:'21-401-02'};
    if(/Honor APBN APBD|PNS Gol/i.test(s)) return {grup:'final-honor',objek:'21-402-04'};
    // TER-based / tidak final
    if(/Tenaga Ahli/i.test(s)) return {grup:'bukan',objek:'21-100-07'};
    if(/Agen Asuransi/i.test(s)) return {grup:'bukan',objek:'21-100-05'};
    if(/MLM/i.test(s)) return {grup:'bukan',objek:'21-100-04'};
    if(/Penjaja Barang/i.test(s)) return {grup:'bukan',objek:'21-100-06'};
    if(/Dekom|Dewan Komisaris|Dewan Pengawas|Dewas/i.test(s)) return {grup:'ter',objek:'21-100-10'};
    if(/Mantan Pegawai/i.test(s)) return {grup:'bukan',objek:'21-100-11'};
    if(/Bukan Pegawai/i.test(s)) return {grup:'bukan',objek:'21-100-28'};
    if(/Peserta Kegiatan/i.test(s)) return {grup:'peserta',objek:'21-100-17'};
    if(/Pegawai Tidak Tetap/i.test(s)) return {grup:'tidaktetap',objek:'21-100-24'};
    return null;
  }

  // Impor baris BP21 (selain pegawai tetap) dari satu sheet bulanan.
  function parseBP21Month(wb, sheetName){
    var aoa=aoaOf(wb,sheetName); if(!aoa) throw new Error('Sheet "'+sheetName+'" tidak ditemukan.');
    var out=[];
    for(var i=MONTH_START_ROW;i<aoa.length;i++){
      var r=aoa[i]||[]; var nama=txt(r[COL.nama]); if(!nama) continue;
      var status=txt(r[COL.status]); var cl=classifyBP21(status); if(!cl) continue;
      var bruto=num(r[COL.bruto]); if(!(bruto>0)) continue;
      out.push({
        nama:nama, nik:digits(r[COL.nik]), idTkuPenerima:txt(r[COL.idtku]), jabatan:txt(r[COL.jabatan]),
        resident:/foreign|expat/i.test(txt(r[COL.resident]))?'Foreign':'Resident',
        ptkp:txt(r[COL.ptkp]).toUpperCase().replace(/\s/g,''), status:status,
        grup:cl.grup, objek:cl.objek, hari:num(r[17]), bruto:bruto,
        kumPesangon:num(r[62]), golongan:status, pphExcel:num(r[COL.pph])
      });
    }
    return out;
  }

  var API = { parseMonthPegawaiTetap:parseMonthPegawaiTetap, parseA1:parseA1, parseBP21Month:parseBP21Month, classifyBP21:classifyBP21, parseDataPemotong:parseDataPemotong, COL:COL, A1COL:A1COL };
  if (typeof module!=='undefined' && module.exports) module.exports = API;
  root.PPH21_IMPORT = API;
})(typeof window!=='undefined'?window:globalThis);
