/* KeKaSih Web — Pembuat XML Coretax BPMP (Bukti Pemotongan Bulanan Pegawai Tetap).
   Mesin diadaptasi dari KeKaSih 21 — Rahmatullah Barkat (atas izin). */
(function (root) {
  'use strict';
  function xe(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;'); }
  function r0(x){ return Math.round(+x||0); }

  // rows: [{nik, resident('Resident'/'Foreign'), passport, ptkp, posisi, facility, objek, bruto, ratePct, pph, idTkuPenerima}]
  // cfg: { tin (NPWP pemotong), month, year, date (dd/MM/yyyy atau yyyy-MM-dd), idTkuPemotong }
  function buildBPMP(rows, cfg){
    var items = rows.map(function(r){
      return '    <MmPayroll>\n'+
        '      <TaxPeriodMonth>'+xe(cfg.month)+'</TaxPeriodMonth>\n'+
        '      <TaxPeriodYear>'+xe(cfg.year)+'</TaxPeriodYear>\n'+
        '      <CounterpartOpt>'+xe(r.resident||'Resident')+'</CounterpartOpt>\n'+
        '      <CounterpartPassport>'+xe(r.passport||'')+'</CounterpartPassport>\n'+
        '      <CounterpartTin>'+xe(r.nik)+'</CounterpartTin>\n'+
        '      <StatusTaxExemption>'+xe(r.ptkp)+'</StatusTaxExemption>\n'+
        '      <Position>'+xe(r.posisi||'-')+'</Position>\n'+
        '      <TaxCertificate>'+xe(r.facility||'N/A')+'</TaxCertificate>\n'+
        '      <TaxObjectCode>'+xe(r.objek||'21-100-01')+'</TaxObjectCode>\n'+
        '      <Gross>'+r0(r.bruto)+'</Gross>\n'+
        '      <Rate>'+(r.ratePct==null?'':(r.ratePct/100))+'</Rate>\n'+
        '      <IDPlaceOfBusinessActivity>'+xe(cfg.idTkuPemotong||'')+'</IDPlaceOfBusinessActivity>\n'+
        '      <WithholdingDate>'+xe(cfg.date)+'</WithholdingDate>\n'+
        '    </MmPayroll>';
    }).join('\n');
    return '<?xml version="1.0" encoding="UTF-8"?>\n<MmPayrollBulk>\n  <TIN>'+xe(cfg.tin)+'</TIN>\n  <ListOfMmPayroll>\n'+items+'\n  </ListOfMmPayroll>\n</MmPayrollBulk>\n';
  }

  // XML BP A1 (A1Bulk) — bukti potong tahunan. Skema Coretax.
  // rows: [{nik,resident,passport,ptkp,posisi,objek,statusBP,months,mulai,akhir,
  //   gaji,grossUp,tunjPph,tunjLain,honor,asuransi,natura,tantiem,iuran,zakat,
  //   prevSlip,facility,pphTerutang,workSecond}]
  // cfg: { tin, year, date, idTkuPemotong }
  function buildBPA1(rows, cfg){
    var items=rows.map(function(r){
      return '    <A1>\n'+
        '      <TaxPeriodMonthStart>'+xe(r.mulai)+'</TaxPeriodMonthStart>\n'+
        '      <TaxPeriodMonthEnd>'+xe(r.akhir)+'</TaxPeriodMonthEnd>\n'+
        '      <TaxPeriodYear>'+xe(cfg.year)+'</TaxPeriodYear>\n'+
        '      <CounterpartOpt>'+xe(r.resident||'Resident')+'</CounterpartOpt>\n'+
        '      <CounterpartPassport>'+xe(r.passport||'')+'</CounterpartPassport>\n'+
        '      <CounterpartTin>'+xe(r.nik)+'</CounterpartTin>\n'+
        '      <StatusTaxExemption>'+xe(r.ptkp)+'</StatusTaxExemption>\n'+
        '      <Position>'+xe(r.posisi||'-')+'</Position>\n'+
        '      <TaxObjectCode>'+xe(r.objek||'21-100-01')+'</TaxObjectCode>\n'+
        '      <StatusOfWithholding>'+xe(r.statusBP||'FullYear')+'</StatusOfWithholding>\n'+
        '      <WorkForSecondEmployer>'+xe(r.workSecond||'No')+'</WorkForSecondEmployer>\n'+
        '      <NumberOfMonths>'+xe(r.months)+'</NumberOfMonths>\n'+
        '      <SalaryPensionJhtTht>'+r0(r.gaji)+'</SalaryPensionJhtTht>\n'+
        '      <GrossUpOpt>'+xe(r.grossUp||'No')+'</GrossUpOpt>\n'+
        '      <IncomeTaxBenefit>'+r0(r.tunjPph)+'</IncomeTaxBenefit>\n'+
        '      <OtherBenefit>'+r0(r.tunjLain)+'</OtherBenefit>\n'+
        '      <Honorarium>'+r0(r.honor)+'</Honorarium>\n'+
        '      <InsurancePaidByEmployer>'+r0(r.asuransi)+'</InsurancePaidByEmployer>\n'+
        '      <Natura>'+r0(r.natura)+'</Natura>\n'+
        '      <TantiemBonusThr>'+r0(r.tantiem)+'</TantiemBonusThr>\n'+
        '      <PensionContributionJhtThtFee>'+r0(r.iuran)+'</PensionContributionJhtThtFee>\n'+
        '      <Zakat>'+r0(r.zakat)+'</Zakat>\n'+
        '      <PrevWhTaxSlip>'+xe(r.prevSlip||'')+'</PrevWhTaxSlip>\n'+
        '      <TaxCertificate>'+xe(r.facility||'N/A')+'</TaxCertificate>\n'+
        '      <Article21IncomeTax>'+r0(r.pphTerutang)+'</Article21IncomeTax>\n'+
        '      <IDPlaceOfBusinessActivity>'+xe(cfg.idTkuPemotong||'')+'</IDPlaceOfBusinessActivity>\n'+
        '      <WithholdingDate>'+xe(cfg.date)+'</WithholdingDate>\n'+
        '    </A1>';
    }).join('\n');
    return '<?xml version="1.0" encoding="UTF-8"?>\n<A1Bulk>\n  <TIN>'+xe(cfg.tin)+'</TIN>\n  <ListOfA1>\n'+items+'\n  </ListOfA1>\n</A1Bulk>\n';
  }

  // XML BP21 (Bp21Bulk) — selain pegawai tetap. Skema Coretax.
  // rows: [{nik,resident,idTkuPenerima,ptkp,objek,facility,bruto,deemed,ratePct,pph}]
  function buildBP21(rows, cfg){
    var items=rows.map(function(r){
      return '    <Bp21>\n'+
        '      <TaxPeriodMonth>'+xe(cfg.month)+'</TaxPeriodMonth>\n'+
        '      <TaxPeriodYear>'+xe(cfg.year)+'</TaxPeriodYear>\n'+
        '      <CounterpartOpt>'+xe(r.resident||'Resident')+'</CounterpartOpt>\n'+
        '      <CounterpartTin>'+xe(r.nik)+'</CounterpartTin>\n'+
        '      <IDPlaceOfBusinessActivityOfIncomeRecipient>'+xe(r.idTkuPenerima||'')+'</IDPlaceOfBusinessActivityOfIncomeRecipient>\n'+
        '      <StatusTaxExemption>'+xe(r.ptkp||'')+'</StatusTaxExemption>\n'+
        '      <TaxCertificate>'+xe(r.facility||'N/A')+'</TaxCertificate>\n'+
        '      <TaxObjectCode>'+xe(r.objek)+'</TaxObjectCode>\n'+
        '      <Gross>'+r0(r.bruto)+'</Gross>\n'+
        '      <Deemed>'+r0(r.deemed!=null?r.deemed:r.bruto)+'</Deemed>\n'+
        '      <Rate>'+(r.ratePct==null?'':(r.ratePct/100))+'</Rate>\n'+
        '      <Article21IncomeTax>'+r0(r.pph)+'</Article21IncomeTax>\n'+
        '      <IDPlaceOfBusinessActivity>'+xe(cfg.idTkuPemotong||'')+'</IDPlaceOfBusinessActivity>\n'+
        '      <WithholdingDate>'+xe(cfg.date)+'</WithholdingDate>\n'+
        '    </Bp21>';
    }).join('\n');
    return '<?xml version="1.0" encoding="UTF-8"?>\n<Bp21Bulk>\n  <TIN>'+xe(cfg.tin)+'</TIN>\n  <ListOfBp21>\n'+items+'\n  </ListOfBp21>\n</Bp21Bulk>\n';
  }

  var API = { buildBPMP:buildBPMP, buildBPA1:buildBPA1, buildBP21:buildBP21 };
  if (typeof module!=='undefined' && module.exports) module.exports = API;
  root.PPH21_XML = API;
})(typeof window!=='undefined'?window:globalThis);
