/* Cấu hình: ngưỡng, sản phẩm, tài khoản */

/* ====== CẤU HÌNH: bạn có thể sửa các con số này ====== */
const CFG={
  BRANDING_KEYWORD:'branding',        // chiến dịch có chữ này trong tên bị loại khỏi "chi tiêu thực kênh"
  COST_RATIO:{green:30,red:40},       // Chi tiêu / doanh thu thực (%): <=30 xanh, 30-40 vàng, >40 đỏ
  CANCEL_RATE:{green:5,red:10},       // Tỷ lệ hoàn hủy (%): <=5 xanh, 5-10 vàng, >10 đỏ
  CHANGE:{warn:5,alert:20},           // % thay đổi so với kỳ trước: xấu đi >=5 vàng, >=20 đỏ
  BEST:{minSpendShare:0.01,minMsg:3,minClicks:30,minPurchases:1},
  HIDE_DIM_COLUMNS:['ngay','kenh ban'],          // cột trong tab Doanh_thu (tên không dấu, chữ thường) KHÔNG hiển thị thành bảng
  CATEGORIES:[                        // danh mục sản phẩm: khớp theo tên sản phẩm (không dấu, chữ thường), khớp từ trên xuống
    {name:'Máy xay nấu',kw:['xay nau']},
    {name:'Máy ép chậm',kw:['ep cham','may ep']},
    {name:'Máy xay cầm tay',kw:['xay cam tay']},
    {name:'Nồi chiên hơi nước',kw:['noi chien','chien hoi nuoc','lo hap']}
  ],
  CATEGORY_OTHER:'Sản phẩm khác',
  KPI_PRODUCT_CP_INCLUDES_VAT:true,   // CP KPI từng sản phẩm nhập trong tab KPI_FB đã gồm VAT (bảng sẽ chia cho 1,1 để so với "CP QC thực*" chưa VAT)
  TREND:{stable:5},                   // bảng chi tiết: thay đổi so với kỳ trước dưới mức này (%) = duy trì (vàng); tốt lên từ mức này = xanh; xấu đi từ mức này = đỏ
  COSTREP:{                           // tab "Báo cáo chi phí kênh"
    cats:[                            // danh mục -> các sản phẩm (mã trong CFG.PRODUCTS), theo thứ tự hiển thị
      {label:'Máy xay nấu đa năng',children:['MSH-5in1','MSH-8in1','MSH-12in1']},
      {label:'Máy ép chậm',children:['MEC-100w','MEC-130w','MEC-200w','MEC-250w']},
      {label:'Máy xay cầm tay',children:['MXCT-3in1']},
      {label:'Line nồi',children:['NCHN-16L']}
    ],
    other:'Khác',                      // sản phẩm/chiến dịch không thuộc các dòng trên (có ô nhập tay)
    rowLabels:{'MSH-5in1':'Máy xay nấu đa năng 5in1','MSH-8in1':'Máy xay nấu đa năng 8in1','MSH-12in1':'Máy xay nấu đa năng 12in1','MEC-100w':'Máy ép chậm 100W','MEC-130w':'Máy ép 130W','MEC-200w':'Máy ép chậm 3s Nguyên quả 200W Pre','MEC-250w':'Máy ép Bigsize 250W','MXCT-3in1':'Máy xay cầm tay 3in1 - 450ml','NCHN-16L':'Nồi chiên hơi nước'},
    accounts:[                        // cột L / M / T <- tài khoản quảng cáo (khớp theo tên hoặc ID)
      {col:'L',label:'LazyTA04 VAT',match:['lazyta04'],ids:['5512191945540566']},
      {col:'M',label:'LAZY 1,3 VAT',match:['lazy 1,3'],ids:[]},
      {col:'T',label:'CPAS',match:['cpas'],ids:[]}
    ]
  },
  REPORT_NAME:'Báo cáo kênh FB',      // tên báo cáo hiển thị ở đầu menu trái
  VAT:0.10,                           // VAT cộng vào chi phí QC (ô "Cộng VAT" và các chỉ số "gồm VAT")
  OTHER_COST_PCT:0,                   // % hàng tặng & chi phí khác trên doanh thu (thẻ "Tổng CP / DT")
  KPI:{warn:0.85,costWarn:1.15},      // tiến độ >= mốc: xanh; >= 85% mốc: vàng; thấp hơn: đỏ. Chi phí <= KPI xanh; <= 115% KPI vàng; cao hơn đỏ
  PRODUCT_OTHER_KW:['phu kien'],      // tên sản phẩm chứa các từ này (không dấu) -> nhóm "Khác"
  PRODUCTS:[                          // mã chiến dịch (code) = chữ có trong tên chiến dịch Meta; kw = chữ có trong tên sản phẩm ở tab Doanh_thu (không dấu, chữ thường)
    {code:'NCHN-16L',label:'Nồi chiên hơi nước',cat:'Nồi chiên hơi nước',kw:['lc 01ch','noi chien','16l']},
    {code:'MSH-8in1',label:'Máy xay nấu 8in1',cat:'Máy xay nấu',kw:['8in1']},
    {code:'MSH-12in1',label:'Máy xay nấu 12in1',cat:'Máy xay nấu',kw:['lc 04sh','12in1']},
    {code:'MSH-5in1',label:'Máy xay nấu 5in1',cat:'Máy xay nấu',kw:['lc 01sh','5in1']},
    {code:'MEC-200w',label:'Máy ép chậm 200W',cat:'Máy ép chậm',kw:['lc 04me','200w']},
    {code:'MEC-130w',label:'Máy ép chậm mini 130W',cat:'Máy ép chậm',kw:['lc 05me','130w']},
    {code:'MEC-100w',label:'Máy ép chậm 3S 100W',cat:'Máy ép chậm',kw:['lc 02me','100w']},
    {code:'MEC-250w',label:'Máy ép chậm Bigsize',cat:'Máy ép chậm',kw:['250w','bigsize']},
    {code:'MXCT-3in1',label:'Máy xay cầm tay 3in1',cat:'Máy xay cầm tay',kw:['lc 03st','xay cam tay']},
    {code:'NieuGom-2500ML',label:'Niêu gốm 2500ML',cat:'Sản phẩm khác',kw:['nieu gom']}
  ],
  ADS:{page:8,minGood:8,minPoor:3},   // quảng cáo: 8 thẻ mỗi trang; cố gắng đủ 8 ad tốt cho trang đầu, tối thiểu 3 ad kém
  POOR:{minSpendShare:0.005,spareIfMessages:false}, // ad kém: chi tiêu >= 0,5% tổng chi tiêu và (không có doanh thu hoặc chi tiêu/doanh thu > ngưỡng đỏ). spareIfMessages=true: ad có tin nhắn thì không tính là kém
  IDLE:{minSpendShare:0.05}           // quảng cáo chiếm >=5% chi tiêu mà không có tin nhắn/đơn -> cần lưu ý
};
