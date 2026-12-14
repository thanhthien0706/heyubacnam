// BẢNG GIÁ — chỉ cần sửa file này.
// CÁC CON SỐ DƯỚI ĐÂY LÀ GIÁ MẪU. Thay bằng giá thật rồi đổi isSample thành false,
// đồng thời xoá thẻ <meta name="robots" content="noindex"> trong tinh-cuoc.html.
window.PRICING = {
  isSample: true,

  // Cân quy đổi (kg) = dài × rộng × cao (cm) / volumeDivisor
  volumeDivisor: 6000,

  // Mỗi tuyến dùng chung cho cả hai chiều. Nếu chiều về khác giá,
  // thêm một mục riêng, ví dụ 'SGN-HAN'.
  // tiers: [đến bao nhiêu kg, giá VNĐ]; extraPerKg: giá mỗi kg vượt mức cuối.
  routes: {
    'HAN-SGN': {
      'trong-ngay': { tiers: [[1, 150000], [3, 220000], [5, 290000]], extraPerKg: 40000 },
      'hoa-toc-8h': { tiers: [[1, 110000], [3, 160000], [5, 210000]], extraPerKg: 30000 },
      'nhanh': { tiers: [[1, 70000], [3, 100000], [5, 130000]], extraPerKg: 18000 },
    },
    'HAN-DAD': {
      'trong-ngay': { tiers: [[1, 140000], [3, 200000], [5, 260000]], extraPerKg: 35000 },
      'hoa-toc-8h': { tiers: [[1, 100000], [3, 145000], [5, 190000]], extraPerKg: 26000 },
      'nhanh': { tiers: [[1, 60000], [3, 85000], [5, 110000]], extraPerKg: 15000 },
    },
    'DAD-SGN': {
      'trong-ngay': { tiers: [[1, 140000], [3, 200000], [5, 260000]], extraPerKg: 35000 },
      'hoa-toc-8h': { tiers: [[1, 100000], [3, 145000], [5, 190000]], extraPerKg: 26000 },
      'nhanh': { tiers: [[1, 60000], [3, 85000], [5, 110000]], extraPerKg: 15000 },
    },
  },
};
