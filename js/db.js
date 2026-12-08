/**
 * LEVIET RESTAURANT - DATABASE & LOCALSTORAGE ENGINE (db.js) - VERSION 4.0
 * Bổ sung toàn diện:
 * - SP Khuyến mại (originalPrice, discountPercent)
 * - SP Bán chạy (soldCount, tự động tăng khi thanh toán)
 * - Hệ thống Đánh giá số sao & Bình luận (reviews)
 * - Chiết khấu trực tiếp (% hoặc VNĐ) kết hợp mã ưu đãi tại POS
 * - Dữ liệu Hóa đơn mẫu & API Thống kê/Báo cáo theo Ngày/Tuần/Tháng/Quý
 */

const DB_VERSION = 'leviet_db_v4_0';

const DB_KEYS = {
  VERSION: 'leviet_version',
  ROOM_TYPES: 'leviet_room_types',
  ROOMS: 'leviet_rooms',
  CATEGORIES: 'leviet_categories',
  MENU_ITEMS: 'leviet_menu_items',
  PROMOTIONS: 'leviet_promotions',
  REVIEWS: 'leviet_reviews',
  BOOKINGS: 'leviet_bookings',
  ORDERS: 'leviet_orders',
  INVOICES: 'leviet_invoices',
  CURRENT_USER: 'leviet_current_user'
};

// Tạo mốc thời gian tương đối để hóa đơn mẫu luôn nằm trong Hôm nay / Tuần này / Tháng này / Quý này
function daysAgoISO(daysAgo, hours = 19, minutes = 30) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hours, minutes, 0, 0);
  return d.toISOString();
}

const SEED_DATA = {
  // 1. CÁC LOẠI PHÒNG
  roomTypes: [
    {
      id: 1,
      name: 'Phòng VIP Hoàng Gia',
      hourlyRate: 150000,
      capacity: '12 - 16 người',
      desc: 'Thiết kế phong cách cung đình châu Âu, dàn âm thanh Karaoke JBL chọn bài tablet, phục vụ riêng tại phòng.',
      badge: 'VIP Thượng Hạng',
      img: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600'
    },
    {
      id: 2,
      name: 'Phòng Tiệc Gia Đình',
      hourlyRate: 80000,
      capacity: '8 - 10 người',
      desc: 'Không gian ấm cúng, bàn tròn kính xoay thông minh, ánh sáng vàng dịu nhẹ tạo sự gắn kết thân mật.',
      badge: 'Gia Đình',
      img: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600'
    },
    {
      id: 3,
      name: 'Hầm Rượu Vang & Cigar',
      hourlyRate: 180000,
      capacity: '6 - 10 người',
      desc: 'Tường ốp gỗ sồi cổ điển, tủ bảo quản rượu vang chuẩn nhiệt độ 16°C, sofa da bò nhập khẩu Ý.',
      badge: 'Đẳng Cấp',
      img: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=600'
    },
    {
      id: 4,
      name: 'Phòng Nhật Bản Tatami',
      hourlyRate: 100000,
      capacity: '6 - 8 người',
      desc: 'Trang trí phong cách tối giản Zen Nhật Bản, chiếu Tatami êm ái, vách trượt Shoji cách âm riêng tư.',
      badge: 'Văn Hóa Á Đông',
      img: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=600'
    },
    {
      id: 5,
      name: 'Khu Vườn Rooftop Sky View',
      hourlyRate: 120000,
      capacity: '15 - 25 người',
      desc: 'Tọa lạc tại tầng thượng với view toàn cảnh thành phố về đêm, gió trời thoáng đãng, đèn dây lãng mạn.',
      badge: 'Ngoài Trời',
      img: 'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=600'
    },
    {
      id: 6,
      name: 'Hội Trường Tiệc Lớn & Sự Kiện',
      hourlyRate: 250000,
      capacity: '30 - 60 người',
      desc: 'Sân khấu mini, màn hình chiếu LED 150 inch, hệ thống âm thanh ánh sáng chuyên nghiệp cho hội thảo/sinh nhật.',
      badge: 'Sự Kiện Lớn',
      img: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=600'
    },
    {
      id: 7,
      name: 'Bàn Tiêu Chuẩn (Sảnh Chung)',
      hourlyRate: 0,
      capacity: '4 - 6 người',
      desc: 'Khu vực đại sảnh tầng 1 thoáng mát, thiết kế hiện đại, miễn phí tiền giờ sử dụng.',
      badge: 'Sảnh Chung',
      img: 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?w=600'
    }
  ],

  // 2. DANH SÁCH PHÒNG THEO TẦNG
  rooms: [
    { id: 101, code: 'S.101', name: 'Bàn Sảnh 101', typeId: 7, floor: 1, status: 'AVAILABLE', currentOrderId: null },
    { id: 102, code: 'S.102', name: 'Bàn Sảnh 102', typeId: 7, floor: 1, status: 'AVAILABLE', currentOrderId: null },
    { id: 103, code: 'S.103', name: 'Bàn Sảnh 103', typeId: 7, floor: 1, status: 'NEEDS_CLEANING', currentOrderId: null },
    { id: 104, code: 'S.104', name: 'Bàn Sảnh 104', typeId: 7, floor: 1, status: 'AVAILABLE', currentOrderId: null },
    { id: 201, code: 'GĐ.201', name: 'Phòng Sen Vàng', typeId: 2, floor: 2, status: 'OCCUPIED', currentOrderId: 'ORD-1001' },
    { id: 202, code: 'GĐ.202', name: 'Phòng Trúc Xanh', typeId: 2, floor: 2, status: 'AVAILABLE', currentOrderId: null },
    { id: 203, code: 'NB.203', name: 'Phòng Sakura Nhật', typeId: 4, floor: 2, status: 'AVAILABLE', currentOrderId: null },
    { id: 204, code: 'NB.204', name: 'Phòng Fuji Nhật', typeId: 4, floor: 2, status: 'AVAILABLE', currentOrderId: null },
    { id: 301, code: 'VIP.301', name: 'VIP Hoàng Gia 1', typeId: 1, floor: 3, status: 'AVAILABLE', currentOrderId: null },
    { id: 302, code: 'VIP.302', name: 'VIP Hoàng Gia 2', typeId: 1, floor: 3, status: 'AVAILABLE', currentOrderId: null },
    { id: 303, code: 'RV.303', name: 'Hầm Rượu Bordeaux', typeId: 3, floor: 3, status: 'AVAILABLE', currentOrderId: null },
    { id: 401, code: 'HT.401', name: 'Hội Trường Đông Đô', typeId: 6, floor: 4, status: 'AVAILABLE', currentOrderId: null },
    { id: 402, code: 'HT.402', name: 'Hội Trường Thăng Long', typeId: 6, floor: 4, status: 'AVAILABLE', currentOrderId: null },
    { id: 501, code: 'RT.501', name: 'Rooftop Sky Terrace', typeId: 5, floor: 5, status: 'AVAILABLE', currentOrderId: null }
  ],

  // 3. DANH MỤC MÓN ĂN
  categories: [
    { id: 1, name: 'Khai Vị & Gỏi', icon: 'fa-leaf' },
    { id: 2, name: 'Đặc Sản Bò & Bê', icon: 'fa-drumstick-bite' },
    { id: 3, name: 'Hải Sản Tươi Sống', icon: 'fa-fish' },
    { id: 4, name: 'Món Chim & Gia Cầm', icon: 'fa-feather' },
    { id: 5, name: 'Lẩu Nước & Nướng LeViet', icon: 'fa-fire' },
    { id: 6, name: 'Cơm, Mỳ & Canh Dưỡng Sinh', icon: 'fa-bowl-rice' },
    { id: 7, name: 'Rượu Vang & Bia Nhập Khẩu', icon: 'fa-wine-glass-alt' },
    { id: 8, name: 'Đồ Uống & Tráng Miệng', icon: 'fa-cocktail' }
  ],

  // 4. DANH SÁCH MÓN ĂN (CÓ GIÁ GỐC / KHUYẾN MẠI, LƯỢT BÁN CHẠY, ĐIỂM SAO)
  menuItems: [
    // 1. Khai vị
    { id: 1, catId: 1, name: 'Salad Rong Biển Trứng Tôm', price: 75000, originalPrice: 90000, discountPercent: 17, soldCount: 248, station: 'KITCHEN', img: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400', isHot: true, desc: 'Rong biển giòn mát trộn sốt mè rang và trứng tôm Nhật.' },
    { id: 2, catId: 1, name: 'Súp Bào Ngư Vi Cá LeViet', price: 125000, originalPrice: 125000, discountPercent: 0, soldCount: 164, station: 'KITCHEN', img: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400', isHot: true, desc: 'Bào ngư cao cấp hầm thuốc bắc bồi bổ sức khỏe.' },
    { id: 3, catId: 1, name: 'Gỏi Củ Hũ Dừa Tôm Thịt', price: 95000, originalPrice: 95000, discountPercent: 0, soldCount: 112, station: 'KITCHEN', img: 'https://images.unsplash.com/photo-1505253758473-96b3015f240a?w=400', isHot: false, desc: 'Củ hũ dừa Bến Tre giòn ngọt, tôm sú tươi kèm nước mắm chua ngọt truyền thống.' },
    { id: 4, catId: 1, name: 'Nem Ốc Hoàng Thành Giòn Rụm', price: 85000, originalPrice: 100000, discountPercent: 15, soldCount: 145, station: 'KITCHEN', img: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400', isHot: false, desc: 'Ốc nhồi thịt nấm hương cuốn bánh tráng rế chiên vàng ươm.' },

    // 2. Bò & Bê
    { id: 5, catId: 2, name: 'Bò Wagyu Nướng Tảng Sốt Tiêu Phú Quốc', price: 320000, originalPrice: 380000, discountPercent: 16, soldCount: 342, station: 'KITCHEN', img: 'https://images.unsplash.com/photo-1558030006-450675393462?w=400', isHot: true, desc: 'Bò Wagyu vân mỡ mọng nước nướng xém cạnh, sốt tiêu đen cay nồng.' },
    { id: 6, catId: 2, name: 'Bê Chao Bản Mường Tương Gừng', price: 165000, originalPrice: 165000, discountPercent: 0, soldCount: 289, station: 'KITCHEN', img: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400', isHot: true, desc: 'Thịt bê non chao dầu giòn bì mềm thịt, chấm tương bần gừng non.' },
    { id: 7, catId: 2, name: 'Bò Tơ Cuốn Rau Rừng Bánh Tráng', price: 185000, originalPrice: 185000, discountPercent: 0, soldCount: 130, station: 'KITCHEN', img: 'https://images.unsplash.com/photo-1541544741938-0af808871cc0?w=400', isHot: false, desc: 'Bắp bò tơ hấp gừng sả thái mỏng, cuốn đọt mỏ quạ, sao nhái, chấm mắm nêm.' },
    { id: 8, catId: 2, name: 'Sườn Bò Mỹ Nướng Sốt BBQ Mật Ong', price: 260000, originalPrice: 310000, discountPercent: 16, soldCount: 215, station: 'KITCHEN', img: 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400', isHot: true, desc: 'Dẻ sườn bò ướp sốt BBQ 24 giờ đút lò than hoa dậy mùi thơm quyến rũ.' },

    // 3. Hải sản
    { id: 9, catId: 3, name: 'Tôm Hùm Bông Bỏ Lò Phô Mai Mozzarella', price: 480000, originalPrice: 580000, discountPercent: 17, soldCount: 196, station: 'KITCHEN', img: 'https://images.unsplash.com/photo-1533777857889-4be7c70b33f7?w=400', isHot: true, desc: 'Tôm hùm Nha Trang tươi sống phủ phô mai Mozzarella đút lò thơm béo ngậy.' },
    { id: 10, catId: 3, name: 'Cá Hồi NaUy Áp Chảo Sốt Cam Tây', price: 195000, originalPrice: 195000, discountPercent: 0, soldCount: 148, station: 'KITCHEN', img: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400', isHot: false, desc: 'Phi lê cá hồi NaUy áp chảo mọng nước, dùng kèm măng tây và sốt cam thanh.' },
    { id: 11, catId: 3, name: 'Mực Trứng Hấp Hành Gừng Tươi', price: 165000, originalPrice: 165000, discountPercent: 0, soldCount: 121, station: 'KITCHEN', img: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400', isHot: false, desc: 'Mực câu đêm nhồi đầy trứng béo bùi, hấp rượu vang trắng thơm nức.' },
    { id: 12, catId: 3, name: 'Cua Cà Mau Sốt Me Chua Cay', price: 350000, originalPrice: 420000, discountPercent: 17, soldCount: 234, station: 'KITCHEN', img: 'https://images.unsplash.com/photo-1559847844-5315695dadae?w=400', isHot: true, desc: 'Cua thịt chắc nịch sốt me sánh đậm, ăn kèm bánh mì bơ nướng giòn.' },

    // 4. Chim & Gia cầm
    { id: 13, catId: 4, name: 'Gà Đồi Tiên Yên Hấp Lá Chanh (Nửa Con)', price: 185000, originalPrice: 185000, discountPercent: 0, soldCount: 158, station: 'KITCHEN', img: 'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=400', isHot: false, desc: 'Gà thả đồi da vàng giòn, thịt dai ngọt đậm đà chấm muối tiêu chanh ớt hiểm.' },
    { id: 14, catId: 4, name: 'Chim Câu Pháp Quay Mắc Mật (1 Con)', price: 135000, originalPrice: 160000, discountPercent: 16, soldCount: 267, station: 'KITCHEN', img: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=400', isHot: true, desc: 'Chim bồ câu nhồi lá mắc mật rừng quay giòn bì, thịt mềm thơm ngọt tự nhiên.' },

    // 5. Lẩu & Nướng
    { id: 15, catId: 5, name: 'Lẩu Riêu Cua Bắp Bò Sườn Sụn', price: 350000, originalPrice: 410000, discountPercent: 15, soldCount: 318, station: 'KITCHEN', img: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400', isHot: true, desc: 'Nước dùng riêu cua đồng chua thanh thơm mùi giấm bỗng, bắp bò ta hoa tươi.' },
    { id: 16, catId: 5, name: 'Lẩu Hải Sản TomYum Cốt Dừa', price: 380000, originalPrice: 380000, discountPercent: 0, soldCount: 205, station: 'KITCHEN', img: 'https://images.unsplash.com/photo-1547928576-a4a33237cbc3?w=400', isHot: true, desc: 'Vị chua cay đậm đà chuẩn vị Thái, ngập tràn tôm sú, mực nháy, ngao hoa.' },
    { id: 17, catId: 5, name: 'Set Nướng Thượng Hạng LeViet', price: 390000, originalPrice: 490000, discountPercent: 20, soldCount: 274, station: 'KITCHEN', img: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400', isHot: true, desc: 'Khay nướng tổng hợp dẻ sườn bò, ba chỉ ướp sốt sa tế cung đình nướng không khói.' },

    // 6. Cơm, Mỳ, Canh
    { id: 18, catId: 6, name: 'Cơm Chiên Hải Sản Hoàng Kim', price: 95000, originalPrice: 95000, discountPercent: 0, soldCount: 192, station: 'KITCHEN', img: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400', isHot: false, desc: 'Hạt cơm tơi xốp bao trứng muối vàng óng, xào cùng tôm mực tươi và hạt sen.' },
    { id: 19, catId: 6, name: 'Mỳ Ý Sốt Kem Nấm Truffle Bò Mỹ', price: 110000, originalPrice: 110000, discountPercent: 0, soldCount: 119, station: 'KITCHEN', img: 'https://images.unsplash.com/photo-1621996346565-e3d5d6281781?w=400', isHot: false, desc: 'Sợi mỳ dẻo dai hòa quyện dầu nấm Truffle đen và thịt bò băm.' },
    { id: 20, catId: 6, name: 'Canh Nấm Linh Chi Sườn Non Hầm Sen', price: 95000, originalPrice: 95000, discountPercent: 0, soldCount: 98, station: 'KITCHEN', img: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400', isHot: false, desc: 'Món canh bổ dưỡng thanh mát giải nhiệt, giải rượu sau bữa tiệc.' },

    // 7. Rượu vang & Đồ uống có cồn
    { id: 21, catId: 7, name: 'Rượu Vang Đỏ Chateau Bordeaux Pháp (Chai)', price: 550000, originalPrice: 650000, discountPercent: 15, soldCount: 184, station: 'BAR', img: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=400', isHot: true, desc: 'Vang đỏ cao cấp hương mận chín, thoang thoảng mùi gỗ sồi và tuyết tùng.' },
    { id: 22, catId: 7, name: 'Rượu Vang Trắng Ý Pinot Grigio (Chai)', price: 490000, originalPrice: 490000, discountPercent: 0, soldCount: 92, station: 'BAR', img: 'https://images.unsplash.com/photo-1558001373-7b93ee48ffa0?w=400', isHot: false, desc: 'Thích hợp dùng kèm các món hải sản và khai vị thanh nhẹ.' },
    { id: 23, catId: 7, name: 'Bia Tươi Bỉ Leffe Nâu (Ly 500ml)', price: 55000, originalPrice: 55000, discountPercent: 0, soldCount: 261, station: 'BAR', img: 'https://images.unsplash.com/photo-1608270586620-248524c67de9?w=400', isHot: false, desc: 'Bia thầy tu hương thơm caramel đậm đà, vị đắng êm dịu.' },

    // 8. Đồ uống & Tráng miệng
    { id: 24, catId: 8, name: 'Nước Ép Dưa Hấu Bạc Hà Nhiệt Đới', price: 35000, originalPrice: 35000, discountPercent: 0, soldCount: 225, station: 'BAR', img: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=400', isHot: false, desc: 'Nước ép dưa hấu tươi 100% kết hợp lá bạc hà the mát sảng khoái.' },
    { id: 25, catId: 8, name: 'Trà Đào Cam Sả Hạt Chia', price: 35000, originalPrice: 45000, discountPercent: 22, soldCount: 294, station: 'BAR', img: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400', isHot: false, desc: 'Vị trà thơm nồng, đào ngâm giòn ngọt, bổ sung dinh dưỡng hạt chia.' },
    { id: 26, catId: 8, name: 'Chè Yến Sào Tuyết Nhĩ Hạt Sen', price: 55000, originalPrice: 55000, discountPercent: 0, soldCount: 173, station: 'BAR', img: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400', isHot: true, desc: 'Món tráng miệng cung đình thanh lọc cơ thể, dưỡng da và an thần.' }
  ],

  // 5. ĐÁNH GIÁ SỐ SAO & BÌNH LUẬN MẪU (REVIEWS)
  reviews: [
    { id: 1, menuItemId: 5, customerName: 'Anh Nguyễn Minh Tuấn', stars: 5, comment: 'Thịt bò Wagyu mềm tan trong miệng, sốt tiêu đen Phú Quốc thơm nồng xuất sắc!', createdAt: daysAgoISO(1, 20, 15) },
    { id: 2, menuItemId: 5, customerName: 'Chị Lê Hương Giang', stars: 5, comment: 'Đặt phòng VIP tiếp đối tác, ai cũng khen món bò nướng tảng này.', createdAt: daysAgoISO(3, 19, 45) },
    { id: 3, menuItemId: 5, customerName: 'Anh Phạm Quốc Bảo', stars: 4, comment: 'Thịt rất ngon, mong quán tăng thêm chút rau ăn kèm.', createdAt: daysAgoISO(6, 21, 0) },
    { id: 4, menuItemId: 15, customerName: 'Chị Trần Thị Mai', stars: 5, comment: 'Nước lẩu riêu cua thanh mát, nhiều gạch cua, bắp bò tươi ngọt.', createdAt: daysAgoISO(1, 13, 20) },
    { id: 5, menuItemId: 15, customerName: 'Anh Hoàng Đức Mạnh', stars: 5, comment: 'Cả gia đình 6 người ăn 1 nồi lẩu riêu cua no căng, giá rất hợp lý.', createdAt: daysAgoISO(4, 20, 10) },
    { id: 6, menuItemId: 9, customerName: 'Anh Vũ Trọng Hiếu', stars: 5, comment: 'Tôm hùm tươi chắc thịt, lớp phô mai đút lò béo ngậy không bị ngán.', createdAt: daysAgoISO(2, 20, 30) },
    { id: 7, menuItemId: 6, customerName: 'Anh Đỗ Văn Lâm', stars: 5, comment: 'Bê chao giòn bì mềm thịt, chấm tương gừng chuẩn vị Tây Bắc.', createdAt: daysAgoISO(2, 18, 40) },
    { id: 8, menuItemId: 1, customerName: 'Chị Nguyễn Thảo Vy', stars: 5, comment: 'Salad khai vị giòn tươi, trứng tôm lách tách rất thích miệng.', createdAt: daysAgoISO(3, 12, 30) },
    { id: 9, menuItemId: 17, customerName: 'Nhóm Sinh Viên UTEHY', stars: 5, comment: 'Set nướng đang khuyến mại 20% ăn cực hời, nhân viên bê món rất nhanh.', createdAt: daysAgoISO(1, 19, 0) },
    { id: 10, menuItemId: 12, customerName: 'Anh Bùi Quang Huy', stars: 4, comment: 'Cua nhiều thịt, sốt me đậm đà, chấm bánh mì rất cuốn.', createdAt: daysAgoISO(5, 20, 15) },
    { id: 11, menuItemId: 14, customerName: 'Chú Lê Văn Hùng', stars: 5, comment: 'Chim câu quay mắc mật thơm nức cả phòng, da giòn rụm.', createdAt: daysAgoISO(2, 19, 25) },
    { id: 12, menuItemId: 21, customerName: 'Anh Trịnh Xuân Thắng', stars: 5, comment: 'Vang Bordeaux ướp chuẩn 16 độ ở Hầm Rượu, uống cực êm.', createdAt: daysAgoISO(4, 21, 10) },
    { id: 13, menuItemId: 8, customerName: 'Chị Đặng Thu Hà', stars: 5, comment: 'Sườn bò mềm rục, sốt BBQ mật ong thơm ngọt hợp khẩu vị trẻ nhỏ.', createdAt: daysAgoISO(2, 18, 50) },
    { id: 14, menuItemId: 25, customerName: 'Bạn Ngọc Ánh', stars: 5, comment: 'Trà đào thanh mát, hạt chia giòn, đang giảm giá còn 35k quá ổn.', createdAt: daysAgoISO(1, 12, 15) },
    { id: 15, menuItemId: 26, customerName: 'Cô Phạm Thị Lan', stars: 5, comment: 'Chè yến sào thanh ngọt nhẹ, tráng miệng cuối bữa rất tuyệt vời.', createdAt: daysAgoISO(3, 21, 5) }
  ],

  // 6. CHƯƠNG TRÌNH ƯU ĐÃI (VOUCHER)
  promotions: [
    {
      id: 1,
      code: 'LEVIETVIP',
      title: 'Đặc Quyền Khách VIP',
      discountType: 'PERCENT',
      discountValue: 10,
      minBill: 800000,
      desc: 'Giảm 10% tổng hóa đơn khi đặt tiệc tại các hạng Phòng VIP & Hầm Rượu Vang.',
      validUntil: '2026-12-31',
      badge: 'HOT NHẤT',
      applicableRoomTypes: [1, 3]
    },
    {
      id: 2,
      code: 'TIECSINHNHAT',
      title: 'Ưu Đãi Tiệc Sinh Nhật',
      discountType: 'PERCENT',
      discountValue: 15,
      minBill: 1200000,
      desc: 'Giảm ngay 15% tổng hóa đơn món ăn + Tặng gói trang trí hoa tươi & bóng bay.',
      validUntil: '2026-12-31',
      badge: 'SINH NHẬT',
      applicableRoomTypes: [1, 2, 6]
    },
    {
      id: 3,
      code: 'HAPPYHOUR',
      title: 'Khung Giờ Vàng Buổi Trưa (11h - 14h)',
      discountType: 'PERCENT',
      discountValue: 20,
      minBill: 300000,
      desc: 'Giảm 20% tiền phòng cho tất cả các đơn đặt phòng trong khung giờ trưa Thứ 2 - Thứ 6.',
      validUntil: '2026-12-31',
      badge: 'GIỜ VÀNG',
      applicableRoomTypes: [1, 2, 3, 4, 5]
    },
    {
      id: 4,
      code: 'TRIAN100K',
      title: 'Voucher Tri Ân Khách Hàng',
      discountType: 'FIXED',
      discountValue: 100000,
      minBill: 600000,
      desc: 'Giảm trực tiếp 100.000 VNĐ cho hóa đơn tiệc từ 600.000 VNĐ trở lên.',
      validUntil: '2026-12-31',
      badge: 'TIỀN MẶT',
      applicableRoomTypes: [1, 2, 3, 4, 5, 6, 7]
    }
  ],

  // 7. ĐƠN MẪU ĐANG PHỤC VỤ
  orders: [
    {
      id: 'ORD-1001',
      roomId: 201,
      customerName: 'Anh Trần Hoàng',
      phone: '0988123456',
      checkinTime: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
      status: 'SERVING',
      promoCode: 'LEVIETVIP',
      items: [
        { id: 1, menuItemId: 5, name: 'Bò Wagyu Nướng Tảng Sốt Tiêu Phú Quốc', price: 320000, quantity: 2, status: 'COOKED', note: 'Chín vừa (Medium)' },
        { id: 2, menuItemId: 1, name: 'Salad Rong Biển Trứng Tôm', price: 75000, quantity: 1, status: 'SERVED', note: 'Ít chua' },
        { id: 3, menuItemId: 21, name: 'Rượu Vang Đỏ Chateau Bordeaux Pháp (Chai)', price: 550000, quantity: 1, status: 'COOKING', note: 'Ướp lạnh trước' }
      ]
    }
  ],

  // 8. LỊCH ĐẶT PHÒNG TRƯỚC
  bookings: [
    {
      id: 'BK-501',
      customerName: 'Chị Nguyễn Phương Thảo',
      phone: '0912345678',
      roomTypeId: 1,
      guestCount: 14,
      bookingDate: new Date().toISOString().split('T')[0],
      bookingTime: '18:30',
      promoCode: 'TIECSINHNHAT',
      note: 'Tiệc sinh nhật công ty, cần phòng trang trí sẵn hoa tươi và bóng bay',
      status: 'CONFIRMED',
      createdAt: new Date().toISOString()
    },
    {
      id: 'BK-502',
      customerName: 'Anh Vũ Đình Trọng',
      phone: '0977889900',
      roomTypeId: 3,
      guestCount: 8,
      bookingDate: new Date().toISOString().split('T')[0],
      bookingTime: '19:00',
      promoCode: 'LEVIETVIP',
      note: 'Tiếp đối tác quan trọng, chuẩn bị sẵn tủ rượu vang 16 độ',
      status: 'CONFIRMED',
      createdAt: new Date().toISOString()
    }
  ],

  // 9. LỊCH SỬ HÓA ĐƠN MẪU (TRẢI ĐỀU HÔM NAY / TUẦN / THÁNG / QUÝ ĐỂ THỐNG KÊ THẬT)
  invoices: [
    {
      invoiceId: 'INV-260801',
      orderId: 'ORD-0991',
      roomId: 301,
      roomName: 'VIP Hoàng Gia 1',
      customerName: 'Công ty TNHH Hưng Thịnh',
      checkinTime: daysAgoISO(0, 11, 30),
      checkoutTime: daysAgoISO(0, 13, 45),
      hoursUsed: 3,
      roomRate: 150000,
      roomFee: 450000,
      foodTotal: 2560000,
      subTotal: 3010000,
      promoCode: 'LEVIETVIP',
      promoDiscount: 301000,
      extraDiscountType: 'PERCENT',
      extraDiscountValue: 5,
      extraDiscountAmount: 150500,
      extraDiscountNote: 'Chiết khấu khách hàng doanh nghiệp',
      discountAmount: 451500,
      totalAmount: 2558500,
      paymentMethod: 'VIETQR',
      items: [
        { menuItemId: 5, name: 'Bò Wagyu Nướng Tảng Sốt Tiêu Phú Quốc', price: 320000, quantity: 3 },
        { menuItemId: 9, name: 'Tôm Hùm Bông Bỏ Lò Phô Mai Mozzarella', price: 480000, quantity: 2 },
        { menuItemId: 21, name: 'Rượu Vang Đỏ Chateau Bordeaux Pháp (Chai)', price: 550000, quantity: 1 },
        { menuItemId: 1, name: 'Salad Rong Biển Trứng Tôm', price: 75000, quantity: 2 }
      ],
      createdAt: daysAgoISO(0, 13, 45)
    },
    {
      invoiceId: 'INV-260802',
      orderId: 'ORD-0992',
      roomId: 101,
      roomName: 'Bàn Sảnh 101',
      customerName: 'Gia đình Anh Minh Khôi',
      checkinTime: daysAgoISO(0, 12, 0),
      checkoutTime: daysAgoISO(0, 13, 30),
      hoursUsed: 2,
      roomRate: 0,
      roomFee: 0,
      foodTotal: 895000,
      subTotal: 895000,
      promoCode: 'TRIAN100K',
      promoDiscount: 100000,
      extraDiscountType: 'PERCENT',
      extraDiscountValue: 0,
      extraDiscountAmount: 0,
      extraDiscountNote: '',
      discountAmount: 100000,
      totalAmount: 795000,
      paymentMethod: 'TIỀN MẶT',
      items: [
        { menuItemId: 15, name: 'Lẩu Riêu Cua Bắp Bò Sườn Sụn', price: 350000, quantity: 1 },
        { menuItemId: 6, name: 'Bê Chao Bản Mường Tương Gừng', price: 165000, quantity: 2 },
        { menuItemId: 18, name: 'Cơm Chiên Hải Sản Hoàng Kim', price: 95000, quantity: 1 },
        { menuItemId: 25, name: 'Trà Đào Cam Sả Hạt Chia', price: 35000, quantity: 4 }
      ],
      createdAt: daysAgoISO(0, 13, 30)
    },
    {
      invoiceId: 'INV-260795',
      orderId: 'ORD-0985',
      roomId: 202,
      roomName: 'Phòng Trúc Xanh',
      customerName: 'Chị Nguyễn Ngọc Lan',
      checkinTime: daysAgoISO(1, 18, 30),
      checkoutTime: daysAgoISO(1, 21, 0),
      hoursUsed: 3,
      roomRate: 80000,
      roomFee: 240000,
      foodTotal: 1570000,
      subTotal: 1810000,
      promoCode: 'TIECSINHNHAT',
      promoDiscount: 271500,
      extraDiscountType: 'PERCENT',
      extraDiscountValue: 0,
      extraDiscountAmount: 0,
      extraDiscountNote: '',
      discountAmount: 271500,
      totalAmount: 1538500,
      paymentMethod: 'VIETQR',
      items: [
        { menuItemId: 17, name: 'Set Nướng Thượng Hạng LeViet', price: 390000, quantity: 2 },
        { menuItemId: 14, name: 'Chim Câu Pháp Quay Mắc Mật (1 Con)', price: 135000, quantity: 3 },
        { menuItemId: 16, name: 'Lẩu Hải Sản TomYum Cốt Dừa', price: 380000, quantity: 1 }
      ],
      createdAt: daysAgoISO(1, 21, 0)
    },
    {
      invoiceId: 'INV-260788',
      orderId: 'ORD-0978',
      roomId: 303,
      roomName: 'Hầm Rượu Bordeaux',
      customerName: 'Anh Đặng Quốc Việt',
      checkinTime: daysAgoISO(3, 19, 0),
      checkoutTime: daysAgoISO(3, 21, 30),
      hoursUsed: 3,
      roomRate: 180000,
      roomFee: 540000,
      foodTotal: 2290000,
      subTotal: 2830000,
      promoCode: 'LEVIETVIP',
      promoDiscount: 283000,
      extraDiscountType: 'FIXED',
      extraDiscountValue: 100000,
      extraDiscountAmount: 100000,
      extraDiscountNote: 'Chiết khấu khách VIP thân thiết',
      discountAmount: 383000,
      totalAmount: 2447000,
      paymentMethod: 'VIETQR',
      items: [
        { menuItemId: 5, name: 'Bò Wagyu Nướng Tảng Sốt Tiêu Phú Quốc', price: 320000, quantity: 2 },
        { menuItemId: 12, name: 'Cua Cà Mau Sốt Me Chua Cay', price: 350000, quantity: 2 },
        { menuItemId: 21, name: 'Rượu Vang Đỏ Chateau Bordeaux Pháp (Chai)', price: 550000, quantity: 1 },
        { menuItemId: 8, name: 'Sườn Bò Mỹ Nướng Sốt BBQ Mật Ong', price: 260000, quantity: 1 },
        { menuItemId: 26, name: 'Chè Yến Sào Tuyết Nhĩ Hạt Sen', price: 55000, quantity: 2 }
      ],
      createdAt: daysAgoISO(3, 21, 30)
    },
    {
      invoiceId: 'INV-260740',
      orderId: 'ORD-0940',
      roomId: 401,
      roomName: 'Hội Trường Đông Đô',
      customerName: 'Đoàn Hội Thảo Kỹ Thuật UTEHY',
      checkinTime: daysAgoISO(12, 17, 30),
      checkoutTime: daysAgoISO(12, 21, 0),
      hoursUsed: 4,
      roomRate: 250000,
      roomFee: 1000000,
      foodTotal: 4250000,
      subTotal: 5250000,
      promoCode: '',
      promoDiscount: 0,
      extraDiscountType: 'PERCENT',
      extraDiscountValue: 10,
      extraDiscountAmount: 525000,
      extraDiscountNote: 'Chiết khấu đoàn hội thảo trên 30 khách',
      discountAmount: 525000,
      totalAmount: 4725000,
      paymentMethod: 'VIETQR',
      items: [
        { menuItemId: 15, name: 'Lẩu Riêu Cua Bắp Bò Sườn Sụn', price: 350000, quantity: 5 },
        { menuItemId: 6, name: 'Bê Chao Bản Mường Tương Gừng', price: 165000, quantity: 6 },
        { menuItemId: 13, name: 'Gà Đồi Tiên Yên Hấp Lá Chanh (Nửa Con)', price: 185000, quantity: 6 },
        { menuItemId: 23, name: 'Bia Tươi Bỉ Leffe Nâu (Ly 500ml)', price: 55000, quantity: 10 }
      ],
      createdAt: daysAgoISO(12, 21, 0)
    },
    {
      invoiceId: 'INV-260612',
      orderId: 'ORD-0812',
      roomId: 501,
      roomName: 'Rooftop Sky Terrace',
      customerName: 'Nhóm Tiệc Kỷ Niệm 10 Năm',
      checkinTime: daysAgoISO(40, 18, 0),
      checkoutTime: daysAgoISO(40, 21, 0),
      hoursUsed: 3,
      roomRate: 120000,
      roomFee: 360000,
      foodTotal: 2790000,
      subTotal: 3150000,
      promoCode: 'TIECSINHNHAT',
      promoDiscount: 472500,
      extraDiscountType: 'PERCENT',
      extraDiscountValue: 0,
      extraDiscountAmount: 0,
      extraDiscountNote: '',
      discountAmount: 472500,
      totalAmount: 2677500,
      paymentMethod: 'TIỀN MẶT',
      items: [
        { menuItemId: 17, name: 'Set Nướng Thượng Hạng LeViet', price: 390000, quantity: 4 },
        { menuItemId: 10, name: 'Cá Hồi NaUy Áp Chảo Sốt Cam Tây', price: 195000, quantity: 3 },
        { menuItemId: 22, name: 'Rượu Vang Trắng Ý Pinot Grigio (Chai)', price: 490000, quantity: 1 },
        { menuItemId: 24, name: 'Nước Ép Dưa Hấu Bạc Hà Nhiệt Đới', price: 35000, quantity: 5 }
      ],
      createdAt: daysAgoISO(40, 21, 0)
    }
  ]
};

// ================= CƠ SỞ DỮ LIỆU SINGLETON =================
const DB = {
  init() {
    const currentVer = localStorage.getItem(DB_KEYS.VERSION);
    if (currentVer !== DB_VERSION) {
      this.forceReset();
      localStorage.setItem(DB_KEYS.VERSION, DB_VERSION);
    }
  },

  forceReset() {
    localStorage.setItem(DB_KEYS.ROOM_TYPES, JSON.stringify(SEED_DATA.roomTypes));
    localStorage.setItem(DB_KEYS.ROOMS, JSON.stringify(SEED_DATA.rooms));
    localStorage.setItem(DB_KEYS.CATEGORIES, JSON.stringify(SEED_DATA.categories));
    localStorage.setItem(DB_KEYS.MENU_ITEMS, JSON.stringify(SEED_DATA.menuItems));
    localStorage.setItem(DB_KEYS.PROMOTIONS, JSON.stringify(SEED_DATA.promotions));
    localStorage.setItem(DB_KEYS.REVIEWS, JSON.stringify(SEED_DATA.reviews));
    localStorage.setItem(DB_KEYS.ORDERS, JSON.stringify(SEED_DATA.orders));
    localStorage.setItem(DB_KEYS.BOOKINGS, JSON.stringify(SEED_DATA.bookings));
    localStorage.setItem(DB_KEYS.INVOICES, JSON.stringify(SEED_DATA.invoices));
    localStorage.setItem(DB_KEYS.VERSION, DB_VERSION);
  },

  notifyChange(eventName, data) {
    localStorage.setItem('leviet_last_event', JSON.stringify({ event: eventName, data, timestamp: Date.now() }));
  },

  // ================= ROOM APIS =================
  getRooms() {
    return JSON.parse(localStorage.getItem(DB_KEYS.ROOMS) || '[]');
  },

  getRoomById(id) {
    return this.getRooms().find(r => r.id === Number(id));
  },

  getRoomTypes() {
    return JSON.parse(localStorage.getItem(DB_KEYS.ROOM_TYPES) || '[]');
  },

  getRoomTypeById(id) {
    return this.getRoomTypes().find(t => t.id === Number(id));
  },

  updateRoomStatus(roomId, newStatus, currentOrderId = null) {
    const rooms = this.getRooms();
    const room = rooms.find(r => r.id === Number(roomId));
    if (room) {
      room.status = newStatus;
      if (currentOrderId !== undefined) {
        room.currentOrderId = currentOrderId;
      }
      localStorage.setItem(DB_KEYS.ROOMS, JSON.stringify(rooms));
      this.notifyChange('ROOM_STATUS_CHANGED', { roomId, status: newStatus });
    }
  },

  // ================= MENU APIS =================
  getCategories() {
    return JSON.parse(localStorage.getItem(DB_KEYS.CATEGORIES) || '[]');
  },

  getMenuItems() {
    return JSON.parse(localStorage.getItem(DB_KEYS.MENU_ITEMS) || '[]');
  },

  getMenuItemById(id) {
    return this.getMenuItems().find(i => i.id === Number(id));
  },

  // Lấy danh sách món đang khuyến mại
  getPromotionalItems() {
    return this.getMenuItems()
      .filter(i => (i.discountPercent && i.discountPercent > 0) || (i.originalPrice && i.originalPrice > i.price))
      .sort((a, b) => (b.discountPercent || 0) - (a.discountPercent || 0));
  },

  // Lấy Top món bán chạy nhất
  getBestSellingItems(limit = 8) {
    return [...this.getMenuItems()]
      .sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0))
      .slice(0, limit);
  },

  saveMenuItem(item) {
    const items = this.getMenuItems();
    const origPrice = Number(item.originalPrice) || Number(item.price);
    const salePrice = Number(item.price);
    const discountPercent = origPrice > salePrice ? Math.round(((origPrice - salePrice) / origPrice) * 100) : 0;

    const normalized = {
      ...item,
      price: salePrice,
      originalPrice: origPrice,
      discountPercent,
      soldCount: Number(item.soldCount) || 0
    };

    if (normalized.id) {
      const idx = items.findIndex(i => i.id === Number(normalized.id));
      if (idx !== -1) items[idx] = { ...items[idx], ...normalized };
    } else {
      normalized.id = Date.now();
      items.push(normalized);
    }
    localStorage.setItem(DB_KEYS.MENU_ITEMS, JSON.stringify(items));
    this.notifyChange('MENU_CHANGED', normalized);
  },

  deleteMenuItem(id) {
    let items = this.getMenuItems();
    items = items.filter(i => i.id !== Number(id));
    localStorage.setItem(DB_KEYS.MENU_ITEMS, JSON.stringify(items));
    this.notifyChange('MENU_CHANGED', { deletedId: id });
  },

  // ================= REVIEWS / ĐÁNH GIÁ SAO APIS =================
  getReviews() {
    return JSON.parse(localStorage.getItem(DB_KEYS.REVIEWS) || '[]');
  },

  getReviewsByItem(menuItemId) {
    return this.getReviews()
      .filter(r => r.menuItemId === Number(menuItemId))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  getItemRating(menuItemId) {
    const list = this.getReviewsByItem(menuItemId);
    if (list.length === 0) {
      // Điểm mặc định cho món chưa có bình luận riêng
      return { avg: 4.8, count: 0 };
    }
    const sum = list.reduce((acc, r) => acc + Number(r.stars), 0);
    return {
      avg: Math.round((sum / list.length) * 10) / 10,
      count: list.length
    };
  },

  addReview(menuItemId, customerName, stars, comment) {
    const reviews = this.getReviews();
    const newReview = {
      id: Date.now(),
      menuItemId: Number(menuItemId),
      customerName: customerName.trim() || 'Khách hàng ẩn danh',
      stars: Math.min(5, Math.max(1, Number(stars) || 5)),
      comment: comment.trim(),
      createdAt: new Date().toISOString()
    };
    reviews.unshift(newReview);
    localStorage.setItem(DB_KEYS.REVIEWS, JSON.stringify(reviews));
    this.notifyChange('REVIEW_ADDED', newReview);
    return newReview;
  },

  // Helper render HTML ngôi sao
  renderStarsHTML(avg) {
    const full = Math.floor(avg);
    const half = avg - full >= 0.5 ? 1 : 0;
    const empty = 5 - full - half;
    let html = '';
    for (let i = 0; i < full; i++) html += '<i class="fas fa-star text-warning"></i>';
    if (half) html += '<i class="fas fa-star-half-alt text-warning"></i>';
    for (let i = 0; i < empty; i++) html += '<i class="far fa-star text-warning"></i>';
    return html;
  },

  // ================= PROMOTION / ƯU ĐÃI APIS =================
  getPromotions() {
    return JSON.parse(localStorage.getItem(DB_KEYS.PROMOTIONS) || '[]');
  },

  getPromotionByCode(code) {
    if (!code) return null;
    const cleanCode = code.trim().toUpperCase();
    return this.getPromotions().find(p => p.code.toUpperCase() === cleanCode);
  },

  calculateDiscount(promoCode, totalAmount) {
    const promo = this.getPromotionByCode(promoCode);
    if (!promo) return { valid: false, discountAmount: 0, message: 'Mã ưu đãi không tồn tại.' };

    if (totalAmount < promo.minBill) {
      return {
        valid: false,
        discountAmount: 0,
        message: `Mã ${promo.code} áp dụng cho hóa đơn từ ${promo.minBill.toLocaleString()} đ trở lên.`
      };
    }

    let discountAmount = 0;
    if (promo.discountType === 'PERCENT') {
      discountAmount = Math.round((totalAmount * promo.discountValue) / 100);
    } else if (promo.discountType === 'FIXED') {
      discountAmount = Math.min(promo.discountValue, totalAmount);
    }

    return {
      valid: true,
      promo,
      discountAmount,
      message: `Áp dụng thành công "${promo.title}" (-${discountAmount.toLocaleString()} đ)`
    };
  },

  // ================= BOOKING APIS =================
  getBookings() {
    return JSON.parse(localStorage.getItem(DB_KEYS.BOOKINGS) || '[]');
  },

  createBooking(bookingData) {
    const bookings = this.getBookings();
    const newBooking = {
      id: 'BK-' + Math.floor(100 + Math.random() * 900),
      createdAt: new Date().toISOString(),
      status: 'CONFIRMED',
      ...bookingData
    };
    bookings.unshift(newBooking);
    localStorage.setItem(DB_KEYS.BOOKINGS, JSON.stringify(bookings));
    this.notifyChange('NEW_BOOKING', newBooking);
    return newBooking;
  },

  // ================= ORDER & VẬN HÀNH APIS =================
  getOrders() {
    return JSON.parse(localStorage.getItem(DB_KEYS.ORDERS) || '[]');
  },

  getOrderById(id) {
    return this.getOrders().find(o => o.id === id);
  },

  getOrderByRoomId(roomId) {
    return this.getOrders().find(o => o.roomId === Number(roomId) && o.status === 'SERVING');
  },

  createOrderForRoom(roomId, customerName = 'Khách tại phòng', phone = '', promoCode = '') {
    const orders = this.getOrders();
    const newOrder = {
      id: 'ORD-' + Math.floor(1000 + Math.random() * 9000),
      roomId: Number(roomId),
      customerName,
      phone,
      promoCode,
      checkinTime: new Date().toISOString(),
      status: 'SERVING',
      items: []
    };
    orders.unshift(newOrder);
    localStorage.setItem(DB_KEYS.ORDERS, JSON.stringify(orders));

    this.updateRoomStatus(roomId, 'OCCUPIED', newOrder.id);
    this.notifyChange('ORDER_CREATED', newOrder);
    return newOrder;
  },

  addItemsToOrder(orderId, itemsToAdd) {
    const orders = this.getOrders();
    const order = orders.find(o => o.id === orderId);
    if (!order) return null;

    itemsToAdd.forEach(item => {
      const existing = order.items.find(i => i.menuItemId === item.menuItemId && i.status === 'PENDING');
      if (existing) {
        existing.quantity += item.quantity;
      } else {
        order.items.push({
          id: Date.now() + Math.floor(Math.random() * 1000),
          menuItemId: item.menuItemId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          note: item.note || '',
          status: 'PENDING'
        });
      }
    });

    localStorage.setItem(DB_KEYS.ORDERS, JSON.stringify(orders));
    this.notifyChange('ORDER_UPDATED', order);
    return order;
  },

  updateDishStatus(orderId, orderItemId, newStatus) {
    const orders = this.getOrders();
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    const item = order.items.find(i => i.id === Number(orderItemId));
    if (item) {
      item.status = newStatus;
      localStorage.setItem(DB_KEYS.ORDERS, JSON.stringify(orders));
      this.notifyChange('DISH_STATUS_CHANGED', { orderId, orderItemId, status: newStatus });
    }
  },

  // ================= INVOICE & CHECKOUT (HỖ TRỢ MÃ ƯU ĐÃI + CHIẾT KHẤU TRỰC TIẾP) =================
  getInvoices() {
    return JSON.parse(localStorage.getItem(DB_KEYS.INVOICES) || '[]');
  },

  getInvoiceById(invoiceId) {
    return this.getInvoices().find(inv => inv.invoiceId === invoiceId);
  },

  checkoutRoom(roomId, paymentMethod = 'VIETQR', appliedPromoCode = '', extraDiscount = null) {
    const room = this.getRoomById(roomId);
    if (!room || !room.currentOrderId) return null;

    const orders = this.getOrders();
    const order = orders.find(o => o.id === room.currentOrderId);
    if (!order) return null;

    const roomType = this.getRoomTypeById(room.typeId);
    const checkoutTime = new Date();
    const checkinTime = new Date(order.checkinTime);
    const diffHours = Math.max(1, Math.ceil((checkoutTime - checkinTime) / (1000 * 60 * 60)));
    const roomFee = (roomType.hourlyRate || 0) * diffHours;

    const foodTotal = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const subTotal = foodTotal + roomFee;

    // 1. Giảm giá từ mã ưu đãi (Voucher)
    const promoCodeToUse = appliedPromoCode || order.promoCode || '';
    const promoResult = this.calculateDiscount(promoCodeToUse, subTotal);
    const promoDiscount = promoResult.valid ? promoResult.discountAmount : 0;

    // 2. Chiết khấu trực tiếp (Thu ngân nhập % hoặc VNĐ)
    let extraDiscountType = 'PERCENT';
    let extraDiscountValue = 0;
    let extraDiscountAmount = 0;
    let extraDiscountNote = '';

    if (extraDiscount && Number(extraDiscount.value) > 0) {
      extraDiscountType = extraDiscount.type === 'FIXED' ? 'FIXED' : 'PERCENT';
      extraDiscountValue = Number(extraDiscount.value);
      extraDiscountNote = extraDiscount.note || '';
      const remainingAfterPromo = Math.max(0, subTotal - promoDiscount);
      if (extraDiscountType === 'PERCENT') {
        extraDiscountAmount = Math.round((remainingAfterPromo * Math.min(100, extraDiscountValue)) / 100);
      } else {
        extraDiscountAmount = Math.min(extraDiscountValue, remainingAfterPromo);
      }
    }

    const totalDiscount = promoDiscount + extraDiscountAmount;
    const finalTotal = Math.max(0, subTotal - totalDiscount);

    const invoice = {
      invoiceId: 'INV-' + Math.floor(100000 + Math.random() * 900000),
      orderId: order.id,
      roomId: room.id,
      roomName: room.name,
      customerName: order.customerName,
      checkinTime: order.checkinTime,
      checkoutTime: checkoutTime.toISOString(),
      hoursUsed: diffHours,
      roomRate: roomType.hourlyRate,
      roomFee,
      foodTotal,
      subTotal,
      promoCode: promoResult.valid ? promoCodeToUse : null,
      promoDiscount,
      extraDiscountType,
      extraDiscountValue,
      extraDiscountAmount,
      extraDiscountNote,
      discountAmount: totalDiscount,
      totalAmount: finalTotal,
      paymentMethod,
      items: [...order.items],
      createdAt: checkoutTime.toISOString()
    };

    // Lưu hóa đơn
    const invoices = this.getInvoices();
    invoices.unshift(invoice);
    localStorage.setItem(DB_KEYS.INVOICES, JSON.stringify(invoices));

    // Tự động cộng dồn lượt bán (soldCount) cho từng món ăn trong hóa đơn
    const menuItems = this.getMenuItems();
    order.items.forEach(oi => {
      const mi = menuItems.find(m => m.id === Number(oi.menuItemId));
      if (mi) {
        mi.soldCount = (mi.soldCount || 0) + (Number(oi.quantity) || 1);
      }
    });
    localStorage.setItem(DB_KEYS.MENU_ITEMS, JSON.stringify(menuItems));

    // Hoàn tất order
    order.status = 'COMPLETED';
    localStorage.setItem(DB_KEYS.ORDERS, JSON.stringify(orders));

    // Chuyển phòng sang CẦN DỌN DẸP
    this.updateRoomStatus(roomId, 'NEEDS_CLEANING', null);

    this.notifyChange('ROOM_CHECKOUT', invoice);
    return invoice;
  },

  startCleaningRoom(roomId) {
    this.updateRoomStatus(roomId, 'CLEANING');
  },

  finishCleaningRoom(roomId) {
    this.updateRoomStatus(roomId, 'AVAILABLE', null);
  },

  // ================= THỐNG KÊ & BÁO CÁO THEO KỲ =================
  getFilteredInvoices(period = 'ALL') {
    const invoices = this.getInvoices();
    if (period === 'ALL') return invoices;

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    return invoices.filter(inv => {
      const d = new Date(inv.createdAt || inv.checkoutTime);
      if (period === 'DAY') {
        return d >= startOfToday;
      } else if (period === 'WEEK') {
        const weekAgo = new Date(startOfToday);
        weekAgo.setDate(weekAgo.getDate() - 6);
        return d >= weekAgo;
      } else if (period === 'MONTH') {
        const monthAgo = new Date(startOfToday);
        monthAgo.setDate(monthAgo.getDate() - 29);
        return d >= monthAgo;
      } else if (period === 'QUARTER') {
        const quarterAgo = new Date(startOfToday);
        quarterAgo.setDate(quarterAgo.getDate() - 89);
        return d >= quarterAgo;
      }
      return true;
    });
  },

  getStats(period = 'ALL') {
    const invoices = this.getFilteredInvoices(period);
    const rooms = this.getRooms();

    const grossRevenue = invoices.reduce((sum, inv) => sum + (inv.subTotal || inv.totalAmount || 0), 0);
    const totalDiscount = invoices.reduce((sum, inv) => sum + (inv.discountAmount || 0), 0);
    const totalRevenue = invoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);
    const foodRevenue = invoices.reduce((sum, inv) => sum + (inv.foodTotal || 0), 0);
    const roomRevenue = invoices.reduce((sum, inv) => sum + (inv.roomFee || 0), 0);
    const avgBill = invoices.length > 0 ? Math.round(totalRevenue / invoices.length) : 0;

    const vietqrTotal = invoices.filter(i => i.paymentMethod === 'VIETQR').reduce((s, i) => s + i.totalAmount, 0);
    const cashTotal = invoices.filter(i => i.paymentMethod !== 'VIETQR').reduce((s, i) => s + i.totalAmount, 0);

    const servingRoomsCount = rooms.filter(r => r.status === 'OCCUPIED').length;
    const cleaningRoomsCount = rooms.filter(r => r.status === 'NEEDS_CLEANING' || r.status === 'CLEANING').length;
    const availableRoomsCount = rooms.filter(r => r.status === 'AVAILABLE').length;

    return {
      grossRevenue,
      totalDiscount,
      totalRevenue,
      foodRevenue,
      roomRevenue,
      avgBill,
      vietqrTotal,
      cashTotal,
      invoiceCount: invoices.length,
      servingRoomsCount,
      cleaningRoomsCount,
      availableRoomsCount,
      totalRooms: rooms.length
    };
  },

  // ================= EXPORT / IMPORT JSON =================
  exportAllData() {
    return {
      app: 'LeViet_Restaurant_Management',
      exportedAt: new Date().toISOString(),
      version: DB_VERSION,
      data: {
        roomTypes: this.getRoomTypes(),
        rooms: this.getRooms(),
        categories: this.getCategories(),
        menuItems: this.getMenuItems(),
        promotions: this.getPromotions(),
        reviews: this.getReviews(),
        bookings: this.getBookings(),
        orders: this.getOrders(),
        invoices: this.getInvoices()
      }
    };
  },

  importAllData(payload) {
    if (!payload || typeof payload !== 'object' || !payload.data) {
      return { success: false, message: 'Định dạng file JSON không hợp lệ hoặc thiếu trường "data".' };
    }

    const d = payload.data;
    if (!Array.isArray(d.rooms) || !Array.isArray(d.menuItems) || !Array.isArray(d.roomTypes)) {
      return { success: false, message: 'File JSON không chứa đủ dữ liệu cốt lõi (rooms, menuItems, roomTypes).' };
    }

    localStorage.setItem(DB_KEYS.ROOM_TYPES, JSON.stringify(d.roomTypes));
    localStorage.setItem(DB_KEYS.ROOMS, JSON.stringify(d.rooms));
    localStorage.setItem(DB_KEYS.CATEGORIES, JSON.stringify(d.categories || SEED_DATA.categories));
    localStorage.setItem(DB_KEYS.MENU_ITEMS, JSON.stringify(d.menuItems));
    localStorage.setItem(DB_KEYS.PROMOTIONS, JSON.stringify(d.promotions || SEED_DATA.promotions));
    localStorage.setItem(DB_KEYS.REVIEWS, JSON.stringify(d.reviews || SEED_DATA.reviews));
    localStorage.setItem(DB_KEYS.BOOKINGS, JSON.stringify(d.bookings || []));
    localStorage.setItem(DB_KEYS.ORDERS, JSON.stringify(d.orders || []));
    localStorage.setItem(DB_KEYS.INVOICES, JSON.stringify(d.invoices || []));
    localStorage.setItem(DB_KEYS.VERSION, DB_VERSION);

    this.notifyChange('DATA_IMPORTED', { importedAt: new Date().toISOString() });
    return {
      success: true,
      message: `Nhập thành công ${d.rooms.length} phòng, ${d.menuItems.length} món ăn, ${(d.reviews || []).length} đánh giá và ${(d.invoices || []).length} hóa đơn!`
    };
  }
};

// Tự động khởi tạo phiên bản v4.0
DB.init();
