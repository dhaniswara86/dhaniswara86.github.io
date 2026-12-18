/* Kabayan — Aplikasi PPh 21 Instansi Pemerintah (web).
   Adopsi logika dari aplikasi desktop PPh 21 ASN:
   - Impor gaji GPP / Simgaji / Polri / Gajiweb (auto-detect + fuzzy header).
   - Mode: TER bulanan, Masa Terakhir (progresif Ps.17), Final per golongan, Disetahunkan.
   - Keluaran: layar, rekap CSV/XLSX, XML BPMP Coretax, bukti potong (cetak).
   Seluruh proses lokal di browser; tidak ada data yang dikirim ke server.
   Tabel referensi (TER/PTKP/golongan) diambil persis dari template aplikasi desktop. */
(function (root) {
  'use strict';

  /* ============================== REFERENSI ============================== */
  // TER: [batas_atas_bruto, tarif_persen]; batas null = lapisan teratas.
  var REFF = {
    TER: {
      A: [[5400000,0],[5650000,0.25],[5950000,0.5],[6300000,0.75],[6750000,1],[7500000,1.25],[8550000,1.5],[9650000,1.75],[10050000,2],[10350000,2.25],[10700000,2.5],[11050000,3],[11600000,3.5],[12500000,4],[13750000,5],[15100000,6],[16950000,7],[19750000,8],[24150000,9],[26450000,10],[28000000,11],[30050000,12],[32400000,13],[35400000,14],[39100000,15],[43850000,16],[47800000,17],[51400000,18],[56300000,19],[62200000,20],[68600000,21],[77500000,22],[89000000,23],[103000000,24],[125000000,25],[157000000,26],[206000000,27],[337000000,28],[454000000,29],[550000000,30],[695000000,31],[910000000,32],[1400000000,33],[null,34]],
      B: [[6200000,0],[6500000,0.25],[6850000,0.5],[7300000,0.75],[9200000,1],[10750000,1.5],[11250000,2],[11600000,2.5],[12600000,3],[13600000,4],[14950000,5],[16400000,6],[18450000,7],[21850000,8],[26000000,9],[27700000,10],[29350000,11],[31450000,12],[33950000,13],[37100000,14],[41100000,15],[45800000,16],[49500000,17],[53800000,18],[58500000,19],[64000000,20],[71000000,21],[80000000,22],[93000000,23],[109000000,24],[129000000,25],[163000000,26],[211000000,27],[374000000,28],[459000000,29],[555000000,30],[704000000,31],[957000000,32],[1405000000,33],[null,34]],
      C: [[6600000,0],[6950000,0.25],[7350000,0.5],[7800000,0.75],[8850000,1],[9800000,1.25],[10950000,1.5],[11200000,1.75],[12050000,2],[12950000,3],[14150000,4],[15550000,5],[17050000,6],[19500000,7],[22700000,8],[26600000,9],[28100000,10],[30100000,11],[32600000,12],[35400000,13],[38900000,14],[43000000,15],[47400000,16],[51200000,17],[55800000,18],[60400000,19],[66700000,20],[74500000,21],[83200000,22],[95600000,23],[110000000,24],[134000000,25],[169000000,26],[221000000,27],[390000000,28],[463000000,29],[561000000,30],[709000000,31],[965000000,32],[1419000000,33],[null,34]]
    },
    PTKP: {
      'TK/0':{nilai:54000000,kelas:'A'},'TK/1':{nilai:58500000,kelas:'A'},
      'TK/2':{nilai:63000000,kelas:'B'},'TK/3':{nilai:67500000,kelas:'B'},
      'K/0':{nilai:58500000,kelas:'A'},'K/1':{nilai:63000000,kelas:'B'},
      'K/2':{nilai:67500000,kelas:'B'},'K/3':{nilai:72000000,kelas:'C'}
    },
    GOL: {
      '1A':{nama:'Juru Muda',final:0,obj:'21-402-04'},'1B':{nama:'Juru Muda Tingkat I',final:0,obj:'21-402-04'},
      '1C':{nama:'Juru',final:0,obj:'21-402-04'},'1D':{nama:'Juru Tingkat I',final:0,obj:'21-402-04'},
      '2A':{nama:'Pengatur Muda',final:0,obj:'21-402-04'},'2B':{nama:'Pengatur Muda Tingkat I',final:0,obj:'21-402-04'},
      '2C':{nama:'Pengatur',final:0,obj:'21-402-04'},'2D':{nama:'Pengatur Tingkat I',final:0,obj:'21-402-04'},
      '3A':{nama:'Penata Muda',final:5,obj:'21-402-02'},'3B':{nama:'Penata Muda Tingkat I',final:5,obj:'21-402-02'},
      '3C':{nama:'Penata',final:5,obj:'21-402-02'},'3D':{nama:'Penata Tingkat I',final:5,obj:'21-402-02'},
      '4A':{nama:'Pembina',final:15,obj:'21-402-03'},'4B':{nama:'Pembina Tingkat I',final:15,obj:'21-402-03'},
      '4C':{nama:'Pembina Utama Muda',final:15,obj:'21-402-03'},'4D':{nama:'Pembina Utama Madya',final:15,obj:'21-402-03'},
      '4E':{nama:'Pembina Utama',final:15,obj:'21-402-03'}
    }
  };

  // Lapisan tarif progresif Pasal 17 UU HPP (lebar tiap lapisan, tarif %).
  var PROG = [[60000000,5],[190000000,15],[250000000,25],[4500000000,30],[Infinity,35]];
  var BIAYA_JABATAN_PCT = 0.05, BJ_MAX_BULAN = 500000, BJ_MAX_TAHUN = 6000000;

  /* ============================== UTIL ============================== */
  function toNum(v){
    if(typeof v==='number') return isFinite(v)?v:0;
    var s=(v==null?'':String(v)).trim(); if(!s||s==='-') return 0;
    s=s.replace(/\s/g,'').replace(/rp/ig,'');
    if(/^[-+]?\d{1,3}([.,]\d{3})+$/.test(s)) s=s.replace(/[.,]/g,'');
    else if(s.indexOf(',')>=0 && s.indexOf('.')<0) s=s.replace(',','.');
    else if(s.indexOf(',')>=0 && s.indexOf('.')>=0) s=s.replace(/\./g,'').replace(',','.');
    var n=Number(s); return isFinite(n)?n:0;
  }
  function floor1000(x){ return Math.floor((+x||0)/1000)*1000; }
  function r0(x){ return Math.round(+x||0); }

  /* ============================== ENGINE ============================== */
  function ptkpInfo(code){ return REFF.PTKP[String(code||'').toUpperCase().replace(/\s/g,'')] || null; }

  function terCat(ptkp){ var p=ptkpInfo(ptkp); return p?p.kelas:''; }

  // Tarif TER (%) berdasarkan kelas PTKP dan bruto bulanan.
  function terRatePct(ptkp, bruto){
    var cat=terCat(ptkp); if(!cat) return null;
    var tbl=REFF.TER[cat], g=+bruto||0;
    for(var i=0;i<tbl.length;i++){ var up=tbl[i][0]; if(up===null||g<=up) return tbl[i][1]; }
    return 34;
  }
  function calcTER(bruto, ptkp){
    var rate=terRatePct(ptkp,bruto);
    return { cat:terCat(ptkp), rate:rate, pph: rate==null?null:r0((+bruto||0)*rate/100) };
  }

  function biayaJabatanBulan(brutoBln){ return Math.min(BIAYA_JABATAN_PCT*(+brutoBln||0), BJ_MAX_BULAN); }
  function biayaJabatanTahun(brutoThn){ return Math.min(BIAYA_JABATAN_PCT*(+brutoThn||0), BJ_MAX_TAHUN); }

  function progressive(pkp){
    var rem=Math.max(0,+pkp||0), tax=0;
    for(var i=0;i<PROG.length && rem>0;i++){ var w=PROG[i][0], r=PROG[i][1], amt=Math.min(rem,w); tax+=amt*r/100; rem-=amt; }
    return r0(tax);
  }

  function finalGol(bruto, gol){
    var g=REFF.GOL[String(gol||'').toUpperCase().replace(/\s/g,'')];
    if(!g) return { rate:null, pph:null, obj:'' };
    return { rate:g.final, pph:r0((+bruto||0)*g.final/100), obj:g.obj };
  }

  // Masa Terakhir (mis. Desember): PPh setahun progresif dikurangi PPh yang sudah dipotong.
  function masaTerakhir(o){
    var brutoThn=+o.brutoSetahun||0, iuran=+o.iuranSetahun||0, pNom=ptkpInfo(o.ptkp);
    var bj=biayaJabatanTahun(brutoThn);
    var netto=brutoThn-bj-iuran;
    var pkp=floor1000(Math.max(0, netto-(pNom?pNom.nilai:0)));
    var pphSetahun=progressive(pkp);
    var pphMasaIni=pphSetahun-(+o.pphTerkumpul||0);
    return { biayaJabatan:r0(bj), netto:r0(netto), pkp:pkp, pphSetahun:pphSetahun, pph:pphMasaIni };
  }

  // Disetahunkan (pegawai meninggal/berhenti): netto disetahunkan dari masa kerja.
  function disetahunkan(o){
    var nettoKum=+o.nettoKumulatif||0, masa=Math.max(1,+o.masaKerja||0), pNom=ptkpInfo(o.ptkp);
    var nettoSetahun = nettoKum*12/masa;
    var pkp=floor1000(Math.max(0, nettoSetahun-(pNom?pNom.nilai:0)));
    var pphSetahun=progressive(pkp);
    var pph=r0(pphSetahun*masa/12);
    return { nettoSetahun:r0(nettoSetahun), pkp:pkp, pphSetahun:pphSetahun, pph:pph };
  }

  // Normalisasi kode PTKP dari berbagai penulisan status kawin/tanggungan.
  function normPtkp(statusRaw, tanggunganRaw){
    var s=String(statusRaw==null?'':statusRaw).toUpperCase().replace(/\s+/g,' ').trim();
    var direct=s.replace(/\s/g,'');
    if(/^(TK|K|HB)\/[0-3]$/.test(direct)) return direct;
    var n=null;
    if(tanggunganRaw!=null && tanggunganRaw!=='') n=Math.max(0,Math.min(3,parseInt(toNum(tanggunganRaw),10)||0));
    var m=s.match(/(\d)/); if(n==null && m) n=Math.max(0,Math.min(3,parseInt(m[1],10)));
    if(n==null) n=0;
    var head='K';
    if(/HB|HIDUP BERPISAH/.test(s)) head='HB';
    else if(/TK|TIDAK KAWIN|BELUM KAWIN|LAJANG|TDK/.test(s)) head='TK';
    else if(/^K|KAWIN/.test(s)) head='K';
    else head='TK';
    var code=head+'/'+n;
    return REFF.PTKP[code]?code:'';
  }

  /* ============================== IMPORTER ============================== */
  function nrm(v){ return String(v==null?'':v).toLowerCase().replace(/\s+/g,' ').replace(/[^a-z0-9/ ]/g,'').trim(); }

  var ALIAS = {
    nama:['nama','nama pegawai'],
    nip:['nip','nip pegawai'],
    nik:['nik','nik pegawai'],
    npwp:['npwp'],
    gol:['golongan','kode golongan','kdgol','gol','pangkat golongan','gol ruang'],
    status:['status kawin','status pernikahan','status ptkp','status pajak','stspajak','ptkp','status'],
    tanggungan:['jumlah tanggungan','jml tanggungan','jumlah anak','tanggungan','anak'],
    gajiPokok:['gaji pokok','gjpokok'],
    total:['total penghasilan','jumlah gaji dan tunjangan','penghasilan bruto','bruto','gaji kotor','jumlah penghasilan'],
    pph:['potongan pph 21','potongan pph','pph 21','pph dipotong','pph','pajak'],
    tunjPph:['tunjangan pph'],
    pembulatan:['pembulatan','pembulatan gaji'],
    iuranPensiun:['iuran pensiun','taspen','potongan iwp','iwp'],
    jabatan:['jabatan','nama jabatan','posisi']
  };
  function findIdx(headerNorm, aliases){
    for(var a=0;a<aliases.length;a++){ var i=headerNorm.indexOf(aliases[a]); if(i>=0) return i; }
    return -1;
  }
  function findHeaderRow(rows){
    for(var i=0;i<Math.min(30,rows.length);i++){
      var h=(rows[i]||[]).map(nrm);
      var hasNama=h.some(function(x){return x==='nama'||x==='nama pegawai';});
      var hasMoney=h.some(function(x){return x==='gaji pokok'||x==='gjpokok'||ALIAS.total.indexOf(x)>=0;});
      if(hasNama && hasMoney) return i;
    }
    return -1;
  }
  function detectFormat(headerNorm){
    var has=function(x){return headerNorm.indexOf(x)>=0;};
    if(has('tunjangan babin')||has('tunjangan polwan')||has('tunjangan brevet')||has('tunjangan sandi')) return 'Polri';
    if(has('tunjangan papua')||has('potongan beras')) return 'Gajiweb';
    if(has('jumlah gaji dan tunjangan')||has('nip pegawai')||has('kode golongan')||has('nama pegawai')) return 'Simgaji';
    if(has('tunjangan kompensasi')||has('tunjangan struktural')||has('total penghasilan')) return 'GPP';
    return 'Umum';
  }
  // bruto = kolom total jika ada; jika tidak, jumlah Gaji Pokok + semua kolom "Tunjangan*" + Pembulatan.
  function computeBruto(headerNorm, rowArr, idxTotal){
    if(idxTotal>=0){ var t=toNum(rowArr[idxTotal]); if(t>0) return t; }
    var sum=0;
    for(var i=0;i<headerNorm.length;i++){
      var h=headerNorm[i];
      if(h==='gaji pokok'||h==='gjpokok'||/^tunjangan/.test(h)||h==='pembulatan'||h==='pembulatan gaji'){
        sum+=toNum(rowArr[i]);
      }
    }
    return sum;
  }

  function parseWorkbook(aoa){
    var hr=findHeaderRow(aoa);
    if(hr<0) throw new Error('Baris header tidak dikenali (butuh kolom "Nama" dan komponen gaji/penghasilan).');
    var headerNorm=(aoa[hr]||[]).map(nrm);
    var fmt=detectFormat(headerNorm);
    var idx={
      nama:findIdx(headerNorm,ALIAS.nama), nip:findIdx(headerNorm,ALIAS.nip), nik:findIdx(headerNorm,ALIAS.nik),
      npwp:findIdx(headerNorm,ALIAS.npwp), gol:findIdx(headerNorm,ALIAS.gol), status:findIdx(headerNorm,ALIAS.status),
      tanggungan:findIdx(headerNorm,ALIAS.tanggungan), total:findIdx(headerNorm,ALIAS.total),
      pph:findIdx(headerNorm,ALIAS.pph), tunjPph:findIdx(headerNorm,ALIAS.tunjPph),
      iuranPensiun:findIdx(headerNorm,ALIAS.iuranPensiun), jabatan:findIdx(headerNorm,ALIAS.jabatan)
    };
    if(idx.nama<0) throw new Error('Kolom "Nama" tidak ditemukan.');
    var out=[];
    for(var i=hr+1;i<aoa.length;i++){
      var a=aoa[i]||[]; var nama=String(a[idx.nama]==null?'':a[idx.nama]).trim();
      if(!nama || nrm(nama)==='total' || nrm(nama)==='jumlah') continue;
      var bruto=computeBruto(headerNorm,a,idx.total);
      var pphSrc=idx.pph>=0?toNum(a[idx.pph]):0;
      if(!bruto && !pphSrc && !(idx.nip>=0 && String(a[idx.nip]||'').trim())) continue;
      var statusRaw=idx.status>=0?a[idx.status]:'';
      var tangg=idx.tanggungan>=0?a[idx.tanggungan]:'';
      out.push({
        no: out.length+1,
        nama: nama,
        nip: idx.nip>=0?String(a[idx.nip]||'').replace(/\D/g,''):'',
        nik: idx.nik>=0?String(a[idx.nik]||'').replace(/\D/g,''):'',
        npwp: idx.npwp>=0?String(a[idx.npwp]||'').replace(/\D/g,''):'',
        jabatan: idx.jabatan>=0?String(a[idx.jabatan]||'').trim():'',
        golongan: idx.gol>=0?String(a[idx.gol]||'').toUpperCase().replace(/\s/g,''):'',
        ptkp: normPtkp(statusRaw,tangg),
        bruto: bruto,
        iuranPensiun: idx.iuranPensiun>=0?toNum(a[idx.iuranPensiun]):0,
        pphSumber: pphSrc
      });
    }
    if(!out.length) throw new Error('Tidak ada baris pegawai yang dapat diproses.');
    return { rows:out, format:fmt };
  }

  /* ============================== KELUARAN ============================== */
  // objek pajak per mode
  function objectCode(mode, row){
    if(mode==='final'){ var g=REFF.GOL[row.golongan]; return g?g.obj:'21-402-04'; }
    return '21-100-01';
  }

  function computeRow(row, mode, cfg){
    var res={ mode:mode };
    if(mode==='ter'){ var t=calcTER(row.bruto,row.ptkp); res.cat=t.cat; res.rate=t.rate; res.pph=t.pph; }
    else if(mode==='final'){ var f=finalGol(row.bruto,row.golongan); res.rate=f.rate; res.pph=f.pph; res.obj=f.obj; }
    else if(mode==='masa'){ var m=masaTerakhir({brutoSetahun:row.brutoSetahun!=null?row.brutoSetahun:row.bruto*12, iuranSetahun:row.iuranSetahun!=null?row.iuranSetahun:row.iuranPensiun*12, ptkp:row.ptkp, pphTerkumpul:row.pphTerkumpul||0}); res.pph=m.pph; res.pkp=m.pkp; res.pphSetahun=m.pphSetahun; res.netto=m.netto; }
    else if(mode==='tahun'){ var d=disetahunkan({nettoKumulatif:row.nettoKumulatif!=null?row.nettoKumulatif:(row.bruto-row.iuranPensiun), masaKerja:row.masaKerja||1, ptkp:row.ptkp}); res.pph=d.pph; res.pkp=d.pkp; res.pphSetahun=d.pphSetahun; res.nettoSetahun=d.nettoSetahun; }
    res.obj = res.obj || objectCode(mode,row);
    return res;
  }

  function xe(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;'); }

  function buildXML(rows, cfg, mode){
    var items=rows.map(function(r){
      var res=computeRow(r,mode,cfg);
      var tin=(r.nik&&/^\d{16}$/.test(r.nik))?r.nik:(r.npwp||'');
      return '    <MmPayroll>\n'+
        '      <TaxPeriodMonth>'+cfg.month+'</TaxPeriodMonth>\n'+
        '      <TaxPeriodYear>'+cfg.year+'</TaxPeriodYear>\n'+
        '      <CounterpartOpt>Resident</CounterpartOpt>\n'+
        '      <CounterpartPassport></CounterpartPassport>\n'+
        '      <CounterpartTin>'+xe(tin)+'</CounterpartTin>\n'+
        '      <StatusTaxExemption>'+xe(r.ptkp)+'</StatusTaxExemption>\n'+
        '      <Position>'+xe(r.jabatan||'-')+'</Position>\n'+
        '      <TaxObjectCode>'+xe(res.obj)+'</TaxObjectCode>\n'+
        '      <Gross>'+r0(r.bruto)+'</Gross>\n'+
        '      <Rate>'+(res.rate==null?'':res.rate)+'</Rate>\n'+
        '      <TaxWithheld>'+r0(res.pph||0)+'</TaxWithheld>\n'+
        '      <IDPlaceOfBusinessActivity>'+xe(cfg.tku)+'</IDPlaceOfBusinessActivity>\n'+
        '      <WithholdingDate>'+xe(cfg.date)+'</WithholdingDate>\n'+
        '    </MmPayroll>';
    }).join('\n');
    return '<?xml version="1.0" encoding="UTF-8"?>\n<MmPayrollBulk>\n  <TIN>'+xe(cfg.tin)+'</TIN>\n  <ListOfMmPayroll>\n'+items+'\n  </ListOfMmPayroll>\n</MmPayrollBulk>\n';
  }

  function rekapRows(rows, mode, cfg){
    return rows.map(function(r){
      var res=computeRow(r,mode,cfg);
      return {
        No:r.no, Nama:r.nama, NIP:r.nip, NIK:r.nik, NPWP:r.npwp, Jabatan:r.jabatan,
        Golongan:r.golongan, PTKP:r.ptkp, Bruto:r0(r.bruto),
        Mode:mode, 'Tarif(%)':res.rate==null?'':res.rate, 'Objek':res.obj,
        'PPh21':r0(res.pph||0), 'PPh Sumber':r0(r.pphSumber||0),
        'Selisih':r0((r.pphSumber||0)-(res.pph||0))
      };
    });
  }

  var API = {
    REFF:REFF, PROG:PROG,
    toNum:toNum, floor1000:floor1000,
    ptkpInfo:ptkpInfo, terCat:terCat, terRatePct:terRatePct, calcTER:calcTER,
    biayaJabatanBulan:biayaJabatanBulan, biayaJabatanTahun:biayaJabatanTahun,
    progressive:progressive, finalGol:finalGol, masaTerakhir:masaTerakhir, disetahunkan:disetahunkan,
    normPtkp:normPtkp, parseWorkbook:parseWorkbook, computeRow:computeRow,
    buildXML:buildXML, rekapRows:rekapRows, objectCode:objectCode
  };
  if(typeof module!=='undefined' && module.exports) module.exports=API;
  root.PPH21=API;
})(typeof window!=='undefined'?window:globalThis);
